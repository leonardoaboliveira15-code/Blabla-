import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';
import { useSessions } from '../store/SessionsContext';
import { BlockingSession, CompletionRequirement, RootStackParamList, Task } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'CreateSession'>;

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function CreateSessionScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { sessions, createSession, updateSession } = useSessions();

  const editingId = route.params?.sessionId;
  const editing = editingId ? sessions.find((s) => s.id === editingId) : undefined;

  const [name, setName] = useState(editing?.name ?? '');
  const [taskText, setTaskText] = useState('');
  const [tasks, setTasks] = useState<Task[]>(editing?.tasks ?? []);
  const [hour, setHour] = useState(editing?.scheduledHour ?? 9);
  const [minute, setMinute] = useState(editing?.scheduledMinute ?? 0);
  const [requirement, setRequirement] = useState<CompletionRequirement>(
    editing?.completionRequirement ?? 'one'
  );
  const [percentage, setPercentage] = useState(editing?.completionPercentage ?? 50);

  useEffect(() => {
    navigation.setOptions({ title: editing ? 'Editar Sessão' : 'Nova Sessão' });
  }, [editing, navigation]);

  const addTask = useCallback(() => {
    const trimmed = taskText.trim();
    if (!trimmed) return;
    setTasks((prev) => [
      ...prev,
      { id: uuidv4(), text: trimmed, isCompleted: false },
    ]);
    setTaskText('');
  }, [taskText]);

  const removeTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const adjustHour = (delta: number) =>
    setHour((h) => (h + delta + 24) % 24);
  const adjustMinute = (delta: number) =>
    setMinute((m) => (m + delta + 60) % 60);

  async function handleSave() {
    if (!name.trim()) {
      Alert.alert('Falta o nome', 'Dá um nome à sessão.');
      return;
    }
    if (tasks.length === 0) {
      Alert.alert('Sem tarefas', 'Adiciona pelo menos uma tarefa.');
      return;
    }

    const session: BlockingSession = {
      id: editing?.id ?? uuidv4(),
      name: name.trim(),
      tasks,
      scheduledHour: hour,
      scheduledMinute: minute,
      completionRequirement: requirement,
      completionPercentage: percentage,
      isActive: false,
      isCompleted: false,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };

    if (editing) {
      await updateSession(session);
    } else {
      await createSession(session);
    }

    navigation.goBack();
  }

  const requirementOptions: { key: CompletionRequirement; label: string }[] = [
    { key: 'one', label: 'Pelo menos 1' },
    { key: 'percentage', label: 'Percentagem' },
    { key: 'all', label: 'Todas' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Name */}
          <Text style={styles.label}>Nome da sessão</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Trabalho da manhã"
            placeholderTextColor="#555"
            value={name}
            onChangeText={setName}
          />

          {/* Time picker */}
          <Text style={styles.label}>Hora de bloqueio</Text>
          <View style={styles.timePicker}>
            <View style={styles.timeUnit}>
              <TouchableOpacity onPress={() => adjustHour(1)} style={styles.arrow}>
                <Text style={styles.arrowText}>▲</Text>
              </TouchableOpacity>
              <Text style={styles.timeDisplay}>{pad(hour)}</Text>
              <TouchableOpacity onPress={() => adjustHour(-1)} style={styles.arrow}>
                <Text style={styles.arrowText}>▼</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.timeSep}>:</Text>
            <View style={styles.timeUnit}>
              <TouchableOpacity onPress={() => adjustMinute(5)} style={styles.arrow}>
                <Text style={styles.arrowText}>▲</Text>
              </TouchableOpacity>
              <Text style={styles.timeDisplay}>{pad(minute)}</Text>
              <TouchableOpacity onPress={() => adjustMinute(-5)} style={styles.arrow}>
                <Text style={styles.arrowText}>▼</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Tasks */}
          <Text style={styles.label}>Tarefas</Text>
          <View style={styles.taskInputRow}>
            <TextInput
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
              placeholder="Adicionar tarefa..."
              placeholderTextColor="#555"
              value={taskText}
              onChangeText={setTaskText}
              onSubmitEditing={addTask}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addBtn} onPress={addTask}>
              <Text style={styles.addBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          {tasks.map((t) => (
            <View key={t.id} style={styles.taskRow}>
              <Text style={styles.taskRowText}>• {t.text}</Text>
              <TouchableOpacity onPress={() => removeTask(t.id)}>
                <Text style={styles.removeTask}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Completion requirement */}
          <Text style={styles.label}>Condição de desbloqueio</Text>
          <View style={styles.segmented}>
            {requirementOptions.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={[
                  styles.segment,
                  requirement === opt.key && styles.segmentActive,
                ]}
                onPress={() => setRequirement(opt.key)}
              >
                <Text
                  style={[
                    styles.segmentText,
                    requirement === opt.key && styles.segmentTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {requirement === 'percentage' && (
            <View style={styles.percentageRow}>
              <TouchableOpacity
                onPress={() => setPercentage((p) => Math.max(10, p - 10))}
                style={styles.arrow}
              >
                <Text style={styles.arrowText}>◀</Text>
              </TouchableOpacity>
              <Text style={styles.percentageText}>{percentage}%</Text>
              <TouchableOpacity
                onPress={() => setPercentage((p) => Math.min(100, p + 10))}
                style={styles.arrow}
              >
                <Text style={styles.arrowText}>▶</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>
              {editing ? 'Guardar alterações' : 'Criar sessão'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F1A' },
  scroll: { padding: 24, paddingBottom: 60 },
  label: {
    color: '#AAA',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginTop: 24,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
    padding: 16,
    color: '#FFF',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#2E2E3E',
    marginBottom: 4,
  },
  timePicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E1E2E',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2E2E3E',
  },
  timeUnit: { alignItems: 'center' },
  timeSep: { color: '#7C6FFF', fontSize: 36, fontWeight: '700', marginHorizontal: 16 },
  timeDisplay: {
    color: '#FFF',
    fontSize: 48,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    minWidth: 72,
    textAlign: 'center',
  },
  arrow: { padding: 8 },
  arrowText: { color: '#7C6FFF', fontSize: 18 },
  taskInputRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  addBtn: {
    backgroundColor: '#7C6FFF',
    borderRadius: 12,
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { color: '#FFF', fontSize: 24, fontWeight: '700' },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1E1E2E',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#2E2E3E',
  },
  taskRowText: { color: '#E0E0E0', fontSize: 15, flex: 1 },
  removeTask: { color: '#FF5555', fontSize: 14, marginLeft: 10 },
  segmented: {
    flexDirection: 'row',
    backgroundColor: '#1E1E2E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2E2E3E',
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  segmentActive: { backgroundColor: '#7C6FFF' },
  segmentText: { color: '#888', fontSize: 13, fontWeight: '600' },
  segmentTextActive: { color: '#FFF' },
  percentageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    gap: 24,
  },
  percentageText: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '800',
    minWidth: 70,
    textAlign: 'center',
  },
  saveBtn: {
    backgroundColor: '#7C6FFF',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 36,
    shadowColor: '#7C6FFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
