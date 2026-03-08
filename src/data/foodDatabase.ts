/** 每 100g 食物的营养数据 */
export interface FoodEntry {
  id: string;
  name: string;
  emoji: string;
  category: string;
  /** 每 100g 热量 (kcal) */
  calories: number;
  /** 每 100g 蛋白质 (g) */
  protein: number;
  /** 每 100g 碳水 (g) */
  carbs: number;
  /** 每 100g 脂肪 (g) */
  fat: number;
  /** 默认份量 (g) */
  defaultWeight: number;
  iconBg: string;
}

export const FOOD_DATABASE: FoodEntry[] = [
  // ─── 主食类 ──────────────────────────────────────────────────────────────────
  { id: 'g001', name: '白米饭', emoji: '🍚', category: '主食', calories: 116, protein: 2.6, carbs: 25.9, fat: 0.3, defaultWeight: 200, iconBg: '#F5F5E8' },
  { id: 'g002', name: '糙米饭', emoji: '🍚', category: '主食', calories: 111, protein: 2.6, carbs: 23.0, fat: 0.9, defaultWeight: 200, iconBg: '#F0EBE0' },
  { id: 'g003', name: '小米粥', emoji: '🥣', category: '主食', calories: 46, protein: 1.4, carbs: 8.4, fat: 0.7, defaultWeight: 300, iconBg: '#FFF8E0' },
  { id: 'g004', name: '燕麦粥', emoji: '🥣', category: '主食', calories: 68, protein: 2.5, carbs: 12.0, fat: 1.4, defaultWeight: 250, iconBg: '#F5F0E8' },
  { id: 'g005', name: '全麦面包', emoji: '🍞', category: '主食', calories: 247, protein: 8.5, carbs: 45.0, fat: 3.4, defaultWeight: 80, iconBg: '#F5E8D8' },
  { id: 'g006', name: '白吐司', emoji: '🍞', category: '主食', calories: 265, protein: 8.0, carbs: 52.0, fat: 2.8, defaultWeight: 60, iconBg: '#FFF8E8' },
  { id: 'g007', name: '馒头', emoji: '🥐', category: '主食', calories: 223, protein: 7.0, carbs: 47.0, fat: 1.1, defaultWeight: 100, iconBg: '#FFF5E0' },
  { id: 'g008', name: '花卷', emoji: '🥐', category: '主食', calories: 214, protein: 6.4, carbs: 43.9, fat: 1.0, defaultWeight: 80, iconBg: '#FFF5F0' },
  { id: 'g009', name: '油条', emoji: '🥯', category: '主食', calories: 388, protein: 6.9, carbs: 50.1, fat: 17.6, defaultWeight: 80, iconBg: '#FFF3E0' },
  { id: 'g010', name: '小笼包', emoji: '🥟', category: '主食', calories: 226, protein: 10.8, carbs: 28.9, fat: 7.0, defaultWeight: 150, iconBg: '#F5F5F0' },
  { id: 'g011', name: '饺子（猪肉白菜）', emoji: '🥟', category: '主食', calories: 215, protein: 9.5, carbs: 31.2, fat: 5.7, defaultWeight: 200, iconBg: '#F0F5FF' },
  { id: 'g012', name: '包子（猪肉）', emoji: '🥟', category: '主食', calories: 238, protein: 10.2, carbs: 35.0, fat: 6.8, defaultWeight: 100, iconBg: '#F5F5F0' },
  { id: 'g013', name: '汤圆', emoji: '🍡', category: '主食', calories: 215, protein: 2.4, carbs: 38.0, fat: 5.6, defaultWeight: 150, iconBg: '#FFF0F5' },
  { id: 'g014', name: '粽子（猪肉）', emoji: '🍙', category: '主食', calories: 200, protein: 5.8, carbs: 36.0, fat: 3.9, defaultWeight: 160, iconBg: '#F0F5E8' },
  { id: 'g015', name: '白面条（熟）', emoji: '🍜', category: '主食', calories: 109, protein: 3.7, carbs: 21.7, fat: 0.6, defaultWeight: 250, iconBg: '#FFF8E8' },
  { id: 'g016', name: '番茄鸡蛋面', emoji: '🍜', category: '主食', calories: 128, protein: 6.0, carbs: 20.6, fat: 2.7, defaultWeight: 300, iconBg: '#FFF3E0' },
  { id: 'g017', name: '拉面', emoji: '🍜', category: '主食', calories: 138, protein: 5.2, carbs: 26.0, fat: 1.8, defaultWeight: 300, iconBg: '#FFF0E8' },
  { id: 'g018', name: '炒面', emoji: '🍜', category: '主食', calories: 198, protein: 6.5, carbs: 30.2, fat: 6.0, defaultWeight: 250, iconBg: '#FFF5E0' },
  { id: 'g019', name: '米粉（熟）', emoji: '🍜', category: '主食', calories: 105, protein: 2.0, carbs: 24.0, fat: 0.2, defaultWeight: 300, iconBg: '#F5F5F0' },
  { id: 'g020', name: '红薯', emoji: '🍠', category: '主食', calories: 86, protein: 1.6, carbs: 20.1, fat: 0.2, defaultWeight: 200, iconBg: '#FFF0E8' },
  { id: 'g021', name: '土豆', emoji: '🥔', category: '主食', calories: 76, protein: 2.0, carbs: 17.2, fat: 0.2, defaultWeight: 150, iconBg: '#FFF8E8' },
  { id: 'g022', name: '玉米', emoji: '🌽', category: '主食', calories: 112, protein: 4.0, carbs: 22.8, fat: 1.2, defaultWeight: 200, iconBg: '#FFF8E0' },
  { id: 'g023', name: '薏米粥', emoji: '🥣', category: '主食', calories: 52, protein: 1.5, carbs: 10.5, fat: 0.5, defaultWeight: 300, iconBg: '#F5F0E8' },
  { id: 'g024', name: '紫米饭', emoji: '🍚', category: '主食', calories: 120, protein: 3.0, carbs: 25.5, fat: 0.5, defaultWeight: 200, iconBg: '#F0E8F5' },
  { id: 'g025', name: '炒饭（蛋炒饭）', emoji: '🍳', category: '主食', calories: 163, protein: 4.5, carbs: 28.0, fat: 4.0, defaultWeight: 250, iconBg: '#FFF8E0' },

  // ─── 肉类 ─────────────────────────────────────────────────────────────────────
  { id: 'm001', name: '鸡胸肉（熟）', emoji: '🍗', category: '肉类', calories: 165, protein: 31.0, carbs: 0.0, fat: 3.6, defaultWeight: 150, iconBg: '#FFF3E0' },
  { id: 'm002', name: '鸡腿肉（熟）', emoji: '🍗', category: '肉类', calories: 195, protein: 25.0, carbs: 0.0, fat: 10.0, defaultWeight: 150, iconBg: '#FFF3E0' },
  { id: 'm003', name: '烤鸡翅', emoji: '🍗', category: '肉类', calories: 290, protein: 23.0, carbs: 3.0, fat: 19.0, defaultWeight: 100, iconBg: '#FFF0D0' },
  { id: 'm004', name: '猪里脊（熟）', emoji: '🥩', category: '肉类', calories: 212, protein: 29.0, carbs: 0.0, fat: 10.5, defaultWeight: 150, iconBg: '#FFE8E8' },
  { id: 'm005', name: '猪五花（熟）', emoji: '🥩', category: '肉类', calories: 349, protein: 16.0, carbs: 0.0, fat: 31.0, defaultWeight: 100, iconBg: '#FFE0E0' },
  { id: 'm006', name: '红烧肉', emoji: '🥩', category: '肉类', calories: 395, protein: 15.0, carbs: 10.0, fat: 33.0, defaultWeight: 120, iconBg: '#FFE8D0' },
  { id: 'm007', name: '牛里脊（熟）', emoji: '🥩', category: '肉类', calories: 215, protein: 26.0, carbs: 0.0, fat: 12.0, defaultWeight: 150, iconBg: '#FFE0E0' },
  { id: 'm008', name: '牛腩（熟）', emoji: '🥩', category: '肉类', calories: 252, protein: 19.5, carbs: 0.0, fat: 19.0, defaultWeight: 150, iconBg: '#FFE0D8' },
  { id: 'm009', name: '羊肉（熟）', emoji: '🥩', category: '肉类', calories: 234, protein: 19.0, carbs: 0.0, fat: 17.0, defaultWeight: 150, iconBg: '#FFE8E0' },
  { id: 'm010', name: '午餐肉', emoji: '🥫', category: '肉类', calories: 233, protein: 10.0, carbs: 4.5, fat: 19.5, defaultWeight: 80, iconBg: '#FFE8E8' },
  { id: 'm011', name: '火腿肠', emoji: '🌭', category: '肉类', calories: 212, protein: 9.5, carbs: 11.0, fat: 14.0, defaultWeight: 80, iconBg: '#FFE8D0' },
  { id: 'm012', name: '培根', emoji: '🥓', category: '肉类', calories: 398, protein: 12.0, carbs: 1.5, fat: 38.0, defaultWeight: 60, iconBg: '#FFE0D0' },
  { id: 'm013', name: '宫保鸡丁', emoji: '🍛', category: '肉类', calories: 184, protein: 13.0, carbs: 9.0, fat: 11.0, defaultWeight: 200, iconBg: '#FFF8E8' },
  { id: 'm014', name: '糖醋里脊', emoji: '🍛', category: '肉类', calories: 240, protein: 15.0, carbs: 18.0, fat: 12.0, defaultWeight: 180, iconBg: '#FFF3E0' },
  { id: 'm015', name: '鱼香肉丝', emoji: '🍛', category: '肉类', calories: 165, protein: 11.0, carbs: 9.0, fat: 10.0, defaultWeight: 200, iconBg: '#FFF0E8' },
  { id: 'm016', name: '回锅肉', emoji: '🍛', category: '肉类', calories: 285, protein: 13.5, carbs: 5.0, fat: 24.0, defaultWeight: 180, iconBg: '#FFE8E0' },
  { id: 'm017', name: '水煮牛肉', emoji: '🍲', category: '肉类', calories: 175, protein: 20.0, carbs: 3.0, fat: 9.0, defaultWeight: 200, iconBg: '#FFE8E8' },

  // ─── 海鲜类 ───────────────────────────────────────────────────────────────────
  { id: 'f001', name: '三文鱼（熟）', emoji: '🐟', category: '海鲜', calories: 208, protein: 20.0, carbs: 0.0, fat: 13.0, defaultWeight: 150, iconBg: '#FFE8E0' },
  { id: 'f002', name: '鳕鱼（熟）', emoji: '🐟', category: '海鲜', calories: 105, protein: 23.0, carbs: 0.0, fat: 0.8, defaultWeight: 150, iconBg: '#F0F5FF' },
  { id: 'f003', name: '鲈鱼（清蒸）', emoji: '🐟', category: '海鲜', calories: 117, protein: 18.6, carbs: 0.0, fat: 4.9, defaultWeight: 200, iconBg: '#F0F5FF' },
  { id: 'f004', name: '带鱼（熟）', emoji: '🐟', category: '海鲜', calories: 127, protein: 18.0, carbs: 0.0, fat: 5.4, defaultWeight: 150, iconBg: '#F0F8FF' },
  { id: 'f005', name: '虾仁（熟）', emoji: '🍤', category: '海鲜', calories: 99, protein: 20.6, carbs: 0.9, fat: 1.1, defaultWeight: 150, iconBg: '#FFE8E0' },
  { id: 'f006', name: '扇贝（熟）', emoji: '🦪', category: '海鲜', calories: 88, protein: 17.0, carbs: 2.5, fat: 0.8, defaultWeight: 150, iconBg: '#F0F5FF' },
  { id: 'f007', name: '螃蟹（熟）', emoji: '🦀', category: '海鲜', calories: 95, protein: 17.5, carbs: 2.0, fat: 2.0, defaultWeight: 200, iconBg: '#FFE8E0' },
  { id: 'f008', name: '鱿鱼（熟）', emoji: '🦑', category: '海鲜', calories: 92, protein: 15.6, carbs: 3.0, fat: 1.5, defaultWeight: 150, iconBg: '#F0F0FF' },
  { id: 'f009', name: '金枪鱼罐头', emoji: '🥫', category: '海鲜', calories: 116, protein: 25.5, carbs: 0.0, fat: 1.0, defaultWeight: 120, iconBg: '#E8F0FF' },
  { id: 'f010', name: '水煮虾', emoji: '🍤', category: '海鲜', calories: 93, protein: 18.0, carbs: 1.0, fat: 1.5, defaultWeight: 150, iconBg: '#FFE0D8' },

  // ─── 蛋奶类 ───────────────────────────────────────────────────────────────────
  { id: 'e001', name: '水煮蛋', emoji: '🥚', category: '蛋奶', calories: 155, protein: 12.6, carbs: 1.1, fat: 10.6, defaultWeight: 50, iconBg: '#FFF8E0' },
  { id: 'e002', name: '煎鸡蛋', emoji: '🍳', category: '蛋奶', calories: 196, protein: 13.6, carbs: 0.4, fat: 14.8, defaultWeight: 60, iconBg: '#FFF3E0' },
  { id: 'e003', name: '蒸鸡蛋羹', emoji: '🥚', category: '蛋奶', calories: 68, protein: 7.4, carbs: 1.0, fat: 3.8, defaultWeight: 150, iconBg: '#FFF8F0' },
  { id: 'e004', name: '纯牛奶（全脂）', emoji: '🥛', category: '蛋奶', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.2, defaultWeight: 250, iconBg: '#F0F8FF' },
  { id: 'e005', name: '纯牛奶（脱脂）', emoji: '🥛', category: '蛋奶', calories: 35, protein: 3.4, carbs: 4.9, fat: 0.1, defaultWeight: 250, iconBg: '#F5F8FF' },
  { id: 'e006', name: '希腊酸奶（低脂）', emoji: '🥛', category: '蛋奶', calories: 73, protein: 10.0, carbs: 5.0, fat: 0.5, defaultWeight: 150, iconBg: '#F0F5FF' },
  { id: 'e007', name: '普通酸奶', emoji: '🥛', category: '蛋奶', calories: 72, protein: 2.5, carbs: 12.0, fat: 2.0, defaultWeight: 150, iconBg: '#F5F0FF' },
  { id: 'e008', name: '奶酪片', emoji: '🧀', category: '蛋奶', calories: 356, protein: 22.0, carbs: 2.0, fat: 29.0, defaultWeight: 30, iconBg: '#FFF8E0' },
  { id: 'e009', name: '拿铁咖啡（牛奶）', emoji: '☕', category: '蛋奶', calories: 42, protein: 1.5, carbs: 4.8, fat: 1.5, defaultWeight: 240, iconBg: '#F0EBE3' },
  { id: 'e010', name: '豆浆（无糖）', emoji: '🥛', category: '蛋奶', calories: 31, protein: 3.0, carbs: 1.5, fat: 1.6, defaultWeight: 300, iconBg: '#F5F5E8' },
  { id: 'e011', name: '鸡蛋白', emoji: '🥚', category: '蛋奶', calories: 52, protein: 10.9, carbs: 0.7, fat: 0.2, defaultWeight: 100, iconBg: '#F5F5FF' },

  // ─── 豆制品 ───────────────────────────────────────────────────────────────────
  { id: 't001', name: '老豆腐', emoji: '⬜', category: '豆制品', calories: 76, protein: 8.1, carbs: 2.0, fat: 4.2, defaultWeight: 150, iconBg: '#F5F5F0' },
  { id: 't002', name: '嫩豆腐', emoji: '⬜', category: '豆制品', calories: 49, protein: 4.7, carbs: 1.9, fat: 2.5, defaultWeight: 150, iconBg: '#F5F5F5' },
  { id: 't003', name: '内酯豆腐', emoji: '⬜', category: '豆制品', calories: 47, protein: 4.0, carbs: 2.4, fat: 2.3, defaultWeight: 150, iconBg: '#F0F5FF' },
  { id: 't004', name: '豆腐干', emoji: '🟫', category: '豆制品', calories: 140, protein: 16.2, carbs: 4.8, fat: 6.4, defaultWeight: 100, iconBg: '#F5E8D0' },
  { id: 't005', name: '毛豆（熟）', emoji: '🟢', category: '豆制品', calories: 122, protein: 10.5, carbs: 8.9, fat: 5.2, defaultWeight: 100, iconBg: '#E8F5E8' },
  { id: 't006', name: '纳豆', emoji: '🫘', category: '豆制品', calories: 200, protein: 16.5, carbs: 12.0, fat: 10.0, defaultWeight: 100, iconBg: '#F5F0E0' },
  { id: 't007', name: '麻婆豆腐', emoji: '🍲', category: '豆制品', calories: 95, protein: 7.0, carbs: 4.0, fat: 5.5, defaultWeight: 200, iconBg: '#FFE8E8' },

  // ─── 蔬菜类 ───────────────────────────────────────────────────────────────────
  { id: 'v001', name: '西兰花（熟）', emoji: '🥦', category: '蔬菜', calories: 35, protein: 2.4, carbs: 5.0, fat: 0.4, defaultWeight: 150, iconBg: '#E8F5E8' },
  { id: 'v002', name: '菠菜（熟）', emoji: '🥬', category: '蔬菜', calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, defaultWeight: 150, iconBg: '#E8F5E8' },
  { id: 'v003', name: '黄瓜', emoji: '🥒', category: '蔬菜', calories: 15, protein: 0.7, carbs: 3.1, fat: 0.1, defaultWeight: 150, iconBg: '#E8F5E8' },
  { id: 'v004', name: '西红柿', emoji: '🍅', category: '蔬菜', calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, defaultWeight: 150, iconBg: '#FFE8E8' },
  { id: 'v005', name: '白菜（熟）', emoji: '🥬', category: '蔬菜', calories: 13, protein: 1.0, carbs: 2.2, fat: 0.1, defaultWeight: 200, iconBg: '#F0F8E8' },
  { id: 'v006', name: '胡萝卜（熟）', emoji: '🥕', category: '蔬菜', calories: 41, protein: 0.9, carbs: 9.6, fat: 0.2, defaultWeight: 150, iconBg: '#FFF0E0' },
  { id: 'v007', name: '洋葱', emoji: '🧅', category: '蔬菜', calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1, defaultWeight: 100, iconBg: '#FFF5E8' },
  { id: 'v008', name: '香菇（熟）', emoji: '🍄', category: '蔬菜', calories: 19, protein: 2.2, carbs: 3.0, fat: 0.3, defaultWeight: 100, iconBg: '#F5EBD8' },
  { id: 'v009', name: '金针菇（熟）', emoji: '🍄', category: '蔬菜', calories: 22, protein: 2.7, carbs: 3.3, fat: 0.4, defaultWeight: 100, iconBg: '#FFF5E0' },
  { id: 'v010', name: '豆芽（熟）', emoji: '🌿', category: '蔬菜', calories: 14, protein: 1.8, carbs: 1.6, fat: 0.2, defaultWeight: 150, iconBg: '#F0F8E8' },
  { id: 'v011', name: '芹菜', emoji: '🌿', category: '蔬菜', calories: 14, protein: 0.7, carbs: 2.9, fat: 0.1, defaultWeight: 150, iconBg: '#E8F5E8' },
  { id: 'v012', name: '茄子（熟）', emoji: '🍆', category: '蔬菜', calories: 25, protein: 1.2, carbs: 5.5, fat: 0.2, defaultWeight: 150, iconBg: '#F0E8FF' },
  { id: 'v013', name: '四季豆（熟）', emoji: '🫘', category: '蔬菜', calories: 31, protein: 1.8, carbs: 7.0, fat: 0.1, defaultWeight: 150, iconBg: '#E8F5E8' },
  { id: 'v014', name: '莲藕（熟）', emoji: '🪷', category: '蔬菜', calories: 74, protein: 1.9, carbs: 16.5, fat: 0.1, defaultWeight: 150, iconBg: '#FFF5F5' },
  { id: 'v015', name: '苦瓜（熟）', emoji: '🥒', category: '蔬菜', calories: 21, protein: 1.0, carbs: 4.9, fat: 0.1, defaultWeight: 150, iconBg: '#E8F5E8' },
  { id: 'v016', name: '韭黄炒蛋', emoji: '🍳', category: '蔬菜', calories: 110, protein: 7.0, carbs: 3.5, fat: 7.5, defaultWeight: 150, iconBg: '#FFF8E0' },
  { id: 'v017', name: '清炒土豆丝', emoji: '🥔', category: '蔬菜', calories: 120, protein: 1.8, carbs: 24.0, fat: 3.0, defaultWeight: 150, iconBg: '#FFF8E8' },
  { id: 'v018', name: '西红柿炒蛋', emoji: '🍳', category: '蔬菜', calories: 85, protein: 5.5, carbs: 4.5, fat: 4.8, defaultWeight: 200, iconBg: '#FFE8E0' },
  { id: 'v019', name: '蒜苔炒肉', emoji: '🌿', category: '蔬菜', calories: 115, protein: 8.5, carbs: 5.0, fat: 7.0, defaultWeight: 150, iconBg: '#E8F5E0' },
  { id: 'v020', name: '凉拌黄瓜', emoji: '🥒', category: '蔬菜', calories: 25, protein: 0.8, carbs: 5.0, fat: 0.5, defaultWeight: 150, iconBg: '#E8F8E8' },

  // ─── 水果类 ───────────────────────────────────────────────────────────────────
  { id: 'fr001', name: '苹果', emoji: '🍎', category: '水果', calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2, defaultWeight: 200, iconBg: '#FFE8E8' },
  { id: 'fr002', name: '香蕉', emoji: '🍌', category: '水果', calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, defaultWeight: 120, iconBg: '#FFF8E0' },
  { id: 'fr003', name: '橙子', emoji: '🍊', category: '水果', calories: 47, protein: 0.9, carbs: 11.8, fat: 0.1, defaultWeight: 200, iconBg: '#FFF0D0' },
  { id: 'fr004', name: '草莓', emoji: '🍓', category: '水果', calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3, defaultWeight: 150, iconBg: '#FFE8E8' },
  { id: 'fr005', name: '蓝莓', emoji: '🫐', category: '水果', calories: 57, protein: 0.7, carbs: 14.5, fat: 0.3, defaultWeight: 100, iconBg: '#E8E8FF' },
  { id: 'fr006', name: '葡萄', emoji: '🍇', category: '水果', calories: 67, protein: 0.6, carbs: 17.2, fat: 0.4, defaultWeight: 150, iconBg: '#F0E8FF' },
  { id: 'fr007', name: '西瓜', emoji: '🍉', category: '水果', calories: 30, protein: 0.6, carbs: 7.6, fat: 0.2, defaultWeight: 300, iconBg: '#FFE8E8' },
  { id: 'fr008', name: '芒果', emoji: '🥭', category: '水果', calories: 60, protein: 0.8, carbs: 14.8, fat: 0.4, defaultWeight: 200, iconBg: '#FFF8D0' },
  { id: 'fr009', name: '牛油果', emoji: '🥑', category: '水果', calories: 160, protein: 2.0, carbs: 8.5, fat: 14.7, defaultWeight: 100, iconBg: '#E8F5E8' },
  { id: 'fr010', name: '樱桃', emoji: '🍒', category: '水果', calories: 50, protein: 1.0, carbs: 12.2, fat: 0.3, defaultWeight: 150, iconBg: '#FFE0E0' },
  { id: 'fr011', name: '桃子', emoji: '🍑', category: '水果', calories: 39, protein: 0.9, carbs: 9.5, fat: 0.3, defaultWeight: 200, iconBg: '#FFE8D8' },
  { id: 'fr012', name: '梨', emoji: '🍐', category: '水果', calories: 57, protein: 0.4, carbs: 15.1, fat: 0.1, defaultWeight: 200, iconBg: '#F0F8E8' },
  { id: 'fr013', name: '猕猴桃', emoji: '🥝', category: '水果', calories: 61, protein: 1.1, carbs: 14.7, fat: 0.5, defaultWeight: 100, iconBg: '#E8F5E0' },
  { id: 'fr014', name: '菠萝', emoji: '🍍', category: '水果', calories: 50, protein: 0.5, carbs: 13.1, fat: 0.1, defaultWeight: 200, iconBg: '#FFF8E0' },
  { id: 'fr015', name: '哈密瓜', emoji: '🍈', category: '水果', calories: 34, protein: 0.8, carbs: 8.0, fat: 0.2, defaultWeight: 300, iconBg: '#FFF5E0' },

  // ─── 坚果类 ───────────────────────────────────────────────────────────────────
  { id: 'n001', name: '核桃', emoji: '🥜', category: '坚果', calories: 654, protein: 15.2, carbs: 13.7, fat: 65.2, defaultWeight: 30, iconBg: '#F5E8D0' },
  { id: 'n002', name: '杏仁', emoji: '🥜', category: '坚果', calories: 579, protein: 21.2, carbs: 21.7, fat: 49.9, defaultWeight: 30, iconBg: '#F5EBD0' },
  { id: 'n003', name: '花生', emoji: '🥜', category: '坚果', calories: 567, protein: 25.8, carbs: 16.1, fat: 49.2, defaultWeight: 30, iconBg: '#F5E8D0' },
  { id: 'n004', name: '腰果', emoji: '🥜', category: '坚果', calories: 553, protein: 18.2, carbs: 30.2, fat: 43.8, defaultWeight: 30, iconBg: '#F5F0E0' },
  { id: 'n005', name: '瓜子（葵花籽）', emoji: '🌻', category: '坚果', calories: 584, protein: 20.8, carbs: 20.0, fat: 51.5, defaultWeight: 30, iconBg: '#FFF8E0' },
  { id: 'n006', name: '芝麻', emoji: '🌰', category: '坚果', calories: 573, protein: 17.7, carbs: 23.5, fat: 49.7, defaultWeight: 15, iconBg: '#F5E8D0' },

  // ─── 零食饮料 ─────────────────────────────────────────────────────────────────
  { id: 's001', name: '薯片（原味）', emoji: '🥔', category: '零食', calories: 536, protein: 6.6, carbs: 54.0, fat: 34.0, defaultWeight: 30, iconBg: '#FFF3E0' },
  { id: 's002', name: '奥利奥（原味）', emoji: '🍪', category: '零食', calories: 471, protein: 4.5, carbs: 69.0, fat: 20.0, defaultWeight: 36, iconBg: '#E8E8E8' },
  { id: 's003', name: '巧克力（黑）', emoji: '🍫', category: '零食', calories: 546, protein: 5.0, carbs: 60.0, fat: 31.0, defaultWeight: 30, iconBg: '#E8D8C0' },
  { id: 's004', name: '冰淇淋（香草）', emoji: '🍦', category: '零食', calories: 207, protein: 3.5, carbs: 23.6, fat: 11.0, defaultWeight: 100, iconBg: '#FFF5E0' },
  { id: 's005', name: '可乐（350ml）', emoji: '🥤', category: '饮料', calories: 140, protein: 0.0, carbs: 38.5, fat: 0.0, defaultWeight: 350, iconBg: '#FFE8E8' },
  { id: 's006', name: '果汁（橙汁）', emoji: '🍊', category: '饮料', calories: 45, protein: 0.7, carbs: 10.4, fat: 0.2, defaultWeight: 250, iconBg: '#FFF0D0' },
  { id: 's007', name: '奶茶（全糖）', emoji: '🧋', category: '饮料', calories: 270, protein: 2.0, carbs: 54.0, fat: 6.0, defaultWeight: 500, iconBg: '#F5EBD0' },
  { id: 's008', name: '奶茶（少糖）', emoji: '🧋', category: '饮料', calories: 180, protein: 2.0, carbs: 33.0, fat: 5.5, defaultWeight: 500, iconBg: '#F5F0E0' },
  { id: 's009', name: '黑咖啡（无糖）', emoji: '☕', category: '饮料', calories: 5, protein: 0.3, carbs: 0.0, fat: 0.0, defaultWeight: 250, iconBg: '#E8DFD8' },
  { id: 's010', name: '绿茶（无糖）', emoji: '🍵', category: '饮料', calories: 2, protein: 0.2, carbs: 0.3, fat: 0.0, defaultWeight: 300, iconBg: '#E8F5E8' },
  { id: 's011', name: '蛋糕（奶油）', emoji: '🎂', category: '零食', calories: 339, protein: 5.0, carbs: 50.0, fat: 13.0, defaultWeight: 100, iconBg: '#FFF0F5' },
  { id: 's012', name: '月饼（莲蓉）', emoji: '🥮', category: '零食', calories: 416, protein: 6.5, carbs: 70.0, fat: 13.0, defaultWeight: 100, iconBg: '#FFF0E0' },
  { id: 's013', name: '麻花', emoji: '🥨', category: '零食', calories: 524, protein: 8.4, carbs: 67.0, fat: 24.0, defaultWeight: 50, iconBg: '#FFF5E0' },
  { id: 's014', name: '海苔（调味）', emoji: '🌊', category: '零食', calories: 187, protein: 28.0, carbs: 8.0, fat: 5.0, defaultWeight: 10, iconBg: '#E8F5F0' },
  { id: 's015', name: '话梅', emoji: '🍑', category: '零食', calories: 352, protein: 1.7, carbs: 86.5, fat: 0.5, defaultWeight: 20, iconBg: '#FFE8E0' },

  // ─── 快餐 / 外卖 ─────────────────────────────────────────────────────────────
  { id: 'k001', name: '麦当劳巨无霸', emoji: '🍔', category: '快餐', calories: 257, protein: 12.5, carbs: 27.0, fat: 10.5, defaultWeight: 220, iconBg: '#FFF3E0' },
  { id: 'k002', name: '肯德基炸鸡腿', emoji: '🍗', category: '快餐', calories: 276, protein: 21.0, carbs: 10.0, fat: 17.0, defaultWeight: 180, iconBg: '#FFF0D0' },
  { id: 'k003', name: '薯条（中）', emoji: '🍟', category: '快餐', calories: 312, protein: 3.9, carbs: 39.0, fat: 16.0, defaultWeight: 117, iconBg: '#FFF5E0' },
  { id: 'k004', name: '披萨（芝士）', emoji: '🍕', category: '快餐', calories: 266, protein: 11.4, carbs: 33.0, fat: 9.8, defaultWeight: 250, iconBg: '#FFF3E0' },
  { id: 'k005', name: '肠粉（猪肉）', emoji: '🌯', category: '快餐', calories: 110, protein: 5.0, carbs: 16.5, fat: 2.8, defaultWeight: 200, iconBg: '#F5F0E8' },
  { id: 'k006', name: '煎饼果子', emoji: '🌯', category: '快餐', calories: 190, protein: 7.5, carbs: 32.0, fat: 4.5, defaultWeight: 200, iconBg: '#FFF5E0' },
  { id: 'k007', name: '三明治（鸡肉蔬菜）', emoji: '🥪', category: '快餐', calories: 220, protein: 12.0, carbs: 28.0, fat: 6.5, defaultWeight: 200, iconBg: '#F0F5E8' },
  { id: 'k008', name: '沙拉（凯撒）', emoji: '🥗', category: '快餐', calories: 170, protein: 9.0, carbs: 10.0, fat: 11.0, defaultWeight: 250, iconBg: '#E8F5E8' },
  { id: 'k009', name: '热狗', emoji: '🌭', category: '快餐', calories: 290, protein: 11.0, carbs: 24.0, fat: 17.0, defaultWeight: 150, iconBg: '#FFE8D0' },
  { id: 'k010', name: '寿司（综合）', emoji: '🍣', category: '快餐', calories: 143, protein: 7.5, carbs: 21.0, fat: 3.0, defaultWeight: 200, iconBg: '#F0F5FF' },
  { id: 'k011', name: '拉面（豚骨）', emoji: '🍜', category: '快餐', calories: 142, protein: 7.2, carbs: 22.0, fat: 3.0, defaultWeight: 400, iconBg: '#FFF5E8' },
  { id: 'k012', name: '黄焖鸡米饭', emoji: '🍛', category: '快餐', calories: 160, protein: 10.5, carbs: 22.0, fat: 4.0, defaultWeight: 400, iconBg: '#FFF8E0' },
  { id: 'k013', name: '沙县小吃拌面', emoji: '🍜', category: '快餐', calories: 155, protein: 5.0, carbs: 28.0, fat: 3.5, defaultWeight: 250, iconBg: '#FFF0E8' },
  { id: 'k014', name: '麻辣烫（综合）', emoji: '🍲', category: '快餐', calories: 120, protein: 8.0, carbs: 12.0, fat: 5.0, defaultWeight: 400, iconBg: '#FFE8E0' },
  { id: 'k015', name: '烤肉饭（猪肉）', emoji: '🍱', category: '快餐', calories: 170, protein: 11.0, carbs: 24.0, fat: 4.5, defaultWeight: 350, iconBg: '#FFF5E8' },

  // ─── 汤品类 ───────────────────────────────────────────────────────────────────
  { id: 'sp001', name: '紫菜蛋花汤', emoji: '🍲', category: '汤品', calories: 34, protein: 2.7, carbs: 1.3, fat: 2.0, defaultWeight: 300, iconBg: '#F0F5FF' },
  { id: 'sp002', name: '番茄蛋花汤', emoji: '🍲', category: '汤品', calories: 28, protein: 1.8, carbs: 3.5, fat: 1.0, defaultWeight: 300, iconBg: '#FFE8E8' },
  { id: 'sp003', name: '玉米排骨汤', emoji: '🍲', category: '汤品', calories: 75, protein: 6.5, carbs: 8.0, fat: 2.5, defaultWeight: 400, iconBg: '#FFF8E8' },
  { id: 'sp004', name: '冬瓜汤', emoji: '🍲', category: '汤品', calories: 15, protein: 0.8, carbs: 3.0, fat: 0.2, defaultWeight: 400, iconBg: '#F0F8F5' },
  { id: 'sp005', name: '酸辣汤', emoji: '🍲', category: '汤品', calories: 55, protein: 3.5, carbs: 6.0, fat: 2.0, defaultWeight: 300, iconBg: '#FFE8E0' },
];

/** 按名称或类别搜索（返回匹配条目的拷贝数组） */
export function searchFoods(query: string): FoodEntry[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase().trim();
  return FOOD_DATABASE.filter(
    (f) =>
      f.name.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q)
  ).slice(0, 50);
}

/** 根据份量(g)计算实际营养值 */
export function calcNutrition(entry: FoodEntry, weightG: number): {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
} {
  const ratio = weightG / 100;
  return {
    calories: Math.round(entry.calories * ratio),
    protein: Math.round(entry.protein * ratio * 10) / 10,
    carbs: Math.round(entry.carbs * ratio * 10) / 10,
    fat: Math.round(entry.fat * ratio * 10) / 10,
  };
}

/** name → FoodEntry reverse lookup (defensive: undefined-safe via Map.get) */
export const FOOD_BY_NAME = new Map<string, FoodEntry>(
  FOOD_DATABASE.map((e) => [e.name, e])
);
