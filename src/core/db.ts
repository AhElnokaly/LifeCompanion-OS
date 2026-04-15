// src/core/db.ts
import Dexie, { Table } from 'dexie';

// ============================================================================
// LEGACY SCHEMA (To be migrated)
// ============================================================================
export interface AppRegistryItem { id: string; title: string; isActive: number; visibilityMode: 'always_on' | 'smart' | 'hidden'; order?: number; }
export interface GlobalEvent { id?: number; sourceApp: string; title: string; startTime: number; endTime?: number; category?: string; duration?: number; isCompleted: boolean; priority: number; pomodorosEstimated?: number; pomodorosCompleted?: number; }
export interface UserLog { id?: number; date: string; action: string; }
export interface FinanceLog { id?: number; amount: number; type: 'expense' | 'income' | 'savings'; category: string; date: number; }
export interface UserSettings { key: string; value: any; }
export interface MuslimHabitLog { id?: number; date: string; prayer: string; status: 'on_time' | 'late' | 'missed' | 'done' | 'none'; }
export interface MuslimDhikrLog { id?: number; date: string; type: string; progress: number; total: number; isCompleted: boolean; }
export interface MuslimFastingLog { id?: number; date: string; type: string; status: 'planned' | 'completed' | 'missed'; }
export interface MuslimQuranLog { id?: number; date: string; pagesRead: number; dailyGoal: number; }
export interface MuslimFridayLog { id?: number; date: string; ghusl: boolean; perfume: boolean; kahf: boolean; salawatCount: number; earlyMosque: boolean; duaa: boolean; }
export interface WorkLog { id?: number; date: string; task: string; pomodoros: number; }
export interface FitnessLog { id?: number; date: string; exercise: string; duration: number; }
export interface UserNote { id?: number; content: string; timestamp: number; }
export interface MindLog { id?: number; mood: number; timestamp: number; }
export interface ReadingLog { id?: number; date: string; progress: number; isQuran: boolean; }
export interface AIPattern { id?: number; patternKey: string; data: any; confidence: number; updatedAt: number; }
export interface AIInsight { id?: number; type: string; appSource: string; title: string; body: string; data?: any; isRead: boolean; createdAt: number; }
export interface Project { id?: number; title: string; description?: string; color: string; status: 'active' | 'completed' | 'on_hold'; createdAt: number; }
export interface Task { id?: number; projectId?: number; title: string; isCompleted: boolean; priority: number; dueDate?: number; pomodorosEstimated: number; pomodorosCompleted: number; }
export interface ArchiveItem { id?: number; original_id: number; entity_type: string; data_snapshot: string; archived_at: number; auto_delete_at: number; restored_at: number | null; }
export interface Medication { id?: number; name: string; dose: string; time: string; isActive: boolean; }
export interface MedicationLog { id?: number; medId: number; date: string; taken: boolean; }
export interface CycleLog { id?: number; date: string; flow: 'none' | 'light' | 'medium' | 'heavy'; symptoms: string[]; mood: string; notes: string; }

// ============================================================================
// NEW PDF SCHEMA (Section 2)
// ============================================================================

export interface PrayerState { id?: number; calc_method: string; madhab: string; latitude: number; longitude: number; notifications_on: number; adhan_sound: string; widget_enabled: number; updated_at: number; }
export interface PrayerDailyLog { id?: number; prayer_name: string; prayer_date: string; scheduled_time: number; prayed_at: number | null; status: string; deleted_at: number | null; }
export interface QuranState { id?: number; last_surah: number; last_ayah: number; last_read_at: number | null; qari: string; font_size: number; night_mode: number; reading_streak: number; widget_enabled: number; }
export interface QuranBookmark { id?: number; surah: number; ayah: number; note: string | null; created_at: number; deleted_at: number | null; }
export interface Habit { id?: number; name: string; category: string; is_sunnah: number; frequency: string; target_days: string | null; sort_order: number; created_at: number; deleted_at: number | null; }
export interface HabitCompletion { id?: number; habit_id: number; completed_date: string; completed_at: number; note: string | null; }
export interface FinanceTransaction { id?: number; type: string; amount: number; category: string; note: string | null; is_halal: number; hijri_month: number | null; hijri_year: number | null; transaction_date: string; created_at: number; deleted_at: number | null; }
export interface FinanceSetting { id?: number; currency: string; nisab_gold_grams: number; gold_price_per_gram: number | null; zakat_percentage: number; budget: string | null; widget_enabled: number; }
export interface HealthLog { id?: number; log_type: string; log_date: string; value_num: number | null; value_text: string | null; unit: string | null; note: string | null; created_at: number; deleted_at: number | null; }
export interface PDFTask { id?: number; title: string; niyyah: string | null; priority: string; due_date: string | null; due_hijri: string | null; is_recurring: number; recurrence: string | null; is_completed: number; completed_at: number | null; sort_order: number; created_at: number; deleted_at: number | null; }
export interface Note { id?: number; title: string | null; body: string; tags: string | null; is_bismillah: number; is_favorite: number; created_at: number; updated_at: number; deleted_at: number | null; }
export interface MoodJournal { id?: number; log_date: string; mood_score: number; mood_emoji: string; gratitude_1: string | null; gratitude_2: string | null; gratitude_3: string | null; reflection: string | null; quran_prompt: string | null; created_at: number; deleted_at: number | null; }
export interface AIConversation { id?: number; role: string; content: string; context_snapshot: string | null; madhab: string | null; tokens_used: number | null; created_at: number; deleted_at: number | null; }
export interface CalendarEvent { id?: number; title: string; description: string | null; event_date: string; hijri_date: string | null; coptic_date: string | null; event_type: string; is_all_day: number; start_time: string | null; end_time: string | null; color: string; is_recurring: number; created_at: number; deleted_at: number | null; }
export interface AppSetting { id?: number; key: string; value: string; }
export interface BehaviorLog { id?: number; event_type: string; entity_id: number | null; screen: string | null; hour: number | null; day_of_week: number | null; timestamp: number; }
export interface PDFArchiveItem { id?: number; original_id: number; entity_type: string; data_snapshot: string; archived_at: number; auto_delete_at: number; restored_at: number | null; }

export class LifeCompanionDB extends Dexie {
  // Legacy tables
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
  archive!: Table<ArchiveItem, number>;
  medications!: Table<Medication, number>;
  medicationLogs!: Table<MedicationLog, number>;
  cycleLogs!: Table<CycleLog, number>;

  // New PDF Tables
  prayer_state!: Table<PrayerState, number>;
  prayer_daily_log!: Table<PrayerDailyLog, number>;
  quran_state!: Table<QuranState, number>;
  quran_bookmarks!: Table<QuranBookmark, number>;
  habits!: Table<Habit, number>;
  habit_completions!: Table<HabitCompletion, number>;
  finance_transactions!: Table<FinanceTransaction, number>;
  finance_settings!: Table<FinanceSetting, number>;
  health_logs!: Table<HealthLog, number>;
  pdf_tasks!: Table<PDFTask, number>;
  notes!: Table<Note, number>;
  mood_journal!: Table<MoodJournal, number>;
  ai_conversation!: Table<AIConversation, number>;
  calendar_events!: Table<CalendarEvent, number>;
  app_settings!: Table<AppSetting, number>;
  behavior_log!: Table<BehaviorLog, number>;
  pdf_archive!: Table<PDFArchiveItem, number>;

  constructor() {
    super('LifeCompanionDB');
    
    // Legacy schemas (1-11)
    this.version(1).stores({ appRegistry: 'id, isActive, visibilityMode', globalEvents: '++id, sourceApp, title, startTime, isCompleted, priority', userLogs: '++id, date, action' });
    this.version(2).stores({ financeLog: '++id, type, category, date' });
    this.version(3).stores({ appRegistry: 'id, isActive, visibilityMode, order', globalEvents: '++id, sourceApp, title, startTime, endTime, category, isCompleted, priority', userSettings: 'key' });
    this.version(4).stores({ muslimHabits: '++id, date, prayer, status', workLogs: '++id, date, task', fitnessLogs: '++id, date, exercise' });
    this.version(5).stores({ userNotes: '++id, timestamp' });
    this.version(6).stores({ mindLogs: '++id, timestamp', readingLogs: '++id, date' });
    this.version(7).stores({ aiPatterns: '++id, patternKey', aiInsights: '++id, type, appSource, title, isRead, createdAt' });
    this.version(8).stores({ projects: '++id, title, status', tasks: '++id, projectId, isCompleted, priority' });
    this.version(9).stores({ muslimDhikr: '++id, date, type', muslimFasting: '++id, date, type', muslimQuran: '++id, date', muslimFriday: '++id, date' });
    this.version(10).stores({ archive: '++id, original_id, entity_type, archived_at, auto_delete_at' });
    this.version(11).stores({ medications: '++id, name, isActive', medicationLogs: '++id, medId, date', cycleLogs: '++id, date' });

    // New PDF Schema (Version 12 - Initial flawed version that dropped legacy tables)
    this.version(12).stores({
      prayer_state: '++id, updated_at',
      prayer_daily_log: '++id, prayer_date, status, deleted_at',
      quran_state: '++id, updated_at',
      quran_bookmarks: '++id, surah, ayah, deleted_at',
      habits: '++id, category, is_sunnah, deleted_at',
      habit_completions: '++id, habit_id, completed_date',
      finance_transactions: '++id, type, category, transaction_date, deleted_at',
      finance_settings: '++id',
      health_logs: '++id, log_type, log_date, deleted_at',
      pdf_tasks: '++id, priority, due_date, is_completed, deleted_at',
      notes: '++id, is_favorite, deleted_at',
      mood_journal: '++id, log_date, deleted_at',
      ai_conversation: '++id, role, deleted_at',
      calendar_events: '++id, event_date, event_type, deleted_at',
      app_settings: '++id, key',
      behavior_log: '++id, event_type, timestamp',
      pdf_archive: '++id, entity_type, auto_delete_at, restored_at'
    });

    // New PDF Schema (Version 13 - Restores legacy tables)
    this.version(13).stores({
      // Legacy tables (must be included to prevent dropping)
      appRegistry: 'id, isActive, visibilityMode, order',
      globalEvents: '++id, sourceApp, title, startTime, endTime, category, isCompleted, priority',
      userLogs: '++id, date, action',
      financeLog: '++id, type, category, date',
      userSettings: 'key',
      muslimHabits: '++id, date, prayer, status',
      muslimDhikr: '++id, date, type',
      muslimFasting: '++id, date, type',
      muslimQuran: '++id, date',
      muslimFriday: '++id, date',
      workLogs: '++id, date, task',
      fitnessLogs: '++id, date, exercise',
      userNotes: '++id, timestamp',
      mindLogs: '++id, timestamp',
      readingLogs: '++id, date',
      aiPatterns: '++id, patternKey',
      aiInsights: '++id, type, appSource, title, isRead, createdAt',
      projects: '++id, title, status',
      tasks: '++id, projectId, isCompleted, priority',
      archive: '++id, original_id, entity_type, archived_at, auto_delete_at',
      medications: '++id, name, isActive',
      medicationLogs: '++id, medId, date',
      cycleLogs: '++id, date',

      // New PDF tables
      prayer_state: '++id, updated_at',
      prayer_daily_log: '++id, prayer_date, status, deleted_at',
      quran_state: '++id, updated_at',
      quran_bookmarks: '++id, surah, ayah, deleted_at',
      habits: '++id, category, is_sunnah, deleted_at',
      habit_completions: '++id, habit_id, completed_date',
      finance_transactions: '++id, type, category, transaction_date, deleted_at',
      finance_settings: '++id',
      health_logs: '++id, log_type, log_date, deleted_at',
      pdf_tasks: '++id, priority, due_date, is_completed, deleted_at',
      notes: '++id, is_favorite, deleted_at',
      mood_journal: '++id, log_date, deleted_at',
      ai_conversation: '++id, role, deleted_at',
      calendar_events: '++id, event_date, event_type, deleted_at',
      app_settings: '++id, key',
      behavior_log: '++id, event_type, timestamp',
      pdf_archive: '++id, entity_type, auto_delete_at, restored_at'
    });
  }
}

export const db = new LifeCompanionDB();
