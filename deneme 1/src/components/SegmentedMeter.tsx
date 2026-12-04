import React from 'react';
import { StyleSheet, View } from 'react-native';
import { glassTheme } from '../theme/glass';

interface SegmentedMeterProps {
  progress: number;
  segments?: number;
  darkSurface?: boolean;
}

/**
 * Dot-matrix / segmented LCD bar inspired by retro hardware meters: [||||||....]
 */
export function SegmentedMeter({
  progress,
  segments = 12,
  darkSurface = false,
}: SegmentedMeterProps) {
  const clamped = Math.min(1, Math.max(0, progress));
  const activeCount = Math.round(clamped * segments);

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: darkSurface
            ? glassTheme.colors.oledTextMuted
            : glassTheme.colors.glassBorder,
        },
      ]}
    >
      {Array.from({ length: segments }, (_, index) => {
        const isActive = index < activeCount;
        return (
          <View
            key={index}
            style={[
              styles.segment,
              {
                backgroundColor: isActive
                  ? darkSurface
                    ? glassTheme.colors.oledText
                    : glassTheme.colors.textPrimary
                  : darkSurface
                    ? 'rgba(184, 204, 163, 0.16)'
                    : 'rgba(24, 30, 22, 0.14)',
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    padding: 6,
    borderWidth: 1.5,
    borderRadius: glassTheme.radii.sm,
  },
  segment: {
    flex: 1,
    height: 16,
    borderRadius: 2,
  },
});
