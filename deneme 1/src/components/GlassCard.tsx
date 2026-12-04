import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { glassTheme } from '../theme/glass';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  intensity?: number;
  variant?: 'default' | 'strong' | 'subtle';
}

/**
 * Retro LCD / OLED hardware container:
 * - 'default' / 'subtle': crisp ink-bordered LCD frame on olive-sage surface
 * - 'strong': matte-black OLED sub-display panel with high contrast
 */
export function GlassCard({
  children,
  style,
  contentStyle,
  variant = 'default',
}: GlassCardProps) {
  const isOled = variant === 'strong';
  const surfaceColor = isOled
    ? glassTheme.colors.oledSurface
    : variant === 'subtle'
      ? glassTheme.colors.glassSurfaceSubtle
      : glassTheme.colors.glassSurface;

  return (
    <View
      style={[
        styles.outer,
        isOled ? styles.outerOled : styles.outerLcd,
        { backgroundColor: surfaceColor },
        style,
      ]}
    >
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: glassTheme.radii.md,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  outerLcd: {
    borderColor: glassTheme.colors.glassBorder,
  },
  outerOled: {
    borderColor: glassTheme.colors.glassBorderStrong,
  },
  content: {
    padding: glassTheme.spacing.md,
  },
});
