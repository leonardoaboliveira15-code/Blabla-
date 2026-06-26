import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { BlockingSession, Task } from '../types';
import { loadSessions, saveSessions } from '../utils/storage';
import {
  cancelNotification,
  scheduleBlockingNotification,
} from '../utils/notifications';

interface SessionsContextValue {
  sessions: BlockingSession[];
  loading: boolean;
  createSession: (session: BlockingSession) => Promise<void>;
  updateSession: (session: BlockingSession) => Promise<void>;
  deleteSession: (id: string) => Promise<void>;
  completeTask: (sessionId: string, taskId: string) => Promise<BlockingSession | null>;
  getActiveSession: () => BlockingSession | undefined;
}

const SessionsContext = createContext<SessionsContextValue | null>(null);

export function SessionsProvider({ children }: { children: React.ReactNode }) {
  const [sessions, setSessions] = useState<BlockingSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions().then((data) => {
      setSessions(data);
      setLoading(false);
    });
  }, []);

  const persist = useCallback(async (updated: BlockingSession[]) => {
    setSessions(updated);
    await saveSessions(updated);
  }, []);

  const createSession = useCallback(
    async (session: BlockingSession) => {
      const notificationId = await scheduleBlockingNotification(session);
      const withNotif = { ...session, notificationId };
      await persist([...sessions, withNotif]);
    },
    [sessions, persist]
  );

  const updateSession = useCallback(
    async (session: BlockingSession) => {
      // cancel old notification and reschedule
      const old = sessions.find((s) => s.id === session.id);
      if (old?.notificationId) await cancelNotification(old.notificationId);
      const notificationId = await scheduleBlockingNotification(session);
      const updated = sessions.map((s) =>
        s.id === session.id ? { ...session, notificationId } : s
      );
      await persist(updated);
    },
    [sessions, persist]
  );

  const deleteSession = useCallback(
    async (id: string) => {
      const target = sessions.find((s) => s.id === id);
      if (target?.notificationId) await cancelNotification(target.notificationId);
      await persist(sessions.filter((s) => s.id !== id));
    },
    [sessions, persist]
  );

  const completeTask = useCallback(
    async (sessionId: string, taskId: string): Promise<BlockingSession | null> => {
      const session = sessions.find((s) => s.id === sessionId);
      if (!session) return null;

      const updatedTasks: Task[] = session.tasks.map((t) =>
        t.id === taskId ? { ...t, isCompleted: true } : t
      );

      const completedCount = updatedTasks.filter((t) => t.isCompleted).length;
      const total = updatedTasks.length;
      const percentage = (completedCount / total) * 100;

      let isCompleted = false;
      if (session.completionRequirement === 'one' && completedCount >= 1) {
        isCompleted = true;
      } else if (session.completionRequirement === 'all' && completedCount === total) {
        isCompleted = true;
      } else if (
        session.completionRequirement === 'percentage' &&
        percentage >= session.completionPercentage
      ) {
        isCompleted = true;
      }

      const updatedSession: BlockingSession = {
        ...session,
        tasks: updatedTasks,
        isCompleted,
        isActive: !isCompleted,
        completedAt: isCompleted ? new Date().toISOString() : undefined,
      };

      const updatedSessions = sessions.map((s) =>
        s.id === sessionId ? updatedSession : s
      );
      await persist(updatedSessions);
      return updatedSession;
    },
    [sessions, persist]
  );

  const getActiveSession = useCallback(() => {
    return sessions.find((s) => s.isActive && !s.isCompleted);
  }, [sessions]);

  return (
    <SessionsContext.Provider
      value={{
        sessions,
        loading,
        createSession,
        updateSession,
        deleteSession,
        completeTask,
        getActiveSession,
      }}
    >
      {children}
    </SessionsContext.Provider>
  );
}

export function useSessions() {
  const ctx = useContext(SessionsContext);
  if (!ctx) throw new Error('useSessions must be used inside SessionsProvider');
  return ctx;
}
