import { Platform } from 'react-native';

export const glassTheme = {
  colors: {
    backgroundGradient: ['#A8B799', '#99A88A', '#8D9C7E'] as const,
    gridLine: 'rgba(24, 30, 22, 0.08)',
    gridDot: 'rgba(24, 30, 22, 0.14)',

    glassSurface: 'rgba(24, 30, 22, 0.05)',
    glassSurfaceStrong: '#111511',
    glassSurfaceSubtle: 'rgba(24, 30, 22, 0.03)',
    glassBorder: '#181E16',
    glassBorderStrong: '#181E16',
    glassBorderMuted: 'rgba(24, 30, 22, 0.28)',
    glassHighlight: 'rgba(255, 255, 255, 0.22)',

    textPrimary: '#181E16',
    textSecondary: '#323C2D',
    textMuted: '#54624C',

    oledSurface: '#111511',
    oledText: '#B8CCA3',
    oledTextMuted: '#6E8060',
    oledBorder: '#2A3327',

    accent: '#181E16',
    accentSurface: '#111511',
    accentBorder: '#181E16',
    accentText: '#B8CCA3',

    success: '#181E16',
    successSurface: 'rgba(24, 30, 22, 0.10)',
    successBorder: '#181E16',

    danger: '#991B1B',
    dangerSurface: 'rgba(153, 27, 27, 0.10)',
    dangerBorder: '#991B1B',

    tabBarBg: '#111511',
  },
  fonts: {
    mono: Platform.select({
      ios: 'Menlo',
      android: 'monospace',
      default: 'monospace',
    }),
  },
  radii: {
    sm: 6,
    md: 10,
    lg: 14,
    pill: 999,
  },
  spacing: {
    xs: 6,
    sm: 12,
    md: 16,
    lg: 22,
    xl: 28,
  },
} as const;
