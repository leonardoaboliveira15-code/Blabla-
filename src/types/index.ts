export type CompletionRequirement = 'one' | 'all' | 'percentage';

export interface Task {
  id: string;
  text: string;
  isCompleted: boolean;
}

export interface BlockingSession {
  id: string;
  name: string;
  tasks: Task[];
  scheduledHour: number;
  scheduledMinute: number;
  completionRequirement: CompletionRequirement;
  completionPercentage: number; // 1–100, used when requirement is 'percentage'
  isActive: boolean;
  isCompleted: boolean;
  createdAt: string;
  completedAt?: string;
  notificationId?: string;
}

export type RootStackParamList = {
  Main: undefined;
  CreateSession: { sessionId?: string };
  BlockingScreen: { sessionId: string };
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
};
