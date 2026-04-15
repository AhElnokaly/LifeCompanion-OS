import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';

export const useLifeScore = () => {
  const today = new Date().toISOString().split('T')[0];

  // Fetch all relevant data for today
  const habitCompletions = useLiveQuery(() => db.habit_completions.where('completed_date').equals(today).toArray()) || [];
  const habits = useLiveQuery(() => db.habits.filter(h => h.deleted_at === null).toArray()) || [];
  
  const prayerLogs = useLiveQuery(() => db.prayer_daily_log.where('prayer_date').equals(today).toArray()) || [];
  const tasks = useLiveQuery(() => db.pdf_tasks.filter(t => t.deleted_at === null).toArray()) || [];
  
  // Quran: We can score based on reading streak or if last_read_at was today
  const quranState = useLiveQuery(() => db.quran_state.toCollection().first());
  
  // Fasting: Using the v9 muslimFasting table or health_logs if migrated
  const fastingLogs = useLiveQuery(() => db.muslimFasting.where('date').equals(today).toArray()) || [];

  let score = 0;
  let breakdown = {
    habits: 0,
    prayers: 0,
    tasks: 0,
    quran: 0,
    fasting: 0
  };

  // 1. Habits Score
  habitCompletions.forEach(c => {
    const habit = habits.find(h => h.id === c.habit_id);
    if (habit) {
      let pts = 10;
      if (habit.is_sunnah === 1) pts += 5;
      score += pts;
      breakdown.habits += pts;
    }
  });

  // 2. Prayers Score
  prayerLogs.forEach(log => {
    if (log.status === 'on_time') {
      score += 20;
      breakdown.prayers += 20;
    } else if (log.status === 'late') {
      score += 10;
      breakdown.prayers += 10;
    }
  });

  // 3. Tasks Score
  tasks.forEach(task => {
    if (task.is_completed === 1) {
      // Check if it was completed today
      if (task.completed_at) {
        const completedDate = new Date(task.completed_at).toISOString().split('T')[0];
        if (completedDate === today) {
          let pts = 10;
          if (task.priority === 'fard') pts += 10;
          if (task.priority === 'sunnah') pts += 5;
          score += pts;
          breakdown.tasks += pts;
        }
      }
    }
  });

  // 4. Quran Score
  if (quranState && quranState.last_read_at) {
    const lastReadDate = new Date(quranState.last_read_at).toISOString().split('T')[0];
    if (lastReadDate === today) {
      const pts = 20; // Flat 20 points for reading Quran today
      score += pts;
      breakdown.quran += pts;
    }
  }

  // 5. Fasting Score
  fastingLogs.forEach(log => {
    // If there's a log for today, they are fasting
    score += 50;
    breakdown.fasting += 50;
  });

  return { score, breakdown };
};
