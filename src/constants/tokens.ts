export const Colors = {
  warmWhite: '#FAF8F5',
  cream: '#F5F0E8',
  sand: '#E8DFD0',
  morandiApricot: '#D4A574',
  morandiApricotDark: '#C4956A',
  morandiGreen: '#8BA888',
  morandiBlue: '#7A9BB5',
  morandiRose: '#C4A0A0',
  morandiSage: '#A8B5A0',
  textPrimary: '#2D2D2D',
  textSecondary: '#6B6560',
  textLight: '#A09890',
  cardBg: 'rgba(255,255,255,0.85)',
  white: '#FFFFFF',
  // Macro colors
  proteinBg: '#EBF4F0',
  proteinText: '#5A9E7E',
  carbsBg: '#FFF3E0',
  carbsText: '#C87A30',
  fatBg: '#F5EEFF',
  fatText: '#8B6BA8',
  // Ring gradient
  ringStart: '#8BA888',
  ringEnd: '#D4A574',
} as const;

export const Radius = {
  lg: 24,
  md: 16,
  sm: 12,
  xs: 8,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const Shadow = {
  card: {
    shadowColor: '#3D2B1F',   // warm espresso — no cold black
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09,
    shadowRadius: 40,
    elevation: 4,
  },
  cardSm: {
    shadowColor: '#3D2B1F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  addBtn: {
    shadowColor: '#D4A574',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;

export const TAB_BAR_HEIGHT = 90;
export const SCENE_HEADER_HEIGHT = 320;
