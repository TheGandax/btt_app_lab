import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { glassTheme } from '../theme/glass';

interface GlassBackgroundProps {
  children: React.ReactNode;
}

const HORIZONTAL_LINES = Array.from({ length: 28 }, (_, i) => i);
const VERTICAL_LINES = Array.from({ length: 14 }, (_, i) => i);

/**
 * Retro LCD olive-sage backdrop with subtle millimeter graph lines,
 * inspired by dot-matrix handheld hardware displays.
 */
export function GlassBackground({ children }: GlassBackgroundProps) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={glassTheme.colors.backgroundGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {HORIZONTAL_LINES.map((row) => (
          <View
            key={`h-${row}`}
            style={[styles.hLine, { top: `${(row + 1) * 3.5}%` }]}
          />
        ))}
        {VERTICAL_LINES.map((col) => (
          <View
            key={`v-${col}`}
            style={[styles.vLine, { left: `${(col + 1) * 7}%` }]}
          />
        ))}
      </View>

      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: glassTheme.colors.backgroundGradient[0],
  },
  hLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: glassTheme.colors.gridLine,
  },
  vLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: glassTheme.colors.gridLine,
  },
  content: {
    flex: 1,
  },
});
