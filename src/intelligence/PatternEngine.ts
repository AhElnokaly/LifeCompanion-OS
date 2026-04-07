// src/intelligence/PatternEngine.ts
// +++ أضيف بناءً على طلبك +++
import { db } from '../core/db';

export class PatternEngine {
  static async run() {
    console.log('[PatternEngine] Running analysis...');
    
    await this.analyzePrayerPatterns();
    await this.analyzeWaterPatterns();
    await this.analyzeSleepPatterns();
    
    console.log('[PatternEngine] Analysis complete.');
  }

  private static async analyzePrayerPatterns() {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentPrayers = await db.muslimHabits
      .filter(p => new Date(p.date).getTime() > sevenDaysAgo)
      .toArray();

    const fajrMissed = recentPrayers.filter(p => p.prayer === 'Fajr' && p.status === 'missed').length;

    if (fajrMissed >= 3) {
      await this.saveInsight({
        type: 'suggestion',
        appSource: 'muslim-habits',
        title: 'Fajr Struggle Detected',
        body: 'You missed Fajr 3 times this week. Shall I set a stronger alarm 30 mins before?',
        data: { fajrMissed }
      });
    }
  }

  private static async analyzeWaterPatterns() {
    const today = new Date().toISOString().split('T')[0];
    const logs = await db.globalEvents
      .where('sourceApp')
      .equals('water-intake')
      .filter(e => e.startTime > new Date(today).getTime())
      .toArray();

    const totalWater = logs.reduce((sum, e) => {
      const match = e.title.match(/(\d+)/);
      return match ? sum + parseInt(match[1], 10) : sum;
    }, 0);

    const goal = 2500; // Default goal
    const now = new Date();
    
    if (now.getHours() >= 16 && totalWater < goal * 0.6) {
      await this.saveInsight({
        type: 'alert',
        appSource: 'water-intake',
        title: 'Water Deficit',
        body: `You've only had ${totalWater}ml. Drink 2 cups now!`,
        data: { totalWater, goal }
      });
    }
  }

  private static async analyzeSleepPatterns() {
    // Placeholder for sleep analysis
  }

  private static async saveInsight(insight: { type: string, appSource: string, title: string, body: string, data?: any }) {
    const existing = await db.aiInsights
      .where('title')
      .equals(insight.title)
      .and(i => !i.isRead)
      .first();

    if (!existing) {
      await db.aiInsights.add({
        ...insight,
        isRead: false,
        createdAt: Date.now()
      });
    }
  }
}
