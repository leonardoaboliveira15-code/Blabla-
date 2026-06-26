import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SessionCard } from '../components/SessionCard';
import { useSessions } from '../store/SessionsContext';
import { RootStackParamList } from '../types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { sessions, loading, deleteSession, getActiveSession } = useSessions();

  const pending = sessions.filter((s) => !s.isCompleted);

  // redirect to blocking screen if there's an active session
  useEffect(() => {
    const active = getActiveSession();
    if (active) {
      navigation.navigate('BlockingScreen', { sessionId: active.id });
    }
  }, [sessions, getActiveSession, navigation]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loading}>A carregar...</Text>
      </SafeAreaView>
    );
  }

  function handleDelete(id: string, name: string) {
    Alert.alert(
      'Eliminar sessão',
      `Tens a certeza que queres eliminar "${name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => deleteSession(id) },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>TaskBlock</Text>
        <Text style={styles.subtitle}>As tuas sessões de bloqueio</Text>
      </View>

      {pending.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>Sem sessões agendadas</Text>
          <Text style={styles.emptyHint}>
            Cria uma sessão para bloquear o teu telemóvel e forçar-te a trabalhar.
          </Text>
        </View>
      ) : (
        <FlatList
          data={pending}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              onPress={() =>
                navigation.navigate('CreateSession', { sessionId: item.id })
              }
              onDelete={() => handleDelete(item.id, item.name)}
            />
          )}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('CreateSession', {})}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+ Nova Sessão</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1A',
  },
  loading: {
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#888',
    marginTop: 4,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyHint: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    left: 24,
    right: 24,
    backgroundColor: '#7C6FFF',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: '#7C6FFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
