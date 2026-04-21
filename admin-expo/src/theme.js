export const COLORS = {
  bg: '#0d1117',
  surface: 'rgba(255,255,255,0.05)',
  surfaceHover: 'rgba(255,255,255,0.09)',
  border: 'rgba(255,255,255,0.10)',
  primary: '#4ade80',
  primaryDark: '#16a34a',
  accent: '#f97316',
  textMain: '#f1f5f9',
  textSub: '#94a3b8',
  textMuted: '#64748b',
  success: '#10b981',
  successBg: 'rgba(16,185,129,0.15)',
  danger: '#ef4444',
  dangerBg: 'rgba(239,68,68,0.15)',
  warning: '#f59e0b',
  warningBg: 'rgba(245,158,11,0.15)',
  info: '#3b82f6',
  infoBg: 'rgba(59,130,246,0.15)',
}

export const FONTS = {
  regular: { fontFamily: 'System', fontWeight: '400' },
  medium: { fontFamily: 'System', fontWeight: '500' },
  semibold: { fontFamily: 'System', fontWeight: '600' },
  bold: { fontFamily: 'System', fontWeight: '700' },
  extrabold: { fontFamily: 'System', fontWeight: '800' },
}

export const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
