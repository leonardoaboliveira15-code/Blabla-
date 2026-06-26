import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useRef } from 'react';
import {
  Alert,
  AppState,
  BackHandler,
  FlatList,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { TaskItem } from '../components/TaskItem';
import { useSessions } from '../store/SessionsContext';
import { BlockingSession, RootStackParamList } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'BlockingScreen'>;

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function unlockHint(session: BlockingSession): string {
  const done = session.tasks.filter((t) => t.isCompleted).length;
  const total = session.tasks.length;
  if (session.completionRequirement === 'one') {
    return `Completa pelo menos 1 tarefa para desbloquear (${done}/${total})`;
  }
  if (session.completionRequirement === 'all') {
    return `Completa todas as tarefas para desbloquear (${done}/${total})`;
  }
  const needed = Math.ceil((session.completionPercentage / 100) * total);
  return `Completa ${needed} de ${total} tarefas para desbloquear (${done}/${total})`;
}

export function BlockingScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { sessions, completeTask } = useSessions();

  const session = sessions.find((s) => s.id === route.params.sessionId);
  const appState = useRef(AppState.currentState);

  // Block Android back button
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert(
        '🔒 Bloqueado',
        'Completa as tarefas para sair desta sessão.',
        [{ text: 'OK' }]
      );
      return true; // prevent default back action
    });
    return () => sub.remove();
  }, []);

  // Detect when app goes to background and bring it back
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (
        appState.current === 'active' &&
        nextState.match(/inactive|background/)
      ) {
        // On Android a foreground service would keep the app visible;
        // here we at least alert the user when they return
      }
      appState.current = nextState;
    });
    return () => sub.remove();
  }, []);

  // Once session is marked complete, navigate back home
  useEffect(() => {
    if (session?.isCompleted) {
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    }
  }, [session?.isCompleted, navigation]);

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Sessão não encontrada.</Text>
      </SafeAreaView>
    );
  }

  async function handleComplete(taskId: string) {
    const updated = await completeTask(session!.id, taskId);
    if (updated?.isCompleted) {
      Alert.alert(
        '🎉 Desbloqueado!',
        'Boa! Completaste os requisitos. O telemóvel está desbloqueado.',
        [
          {
            text: 'Continuar',
            onPress: () =>
              navigation.reset({ index: 0, routes: [{ name: 'Main' }] }),
          },
        ]
      );
    }
  }

  const completedCount = session.tasks.filter((t) => t.isCompleted).length;
  const total = session.tasks.length;
  const progress = total > 0 ? completedCount / total : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.lockBadge}>
        <Text style={styles.lockIcon}>🔒</Text>
        <Text style={styles.lockLabel}>BLOQUEADO</Text>
      </View>

      <Text style={styles.sessionName}>{session.name}</Text>
      <Text style={styles.hint}>{unlockHint(session)}</Text>

      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` as any }]} />
      </View>
      <Text style={styles.progressText}>
        {completedCount}/{total} concluídas
      </Text>

      <FlatList
        data={session.tasks}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.taskList}
        renderItem={({ item }) => (
          <TaskItem task={item} onComplete={handleComplete} />
        )}
        style={{ flex: 1, marginTop: 8 }}
      />

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Agendado para {pad(session.scheduledHour)}:{pad(session.scheduledMinute)}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A14',
  },
  errorText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
  },
  lockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 28,
    paddingBottom: 8,
  },
  lockIcon: { fontSize: 28 },
  lockLabel: {
    color: '#FF5555',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 3,
  },
  sessionName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFF',
    textAlign: 'center',
    paddingHorizontal: 24,
    marginTop: 8,
  },
  hint: {
    color: '#AAA',
    textAlign: 'center',
    fontSize: 14,
    marginTop: 10,
    paddingHorizontal: 32,
    lineHeight: 20,
  },
  progressBar: {
    marginHorizontal: 24,
    marginTop: 20,
    height: 8,
    backgroundColor: '#1E1E2E',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7C6FFF',
    borderRadius: 4,
  },
  progressText: {
    color: '#666',
    textAlign: 'center',
    fontSize: 13,
    marginTop: 8,
  },
  taskList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#1E1E2E',
  },
  footerText: {
    color: '#555',
    fontSize: 13,
  },
});
