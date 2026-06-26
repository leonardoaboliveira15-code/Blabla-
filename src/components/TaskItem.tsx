import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Task } from '../types';

interface Props {
  task: Task;
  onComplete?: (taskId: string) => void;
  readonly?: boolean;
}

export function TaskItem({ task, onComplete, readonly }: Props) {
  return (
    <TouchableOpacity
      style={[styles.container, task.isCompleted && styles.completed]}
      onPress={() => !readonly && !task.isCompleted && onComplete?.(task.id)}
      disabled={readonly || task.isCompleted}
      activeOpacity={0.7}
    >
      <View style={[styles.checkbox, task.isCompleted && styles.checkboxDone]}>
        {task.isCompleted && <Text style={styles.checkmark}>✓</Text>}
      </View>
      <Text style={[styles.text, task.isCompleted && styles.textDone]}>
        {task.text}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#2E2E3E',
  },
  completed: {
    opacity: 0.6,
    borderColor: '#4CAF50',
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#7C6FFF',
    marginRight: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  text: {
    fontSize: 16,
    color: '#E0E0E0',
    flex: 1,
  },
  textDone: {
    textDecorationLine: 'line-through',
    color: '#888',
  },
});
