/**
 * aiService.ts — Claude Vision food recognition service
 *
 * Workflow: imageUri → compress (800px, JPEG 70%) → base64 → Claude API → parse JSON
 * No base64 is persisted to storage at any point.
 */

import * as ImageManipulator from 'expo-image-manipulator';
import { kvGetAsync, kvSet, kvDelete } from '@/utils/mmkvStorage';

// ─── Schema ────────────────────────────────────────────────────────────────────

/** Single food item returned by Claude Vision. All nutritional values are for
 *  the actual serving visible in the photo, NOT per 100g. */
export interface AIFoodItem {
  name: string;
  calories: number;  // kcal for the actual serving
  protein: number;   // grams
  carbs: number;     // grams
  fat: number;       // grams
  weightG: number;   // estimated weight of the serving (grams)
  emoji: string;     // single emoji character
  confidence: number; // 0–1, items below 0.4 are filtered by the prompt
}

export interface AIRecognitionResult {
  items: AIFoodItem[];
  model: string;
  tokensUsed: number;
}

// ─── Constants ─────────────────────────────────────────────────────────────────

const API_KEY_STORAGE_KEY = 'nutriscape_claude_api_key';
const CLAUDE_MODEL = 'claude-sonnet-4-6';
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

const VISION_PROMPT = `分析这张食物照片。识别所有可见食物，以JSON数组返回，格式严格如下：
[{"name":"食物名称","calories":卡路里数字,"protein":蛋白质克数,"carbs":碳水克数,"fat":脂肪克数,"weightG":估计克重,"emoji":"单个emoji","confidence":0到1的小数}]

规则：
- calories/protein/carbs/fat 是照片中实际份量的数值，非每100g
- weightG 估算实际重量（克）
- confidence 代表识别把握度，低于0.4请不要包含在结果中
- 只返回JSON数组，不要任何其他文字、解释或markdown代码块
- 如无法识别任何食物，返回空数组：[]`;

// ─── API Key helpers ────────────────────────────────────────────────────────────

export async function getApiKey(): Promise<string | null> {
  try {
    return await kvGetAsync(API_KEY_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setApiKey(key: string): void {
  kvSet(API_KEY_STORAGE_KEY, key.trim());
}

export function clearApiKey(): void {
  kvDelete(API_KEY_STORAGE_KEY);
}

// ─── Image compression ─────────────────────────────────────────────────────────

/** Resize to max 800px wide, compress to JPEG 70%, return base64 string.
 *  base64 is intentionally NOT stored anywhere after use. */
async function compressImageToBase64(uri: string): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 800 } }],
    {
      compress: 0.7,
      format: ImageManipulator.SaveFormat.JPEG,
      base64: true,
    }
  );
  if (!result.base64) throw new Error('Image compression produced no base64 output');
  return result.base64;
}

// ─── JSON parser — survives markdown fences and trailing commas ────────────────

function parseAIResponse(text: string): AIFoodItem[] {
  // Strip potential ```json ... ``` wrapping
  const stripped = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```\s*$/, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripped);
  } catch {
    // Last resort: find the first [...] block
    const match = stripped.match(/\[[\s\S]*\]/);
    if (!match) return [];
    try {
      parsed = JSON.parse(match[0]);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => ({
      name: String(item.name ?? '未知食物'),
      calories: Math.round(Math.max(0, Number(item.calories) || 0)),
      protein: Math.round(Math.max(0, Number(item.protein) || 0) * 10) / 10,
      carbs: Math.round(Math.max(0, Number(item.carbs) || 0) * 10) / 10,
      fat: Math.round(Math.max(0, Number(item.fat) || 0) * 10) / 10,
      weightG: Math.round(Math.max(1, Number(item.weightG) || 100)),
      emoji: String(item.emoji ?? '🍽️'),
      confidence: Math.min(1, Math.max(0, Number(item.confidence) || 0)),
    }))
    .filter((item) => item.confidence >= 0.4 && item.name.length > 0);
}

// ─── Main recognition function ─────────────────────────────────────────────────

export class AIServiceError extends Error {
  constructor(
    message: string,
    public readonly code: 'NO_API_KEY' | 'NETWORK_ERROR' | 'API_ERROR' | 'PARSE_ERROR' | 'COMPRESS_ERROR'
  ) {
    super(message);
    this.name = 'AIServiceError';
  }
}

/** Recognize food items from an image URI using Claude Vision.
 *  @param imageUri  Local file URI from expo-camera or expo-image-picker
 *  @param apiKey    Anthropic API key (from getApiKey())
 *  @returns         Parsed food items with nutritional estimates */
export async function recognizeFoodFromImage(
  imageUri: string,
  apiKey: string
): Promise<AIRecognitionResult> {
  if (!apiKey?.trim()) {
    throw new AIServiceError('未设置 Claude API Key，请在"我的"页面配置', 'NO_API_KEY');
  }

  // Step 1: compress → base64 (not persisted)
  let base64: string;
  try {
    base64 = await compressImageToBase64(imageUri);
  } catch (e) {
    throw new AIServiceError(
      `图片压缩失败：${e instanceof Error ? e.message : String(e)}`,
      'COMPRESS_ERROR'
    );
  }

  // Step 2: call Claude Vision
  let responseJson: {
    content: Array<{ type: string; text: string }>;
    model: string;
    usage: { input_tokens: number; output_tokens: number };
  };

  try {
    const visionController = new AbortController();
    const visionTimer = setTimeout(() => visionController.abort(), 30_000);
    const res = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      signal: visionController.signal,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/jpeg',
                  data: base64,
                },
              },
              {
                type: 'text',
                text: VISION_PROMPT,
              },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      clearTimeout(visionTimer);
      const errBody = await res.text().catch(() => '');
      const status = res.status;
      if (status === 401) throw new AIServiceError('API Key 无效，请重新检查配置', 'API_ERROR');
      if (status === 429) throw new AIServiceError('请求过于频繁，请稍候再试', 'API_ERROR');
      throw new AIServiceError(`API 错误 ${status}：${errBody.slice(0, 200)}`, 'API_ERROR');
    }

    responseJson = await res.json();
    clearTimeout(visionTimer);
  } catch (e) {
    if (e instanceof AIServiceError) throw e;
    throw new AIServiceError(
      `网络请求失败：${e instanceof Error ? e.message : String(e)}`,
      'NETWORK_ERROR'
    );
  }

  // Step 3: extract text content and parse JSON
  const textContent = responseJson.content?.find((c) => c.type === 'text')?.text ?? '';
  const items = parseAIResponse(textContent);

  return {
    items,
    model: responseJson.model ?? CLAUDE_MODEL,
    tokensUsed: (responseJson.usage?.input_tokens ?? 0) + (responseJson.usage?.output_tokens ?? 0),
  };
}
