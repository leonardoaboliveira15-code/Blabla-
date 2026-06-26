import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BlockingSession } from '../types';

interface Props {
  session: BlockingSession;
  onPress: () => void;
  onDelete: () => void;
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function requirementLabel(session: BlockingSession): string {
  if (session.completionRequirement === 'one') return 'Pelo menos 1 tarefa';
  if (session.completionRequirement === 'all') return 'Todas as tarefas';
  return `${session.completionPercentage}% das tarefas`;
}

export function SessionCard({ session, onPress, onDelete }: Props) {
  const completedCount = session.tasks.filter((t) => t.isCompleted).length;
  const total = session.tasks.length;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.header}>
        <View style={styles.timeChip}>
          <Text style={styles.timeText}>
            {pad(session.scheduledHour)}:{pad(session.scheduledMinute)}
          </Text>
        </View>
        <TouchableOpacity onPress={onDelete} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={styles.deleteBtn}>✕</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.name}>{session.name}</Text>

      <View style={styles.footer}>
        <Text style={styles.meta}>
          {completedCount}/{total} tarefas
        </Text>
        <Text style={styles.meta}>• {requirementLabel(session)}</Text>
      </View>

      {session.isCompleted && (
        <View style={styles.completedBadge}>
          <Text style={styles.completedText}>Concluída ✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 18,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#2E2E3E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  timeChip: {
    backgroundColor: '#7C6FFF22',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#7C6FFF55',
  },
  timeText: {
    color: '#7C6FFF',
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  deleteBtn: {
    color: '#FF5555',
    fontSize: 16,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    gap: 6,
  },
  meta: {
    fontSize: 13,
    color: '#888',
  },
  completedBadge: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: '#4CAF5022',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#4CAF5055',
  },
  completedText: {
    color: '#4CAF50',
    fontSize: 13,
    fontWeight: '600',
  },
});
