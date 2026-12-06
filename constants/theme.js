// Sistema de Design POMPA — Instrumento Técnico & Diário de Oficina
// Escala neutra grafite, espaçamento em grade de 4px e acento único de painel

export const COLORS = {
  // Superfícies neutras (rampa grafite)
  bg: '#111214',
  bgCard: '#18191C',
  bgCardHover: '#202226',
  cardBgLight: '#202226',
  bgElevated: '#202226',
  bgInput: '#141518',
  bgModal: 'rgba(10, 11, 13, 0.80)',

  // Fios de contorno (hairlines)
  border: 'rgba(244, 244, 246, 0.08)',
  borderSubtle: 'rgba(244, 244, 246, 0.05)',
  borderStrong: 'rgba(244, 244, 246, 0.16)',
  borderFocus: '#E59524',

  // Hierarquia tipográfica (3 papéis principais)
  textPrimary: '#F2F2F4',
  textSecondary: '#A8ABB3',
  textMuted: '#787C86',
  textDark: '#111214',

  // Acento único de instrumento (âmbar de painel)
  accent: '#E59524',
  accentBg: 'rgba(229, 149, 36, 0.12)',
  accentBorder: 'rgba(229, 149, 36, 0.28)',

  // Aliases de acento e compatibilidade
  primary: '#E59524',
  primaryContainer: '#202226',
  primaryBg: 'rgba(229, 149, 36, 0.12)',
  amber: '#E59524',
  amberLight: '#F0B254',
  amberBg: 'rgba(229, 149, 36, 0.12)',

  // Semântica contida na paleta grafite
  success: '#3FA876',
  secondary: '#3FA876',
  secondaryContainer: 'rgba(63, 168, 118, 0.16)',
  secondaryBg: 'rgba(63, 168, 118, 0.12)',
  emerald: '#3FA876',
  emeraldLight: '#5DC292',
  emeraldBg: 'rgba(63, 168, 118, 0.12)',

  danger: '#D9534F',
  red: '#D9534F',
  redBg: 'rgba(217, 83, 79, 0.12)',

  warning: '#E59524',

  info: '#6E8EB8',
  blue: '#6E8EB8',
  cyan: '#6E8EB8',
  cyanBg: 'rgba(110, 142, 184, 0.12)',
  orange: '#D97B38',
  orangeBg: 'rgba(217, 123, 56, 0.12)',
  purple: '#8E88A8',
  purpleBg: 'rgba(142, 136, 168, 0.12)',
};

// Grade estrita de 4px
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const FONT_SIZE = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 36,
};

// Raios proporcionais (cálculo aninhado: interno = externo - padding)
export const BORDER_RADIUS = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 16,
  full: 9999,
};

export const ICON = {
  size: 18,
  sizeSm: 16,
  strokeWidth: 1.5,
};

export const TABULAR_NUMS = {
  fontVariant: ['tabular-nums'],
};

export const MOTION = {
  easeOutCss: 'cubic-bezier(0.23, 1, 0.32, 1)',
  pressDurationMs: 120,
  pressScale: 0.97,
};

// Em tema escuro, profundidade vem de degraus de superfície e hairlines (sem brilhos coloridos)
export const SHADOWS = {
  sm: {},
  card: {},
  floating: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  glow: {},
  glowPrimary: {},
  glowSecondary: {},
};
