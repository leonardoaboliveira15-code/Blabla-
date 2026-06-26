import React from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useSessions } from '../store/SessionsContext';

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function HistoryScreen() {
  const { sessions } = useSessions();
  const completed = sessions
    .filter((s) => s.isCompleted)
    .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''));

  if (completed.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Histórico</Text>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>🏆</Text>
          <Text style={styles.emptyText}>Ainda sem sessões concluídas</Text>
          <Text style={styles.emptyHint}>
            Completa a tua primeira sessão para a ver aqui.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Histórico</Text>
        <Text style={styles.subtitle}>{completed.length} sessões concluídas</Text>
      </View>
      <FlatList
        data={completed}
        keyExtractor={(s) => s.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const done = item.tasks.filter((t) => t.isCompleted).length;
          const total = item.tasks.length;
          const completedDate = item.completedAt
            ? new Date(item.completedAt).toLocaleDateString('pt-PT', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            : '—';

          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardName}>{item.name}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>✓</Text>
                </View>
              </View>
              <Text style={styles.meta}>
                {done}/{total} tarefas · {pad(item.scheduledHour)}:{pad(item.scheduledMinute)}
              </Text>
              <Text style={styles.date}>Concluída em {completedDate}</Text>
              {item.tasks.map((t) => (
                <View key={t.id} style={styles.taskRow}>
                  <Text style={[styles.taskText, t.isCompleted && styles.taskDone]}>
                    {t.isCompleted ? '✓' : '○'} {t.text}
                  </Text>
                </View>
              ))}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A' },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: { fontSize: 15, color: '#888', marginTop: 4 },
  list: { paddingHorizontal: 20, paddingBottom: 40 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 60, marginBottom: 16 },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 18,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#4CAF5033',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardName: { fontSize: 17, fontWeight: '700', color: '#FFF', flex: 1 },
  badge: {
    backgroundColor: '#4CAF5022',
    borderRadius: 20,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#4CAF5055',
  },
  badgeText: { color: '#4CAF50', fontSize: 14, fontWeight: '700' },
  meta: { color: '#888', fontSize: 13, marginBottom: 4 },
  date: { color: '#666', fontSize: 12, marginBottom: 12 },
  taskRow: { marginTop: 4 },
  taskText: { color: '#777', fontSize: 14 },
  taskDone: { color: '#4CAF50' },
});
