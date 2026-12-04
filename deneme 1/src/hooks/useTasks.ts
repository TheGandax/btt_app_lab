import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types';

const STORAGE_KEY = '@liquid_focus_tasks_v1';

/**
 * Manages the task list state with AsyncStorage persistence.
 */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!active) return;

        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setTasks(parsed);
          }
        }
      } catch (error) {
        console.warn('Görevler yüklenemedi:', error);
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    }

    loadTasks();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)).catch((error) => {
      console.warn('Görevler kaydedilemedi:', error);
    });
  }, [tasks, isLoaded]);

  const addTask = useCallback((rawTitle: string) => {
    const title = rawTitle.trim();
    if (!title) return false;

    const newTask: Task = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title,
      completed: false,
      createdAt: Date.now(),
    };

    setTasks((prev) => [newTask, ...prev]);
    return true;
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const completedCount = tasks.filter((task) => task.completed).length;

  return {
    tasks,
    isLoaded,
    completedCount,
    totalCount: tasks.length,
    addTask,
    toggleTask,
    deleteTask,
  };
}
