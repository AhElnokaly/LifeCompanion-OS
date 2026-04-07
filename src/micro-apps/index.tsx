import React, { useEffect } from 'react';
import { WidgetRegistry, MicroAppProps } from '../core/WidgetRegistry';
import { MuslimHabits } from './MuslimHabits';
import { TaskWidget } from './TaskWidget';
import { WorkWidget } from './WorkWidget';
import { WaterWidget } from './WaterWidget';
import { FinanceLogger } from './FinanceLogger';
import { CashFlowWidget } from './CashFlowWidget';
import { GoalWidget } from './GoalWidget';
import { MoodTracker } from './MoodTracker';
import { ReadingGoal } from './ReadingGoal';
import { MedicationWidget } from './MedicationWidget';
import { NutritionWidget } from './NutritionWidget';
import { FitnessWidget } from './FitnessWidget';
import { useSettingsStore } from '../store/useSettingsStore';
import { useEcosystemStore } from '../store/useEcosystemStore';
import { HealthMeds } from '../components/widgets/HealthMeds';
import { Moon, Activity, CheckSquare, Briefcase, Droplets, Wallet, LineChart, Target, Smile, BookOpen, Pill, Apple, Dumbbell, GraduationCap, Calendar, Languages } from 'lucide-react';

// +++ أضيف بناءً على طلبك +++
// Helper to create modular dummy micro-apps.
const createDummyApp = (id: string, title: string) => {
  const DummyApp: React.FC<MicroAppProps> = ({ setTriggerActive }) => {
    const { performanceMode } = useSettingsStore();
    
    // Simulate smart trigger for even numbered apps after 3 seconds
    useEffect(() => {
      if (performanceMode === 'lite') return; // Disable non-essential background listeners
      const timer = setTimeout(() => setTriggerActive(true), 3000);
      return () => clearTimeout(timer);
    }, [setTriggerActive, performanceMode]);

    return (
      <div className="p-4 text-[#F8FAFC]">
        <p className="text-sm font-medium">{title} Content</p>
        <p className="text-xs text-[#94A3B8] mt-1">
          This app sends a Smart Trigger after 3s.
        </p>
        <p className="text-xs text-[#38BDF8] mt-2 font-semibold">Active Trigger Sent!</p>
      </div>
    );
  };
  return DummyApp;
};

// Register Muslim Habits
WidgetRegistry.register({
  id: 'muslim-habits',
  title: 'Muslim Habits',
  description: 'Track prayer times, Quran reading, and daily Islamic habits.',
  icon: <Moon size={24} />,
  component: MuslimHabits,
  pushEvent: (payload) => {
    console.log('[Muslim Habits] Received event:', payload);
  }
});

// Register Real Widgets
WidgetRegistry.register({
  id: 'health-meds',
  title: 'Health & Meds',
  description: 'Strict dose tracking, inventory, and cycle tracking.',
  icon: <Activity size={24} />,
  component: HealthMeds,
});
WidgetRegistry.register({
  id: 'task-manager',
  title: 'Task Manager',
  description: 'Manage your daily tasks, priorities, and to-do lists.',
  icon: <CheckSquare size={24} />,
  component: TaskWidget,
  pushEvent: (payload) => {
    console.log('[Task Manager] Received event:', payload);
  }
});

WidgetRegistry.register({
  id: 'work-manager',
  title: 'Work Manager',
  description: 'Deep work timer, focus sessions, and productivity tracking.',
  icon: <Briefcase size={24} />,
  component: WorkWidget,
  pushEvent: (payload) => {
    console.log('[Work Manager] Received event:', payload);
  }
});

WidgetRegistry.register({
  id: 'water-intake',
  title: 'Water Tracker',
  description: 'Log your daily water intake and stay hydrated.',
  icon: <Droplets size={24} />,
  component: WaterWidget,
  pushEvent: (payload) => {
    console.log('[Water Tracker] Received event:', payload);
    if (payload.type === 'WORK_SESSION_ENDED' || payload.type === 'WORKOUT_ENDED') {
      // Trigger hydration need when work or workout ends
      useEcosystemStore.getState().triggerHydrationNeed();
    }
  }
});

WidgetRegistry.register({
  id: 'finance-logger',
  title: 'Finance Logger',
  description: 'Quickly log expenses, income, and savings on the go.',
  icon: <Wallet size={24} />,
  component: FinanceLogger,
});

WidgetRegistry.register({
  id: 'cash-flow',
  title: 'Cash Flow',
  description: 'Visualize your spending patterns and financial health.',
  icon: <LineChart size={24} />,
  component: CashFlowWidget,
});

WidgetRegistry.register({
  id: 'goal-tracker',
  title: 'Goal Tracker',
  description: 'Set and track long-term goals and milestones.',
  icon: <Target size={24} />,
  component: GoalWidget,
});

WidgetRegistry.register({
  id: 'meditation-mood',
  title: 'Meditation & Mood',
  description: 'Log your daily mood and track your mental well-being.',
  icon: <Smile size={24} />,
  component: MoodTracker,
});

WidgetRegistry.register({
  id: 'reading-goals',
  title: 'Reading Goals',
  description: 'Track your reading progress for Quran and general books.',
  icon: <BookOpen size={24} />,
  component: ReadingGoal,
});

WidgetRegistry.register({
  id: 'medication-tracker',
  title: 'Medication Tracker',
  description: 'Never miss a dose with scheduled medication reminders.',
  icon: <Pill size={24} />,
  component: MedicationWidget,
});

WidgetRegistry.register({
  id: 'nutrition-log',
  title: 'Nutrition Log',
  description: 'Log your meals and track your fasting progress.',
  icon: <Apple size={24} />,
  component: NutritionWidget,
});

WidgetRegistry.register({
  id: 'fitness-health',
  title: 'Fitness & Health',
  description: 'Track your workouts, intensity, and active duration.',
  icon: <Dumbbell size={24} />,
  component: FitnessWidget,
  pushEvent: (payload) => {
    console.log('[Fitness & Health] Received event:', payload);
  }
});

// Registering the rest of the LifeCompanion Micro-apps Fleet
const appFleet = [
  { id: 'skill-development', title: 'Skill Development', description: 'Track your progress in learning new skills.', icon: <GraduationCap size={24} /> },
  { id: 'appointment-calendar', title: 'Appointment Calendar (Finance)', description: 'Manage your appointments and financial deadlines.', icon: <Calendar size={24} /> },
  { id: 'language-learning', title: 'Language Learning', description: 'Track your daily language practice and vocabulary.', icon: <Languages size={24} /> },
];

appFleet.forEach(app => {
  WidgetRegistry.register({
    id: app.id,
    title: app.title,
    description: app.description,
    icon: app.icon,
    component: createDummyApp(app.id, app.title),
    pushEvent: (payload) => {
      console.log(`[${app.title}] Received event:`, payload);
    }
  });
});




