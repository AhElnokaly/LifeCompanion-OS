import Dexie, { Table } from 'dexie';

// +++ أضيف بناءً على طلبك +++
export interface AppRegistryItem {
  id: string;
  title: string;
  isActive: number; // 0 or 1
  visibilityMode: 'always_on' | 'smart' | 'hidden';
  order?: number;
}

export interface GlobalEvent {
  id?: number;
  sourceApp: string;
  title: string;
  startTime: number;
  endTime?: number;
  category?: string;
  duration?: number; // Duration in minutes
  isCompleted: boolean;
  priority: number;
  pomodorosEstimated?: number;
  pomodorosCompleted?: number;
}

export interface UserLog {
  id?: number;
  date: string;
  action: string;
}

export interface FinanceLog {
  id?: number;
  amount: number;
  type: 'expense' | 'income' | 'savings';
  category: string;
  date: number;
}

export interface UserSettings {
  key: string;
  value: any;
}

export interface MuslimHabitLog {
  id?: number;
  date: string;
  prayer: string;
  status: 'on_time' | 'late' | 'missed' | 'done' | 'none'; // 'done'/'none' for legacy/sunna
}

export interface MuslimDhikrLog {
  id?: number;
  date: string;
  type: string; // 'morning', 'evening', 'post_prayer'
  progress: number;
  total: number;
  isCompleted: boolean;
}

export interface MuslimFastingLog {
  id?: number;
  date: string;
  type: string; // 'ramadan', 'white_days', 'monday_thursday', 'dawood', 'custom'
  status: 'planned' | 'completed' | 'missed';
}

export interface MuslimQuranLog {
  id?: number;
  date: string;
  pagesRead: number;
  dailyGoal: number;
}

export interface MuslimFridayLog {
  id?: number;
  date: string; // YYYY-MM-DD of the Friday
  ghusl: boolean;
  perfume: boolean;
  kahf: boolean;
  salawatCount: number;
  earlyMosque: boolean;
  duaa: boolean;
}

export interface WorkLog {
  id?: number;
  date: string;
  task: string;
  pomodoros: number;
}

export interface FitnessLog {
  id?: number;
  date: string;
  exercise: string;
  duration: number;
}

export interface UserNote {
  id?: number;
  content: string;
  timestamp: number;
}

// +++ أضيف بناءً على طلبك +++
export interface MindLog {
  id?: number;
  mood: number;
  timestamp: number;
}

export interface ReadingLog {
  id?: number;
  date: string;
  progress: number;
  isQuran: boolean;
}

export interface AIPattern {
  id?: number;
  patternKey: string;
  data: any;
  confidence: number;
  updatedAt: number;
}

export interface AIInsight {
  id?: number;
  type: string;
  appSource: string;
  title: string;
  body: string;
  data?: any;
  isRead: boolean;
  createdAt: number;
}

// +++ أضيف بناءً على طلبك +++
export interface Project {
  id?: number;
  title: string;
  description?: string;
  color: string;
  status: 'active' | 'completed' | 'on_hold';
  createdAt: number;
}

export interface Task {
  id?: number;
  projectId?: number;
  title: string;
  isCompleted: boolean;
  priority: number;
  dueDate?: number;
  pomodorosEstimated: number;
  pomodorosCompleted: number;
}

export class LifeCompanionDB extends Dexie {
  appRegistry!: Table<AppRegistryItem, string>;
  globalEvents!: Table<GlobalEvent, number>;
  userLogs!: Table<UserLog, number>;
  financeLog!: Table<FinanceLog, number>;
  userSettings!: Table<UserSettings, string>;
  muslimHabits!: Table<MuslimHabitLog, number>;
  muslimDhikr!: Table<MuslimDhikrLog, number>;
  muslimFasting!: Table<MuslimFastingLog, number>;
  muslimQuran!: Table<MuslimQuranLog, number>;
  muslimFriday!: Table<MuslimFridayLog, number>;
  workLogs!: Table<WorkLog, number>;
  fitnessLogs!: Table<FitnessLog, number>;
  userNotes!: Table<UserNote, number>;
  mindLogs!: Table<MindLog, number>;
  readingLogs!: Table<ReadingLog, number>;
  aiPatterns!: Table<AIPattern, number>;
  aiInsights!: Table<AIInsight, number>;
  projects!: Table<Project, number>;
  tasks!: Table<Task, number>;

  constructor() {
    super('LifeCompanionDB');
    // تعريف الجداول
    this.version(1).stores({
      appRegistry: 'id, isActive, visibilityMode', // id: 'water', 'prayer', etc.
      globalEvents: '++id, sourceApp, title, startTime, isCompleted, priority',
      userLogs: '++id, date, action' 
    });
    this.version(2).stores({
      financeLog: '++id, type, category, date'
    });
    this.version(3).stores({
      appRegistry: 'id, isActive, visibilityMode, order',
      globalEvents: '++id, sourceApp, title, startTime, endTime, category, isCompleted, priority',
      userSettings: 'key'
    });
    this.version(4).stores({
      muslimHabits: '++id, date, prayer, status',
      workLogs: '++id, date, task',
      fitnessLogs: '++id, date, exercise'
    });
    // +++ أضيف بناءً على طلبك +++
    this.version(5).stores({
      userNotes: '++id, timestamp'
    });
    // +++ أضيف بناءً على طلبك +++
    this.version(6).stores({
      mindLogs: '++id, timestamp',
      readingLogs: '++id, date'
    });
    // +++ أضيف بناءً على طلبك +++
    this.version(7).stores({
      aiPatterns: '++id, patternKey',
      aiInsights: '++id, type, appSource, title, isRead, createdAt'
    });
    // +++ أضيف بناءً على طلبك +++
    this.version(8).stores({
      projects: '++id, title, status',
      tasks: '++id, projectId, isCompleted, priority'
    });
    this.version(9).stores({
      muslimDhikr: '++id, date, type',
      muslimFasting: '++id, date, type',
      muslimQuran: '++id, date',
      muslimFriday: '++id, date'
    });
  }
}

export const db = new LifeCompanionDB();
