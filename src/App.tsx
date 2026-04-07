/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DynamicHeader } from './components/DynamicHeader';
import { BottomNav } from './components/BottomNav';
import { GlobalController } from './components/GlobalController';
import { CalendarDashboard } from './components/CalendarDashboard';
import { WorkManager } from './components/WorkManager';
import { MuslimHabits } from './components/MuslimHabits';
import { FinanceTracker } from './components/FinanceTracker';
import { SmartAddOverlay } from './components/SmartAddOverlay';
import { SettingsView } from './components/SettingsView';
import { OnboardingWizard } from './components/OnboardingWizard';
import { useStore } from './store/useStore';
import { useSettingsStore } from './store/useSettingsStore';
import { db } from './core/db';
import { useSmartContextEngine } from './hooks/useSmartContextEngine';

export default function App() {
  const { currentTab, previousTab } = useStore();
  const { performanceMode } = useSettingsStore();

  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);

  // Initialize Smart Context Engine
  useSmartContextEngine();

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const setting = await db.userSettings.get('onboardingCompleted');
        setShowOnboarding(!setting?.value);
      } catch (error) {
        console.error("Failed to check onboarding status", error);
        setShowOnboarding(true); // Default to show if error
      }
    };
    checkOnboarding();
  }, []);

  useEffect(() => {
    if (performanceMode === 'lite') {
      document.documentElement.classList.add('low-spec');
    } else {
      document.documentElement.classList.remove('low-spec');
    }
  }, [performanceMode]);

  if (showOnboarding === null) {
    return <div className="min-h-screen w-full bg-[#0F172A] flex items-center justify-center text-white">Loading...</div>;
  }

  if (showOnboarding) {
    return <OnboardingWizard onComplete={() => setShowOnboarding(false)} />;
  }

  const renderTab = () => {
    const activeTab = currentTab === 'add' ? previousTab : currentTab;
    
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="flex-1 flex flex-col overflow-hidden"
        >
          {activeTab === 'calendar' && <CalendarDashboard />}
          {activeTab === 'work' && <WorkManager />}
          {activeTab === 'muslim' && <MuslimHabits />}
          {activeTab === 'finance' && <FinanceTracker />}
          {activeTab === 'settings' && <SettingsView />}
        </motion.div>
      </AnimatePresence>
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col font-sans relative overflow-hidden">
      
      <div className="relative z-10 flex-1 flex flex-col h-full overflow-hidden pb-24">
        {/* Layer 1: Top Header */}
        <DynamicHeader />
        
        {/* Layer 2 & 4: Dynamic Content based on Tab */}
        {renderTab()}
        
        {/* Global Controller (Sidebar, etc.) */}
        <GlobalController />
      </div>
      
      {/* Layer 6: Bottom Nav */}
      <BottomNav />

      {/* Smart Add Overlay */}
      <SmartAddOverlay />
    </div>
  );
}



