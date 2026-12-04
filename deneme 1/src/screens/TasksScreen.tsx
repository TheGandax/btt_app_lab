import React, { useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '../components/GlassBackground';
import { GlassCard } from '../components/GlassCard';
import { TaskItem } from '../components/TaskItem';
import { useTasks } from '../hooks/useTasks';
import { glassTheme } from '../theme/glass';

export function TasksScreen() {
  const [inputText, setInputText] = useState('');
  const { tasks, completedCount, totalCount, addTask, toggleTask, deleteTask } =
    useTasks();

  const handleAddTask = () => {
    if (addTask(inputText)) {
      setInputText('');
    }
  };

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>GÖREVLER</Text>
              <Text style={styles.subtitle}>GÜNLÜK ODAK LİSTEN</Text>
            </View>

            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {completedCount}/{totalCount}
              </Text>
            </View>
          </View>

          <GlassCard
            style={styles.inputCard}
            contentStyle={styles.inputCardContent}
            variant="strong"
          >
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Yeni görev ekle..."
              placeholderTextColor={glassTheme.colors.oledTextMuted}
              returnKeyType="done"
              onSubmitEditing={handleAddTask}
              selectionColor={glassTheme.colors.oledText}
            />
            <Pressable
              onPress={handleAddTask}
              disabled={!inputText.trim()}
              style={({ pressed }) => [
                styles.addButton,
                !inputText.trim() && styles.addButtonDisabled,
                pressed && inputText.trim() ? styles.pressed : null,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Görev ekle"
            >
              <Ionicons
                name="add"
                size={22}
                color={glassTheme.colors.oledSurface}
              />
            </Pressable>
          </GlassCard>

          <FlatList
            data={tasks}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TaskItem
                task={item}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <GlassCard
                style={styles.emptyCard}
                contentStyle={styles.emptyCardContent}
                variant="subtle"
                intensity={24}
              >
                <Ionicons
                  name="sparkles-outline"
                  size={28}
                  color={glassTheme.colors.accent}
                />
                <Text style={styles.emptyTitle}>Henüz görev eklenmedi</Text>
                <Text style={styles.emptySubtitle}>
                  Yukarıdaki alandan ilk görevini ekleyip tamamladıkça
                  işaretleyebilirsin.
                </Text>
              </GlassCard>
            }
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: glassTheme.spacing.lg,
    paddingTop: glassTheme.spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: glassTheme.spacing.md,
  },
  title: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 1,
    color: glassTheme.colors.textPrimary,
  },
  subtitle: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    letterSpacing: 0.6,
    color: glassTheme.colors.textSecondary,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: glassTheme.radii.sm,
    backgroundColor: glassTheme.colors.oledSurface,
    borderWidth: 1.5,
    borderColor: glassTheme.colors.glassBorder,
  },
  badgeText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 13,
    fontWeight: '700',
    color: glassTheme.colors.oledText,
    fontVariant: ['tabular-nums'],
  },
  inputCard: {
    marginBottom: glassTheme.spacing.md,
  },
  inputCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingLeft: 16,
    paddingRight: 8,
    gap: 10,
  },
  input: {
    flex: 1,
    fontFamily: glassTheme.fonts.mono,
    fontSize: 15,
    color: glassTheme.colors.oledText,
    paddingVertical: 8,
  },
  addButton: {
    width: 38,
    height: 38,
    borderRadius: glassTheme.radii.sm,
    backgroundColor: glassTheme.colors.oledText,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonDisabled: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 120,
  },
  emptyCard: {
    marginTop: glassTheme.spacing.md,
  },
  emptyCardContent: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 24,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: glassTheme.colors.textPrimary,
    marginTop: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: glassTheme.colors.textSecondary,
  },
});
