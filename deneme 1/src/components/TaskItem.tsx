import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types';
import { glassTheme } from '../theme/glass';
import { GlassCard } from './GlassCard';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  return (
    <GlassCard style={styles.card} contentStyle={styles.cardContent} intensity={28}>
      <Pressable
        onPress={() => onToggle(task.id)}
        style={({ pressed }) => [styles.toggleArea, pressed && styles.pressed]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={task.title}
      >
        <View
          style={[
            styles.checkbox,
            task.completed ? styles.checkboxChecked : styles.checkboxUnchecked,
          ]}
        >
          {task.completed && (
            <Ionicons
              name="checkmark"
              size={15}
              color={glassTheme.colors.oledText}
            />
          )}
        </View>

        <Text
          style={[
            styles.title,
            task.completed && styles.titleCompleted,
          ]}
          numberOfLines={3}
        >
          {task.title}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => onDelete(task.id)}
        hitSlop={10}
        style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Görevi sil"
      >
        <Ionicons
          name="trash-outline"
          size={18}
          color={glassTheme.colors.textMuted}
        />
      </Pressable>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: glassTheme.spacing.sm,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  toggleArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  pressed: {
    opacity: 0.7,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  checkboxUnchecked: {
    borderColor: glassTheme.colors.glassBorder,
    backgroundColor: 'transparent',
  },
  checkboxChecked: {
    borderColor: glassTheme.colors.glassBorder,
    backgroundColor: glassTheme.colors.oledSurface,
  },
  title: {
    flex: 1,
    fontFamily: glassTheme.fonts.mono,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: glassTheme.colors.textPrimary,
  },
  titleCompleted: {
    color: glassTheme.colors.textMuted,
    textDecorationLine: 'line-through',
  },
  deleteButton: {
    marginLeft: 10,
    padding: 6,
    borderRadius: glassTheme.radii.pill,
  },
});
