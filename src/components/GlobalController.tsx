import React, { useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { LeftSidebar } from './LeftSidebar';
import { db } from '../core/db';
import { WidgetRegistry } from '../core/WidgetRegistry';
import { useLocationStore } from '../store/useLocationStore';
import { PatternEngine } from '../intelligence/PatternEngine';
import { AIAssistant } from './AIAssistant';
import '../micro-apps';

export const GlobalController: React.FC = () => {
  const fetchUserLocation = useLocationStore(state => state.fetchUserLocation);

  useEffect(() => {
    fetchUserLocation();
    
    const seedDB = async () => {
      const registeredApps = WidgetRegistry.getAll();
      const existingApps = await db.appRegistry.toArray();
      
      const existingIds = new Set(existingApps.map(a => a.id));
      const maxOrder = existingApps.reduce((max, app) => Math.max(max, app.order || 0), -1);
      
      const appsToAdd = registeredApps
        .filter(app => !existingIds.has(app.id))
        .map((app, index) => ({
          id: app.id,
          title: app.title,
          isActive: 0,
          visibilityMode: 'always_on' as const,
          order: maxOrder + 1 + index
        }));
        
      if (appsToAdd.length > 0) {
        await db.appRegistry.bulkAdd(appsToAdd);
      }
      
      const registeredIds = new Set(registeredApps.map(a => a.id));
      const appsToRemove = existingApps.filter(a => !registeredIds.has(a.id)).map(a => a.id);
      if (appsToRemove.length > 0) {
        await db.appRegistry.bulkDelete(appsToRemove);
      }
    };
    seedDB();
    
    PatternEngine.run();
  }, [fetchUserLocation]);

  return (
    <>
      <Sidebar />
      <LeftSidebar />
      <AIAssistant />
    </>
  );
};

