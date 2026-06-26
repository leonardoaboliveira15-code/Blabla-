import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { BlockingSession } from '../types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!Device.isDevice) return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleBlockingNotification(
  session: BlockingSession
): Promise<string | undefined> {
  const granted = await requestNotificationPermissions();
  if (!granted) return undefined;

  const now = new Date();
  const trigger = new Date();
  trigger.setHours(session.scheduledHour, session.scheduledMinute, 0, 0);
  if (trigger <= now) {
    // schedule for tomorrow if time already passed today
    trigger.setDate(trigger.getDate() + 1);
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: '🔒 Hora de trabalhar!',
      body: `"${session.name}" — O teu telemóvel está bloqueado até completares as tarefas.`,
      data: { sessionId: session.id, type: 'blocking_trigger' },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: trigger,
    },
  });

  return id;
}

export async function cancelNotification(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}

export function setupAndroidChannel(): void {
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('blocking', {
      name: 'Bloqueio de tarefas',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }
}
