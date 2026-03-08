/**
 * barcodeService.ts — OpenFoodFacts API v2 integration
 *
 * Endpoint: https://world.openfoodfacts.org/api/v2/product/{barcode}.json
 * No API key required. Rate-limit: reasonable use only.
 *
 * Mapping strategy:
 *   - Prefer energy-kcal_100g; fall back to energy_100g ÷ 4.184
 *   - Prefer product_name_en; fall back to product_name
 *   - All macro values are per-100g from the nutriments object
 *   - Returns null if the product is not found or nutriments are missing
 */

const OFF_BASE = 'https://world.openfoodfacts.org/api/v2/product';
const TIMEOUT_MS = 8_000;

// ─── Types ─────────────────────────────────────────────────────────────────────

/** Raw nutriments block from OpenFoodFacts */
interface OFFNutriments {
  'energy-kcal_100g'?: number;
  'energy_100g'?: number;
  'proteins_100g'?: number;
  'carbohydrates_100g'?: number;
  'fat_100g'?: number;
}

/** Raw product block from OpenFoodFacts */
interface OFFProduct {
  product_name?: string;
  product_name_en?: string;
  quantity?: string;
  nutriments?: OFFNutriments;
}

/** Full OpenFoodFacts API response */
interface OFFResponse {
  status: number;       // 1 = found, 0 = not found
  product?: OFFProduct;
}

/**
 * Normalised food data ready to pre-fill AddFoodScreen's CustomFoodForm.
 * All numeric fields are stored as strings (matching AIFoodFormData).
 */
export interface BarcodeFoodData {
  name: string;
  emoji: string;
  calories: string;   // kcal per 100g
  protein: string;    // g per 100g
  carbs: string;      // g per 100g
  fat: string;        // g per 100g
  defaultWeight: string;
  barcode: string;
}

// ─── Error types ───────────────────────────────────────────────────────────────

export type BarcodeErrorCode =
  | 'NOT_FOUND'       // product absent from OFF database
  | 'NO_NUTRIENTS'    // product exists but has no calorie data
  | 'NETWORK_ERROR'   // fetch timeout / no internet
  | 'PARSE_ERROR';    // unexpected JSON shape

export class BarcodeServiceError extends Error {
  constructor(
    message: string,
    public readonly code: BarcodeErrorCode,
  ) {
    super(message);
    this.name = 'BarcodeServiceError';
  }
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Round to 1 decimal; returns '0' for falsy values */
function round1(n: number | undefined): string {
  if (!n || !isFinite(n)) return '0';
  return (Math.round(n * 10) / 10).toFixed(1);
}

/** Best-effort emoji for common categories (OFF doesn't return emoji) */
function guessEmoji(name: string): string {
  const lower = name.toLowerCase();
  // Check chocolate before dairy — "Dairy Milk Chocolate" should be 🍫 not 🥛
  if (/chocolate|choco|巧克力/.test(lower)) return '🍫';
  if (/milk|dairy|cheese|yogurt|乳/.test(lower)) return '🥛';
  if (/bread|toast|biscuit|cracker|饼/.test(lower)) return '🍞';
  if (/juice|drink|beverage|cola|tea|coffee|水|饮/.test(lower)) return '🥤';
  if (/chip|crisp|snack|薯/.test(lower)) return '🍟';
  if (/fruit|apple|orange|berry|水果/.test(lower)) return '🍎';
  if (/nut|almond|peanut|坚果/.test(lower)) return '🥜';
  if (/meat|beef|pork|chicken|fish|肉|鱼/.test(lower)) return '🥩';
  if (/egg|蛋/.test(lower)) return '🥚';
  if (/rice|noodle|pasta|面|饭/.test(lower)) return '🍚';
  return '📦'; // generic packaged food
}

// ─── Core fetch + map ──────────────────────────────────────────────────────────

/**
 * Fetch product data from OpenFoodFacts and map to BarcodeFoodData.
 *
 * @param barcode  EAN-13, EAN-8, UPC-A, or UPC-E string
 * @throws BarcodeServiceError on all failure paths
 */
export async function lookupBarcode(barcode: string): Promise<BarcodeFoodData> {
  const url = `${OFF_BASE}/${encodeURIComponent(barcode)}.json`;

  // ── Network fetch with timeout ─────────────────────────────────────────────
  let raw: OFFResponse;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const res = await fetch(url, { signal: controller.signal });

    if (!res.ok) {
      clearTimeout(timer);
      throw new BarcodeServiceError(
        `HTTP ${res.status}：无法连接 OpenFoodFacts`,
        'NETWORK_ERROR',
      );
    }
    raw = (await res.json()) as OFFResponse;
    clearTimeout(timer);
  } catch (err) {
    if (err instanceof BarcodeServiceError) throw err;
    throw new BarcodeServiceError(
      '网络异常，请检查网络连接后重试',
      'NETWORK_ERROR',
    );
  }

  // ── Status check ───────────────────────────────────────────────────────────
  if (raw.status !== 1 || !raw.product) {
    throw new BarcodeServiceError(
      `条码 ${barcode} 在 OpenFoodFacts 数据库中未找到`,
      'NOT_FOUND',
    );
  }

  const p = raw.product;

  // ── Name resolution ────────────────────────────────────────────────────────
  const name =
    (p.product_name_en?.trim() || p.product_name?.trim()) ?? '未知商品';

  // ── Nutriment parsing ──────────────────────────────────────────────────────
  const n = p.nutriments;
  if (!n) {
    throw new BarcodeServiceError(
      `「${name}」缺少营养数据，请手动录入`,
      'NO_NUTRIENTS',
    );
  }

  // Energy: prefer labelled kcal; fall back from kJ ÷ 4.184
  let kcal = n['energy-kcal_100g'];
  if (!kcal && n['energy_100g']) {
    kcal = n['energy_100g'] / 4.184;
  }
  if (!kcal || !isFinite(kcal)) {
    throw new BarcodeServiceError(
      `「${name}」缺少热量数据，请手动录入`,
      'NO_NUTRIENTS',
    );
  }

  return {
    name,
    emoji: guessEmoji(name),
    calories: round1(kcal),
    protein: round1(n['proteins_100g']),
    carbs: round1(n['carbohydrates_100g']),
    fat: round1(n['fat_100g']),
    defaultWeight: '100',
    barcode,
  };
}

// ─── Dry-run mock (used in tests / dev validation) ────────────────────────────

/**
 * Returns a deterministic mock result for barcode '5000112548167'
 * (Cadbury Dairy Milk 100g). Used to validate mapping logic without a
 * network call. Will throw BarcodeServiceError for code 'NOT_FOUND' on
 * any other barcode to simulate a real miss.
 */
export async function lookupBarcodeMock(barcode: string): Promise<BarcodeFoodData> {
  const MOCK_RESPONSES: Record<string, OFFResponse> = {
    '5000112548167': {
      status: 1,
      product: {
        product_name_en: 'Dairy Milk Chocolate',
        product_name: 'Cadbury Dairy Milk',
        quantity: '100g',
        nutriments: {
          'energy-kcal_100g': 534,
          'proteins_100g': 7.6,
          'carbohydrates_100g': 56.5,
          'fat_100g': 30.0,
        },
      },
    },
    '8710398526106': {
      status: 1,
      product: {
        product_name_en: 'Chicken Breast (cooked)',
        product_name: '鸡胸肉（熟）',
        quantity: '200g',
        nutriments: {
          'energy-kcal_100g': 165,
          'proteins_100g': 31.0,
          'carbohydrates_100g': 0,
          'fat_100g': 3.6,
        },
      },
    },
    '0000000000000': {
      status: 0, // simulate not found
    },
  };

  // Simulate network latency
  await new Promise((r) => setTimeout(r, 400));

  const raw = MOCK_RESPONSES[barcode];
  if (!raw) {
    throw new BarcodeServiceError(
      `条码 ${barcode} 在 OpenFoodFacts 数据库中未找到`,
      'NOT_FOUND',
    );
  }

  if (raw.status !== 1 || !raw.product) {
    throw new BarcodeServiceError(
      `条码 ${barcode} 在 OpenFoodFacts 数据库中未找到`,
      'NOT_FOUND',
    );
  }

  const p = raw.product;
  const name = (p.product_name_en?.trim() || p.product_name?.trim()) ?? '未知商品';
  const n = p.nutriments!;

  let kcal = n['energy-kcal_100g'];
  if (!kcal && n['energy_100g']) kcal = n['energy_100g'] / 4.184;
  if (!kcal) throw new BarcodeServiceError(`「${name}」缺少热量数据`, 'NO_NUTRIENTS');

  return {
    name,
    emoji: guessEmoji(name),
    calories: round1(kcal),
    protein: round1(n['proteins_100g']),
    carbs: round1(n['carbohydrates_100g']),
    fat: round1(n['fat_100g']),
    defaultWeight: '100',
    barcode,
  };
}
