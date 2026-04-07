import React from 'react';

// +++ أضيف بناءً على طلبك +++
export interface MicroAppProps {
  setTriggerActive: (active: boolean) => void;
  mode?: 'compact' | 'expanded';
  isLiteMode?: boolean;
}

export interface MicroAppDef {
  id: string;
  title: string;
  component: React.FC<MicroAppProps>;
  pushEvent?: (payload: any) => void;
  icon?: React.ReactNode; // +++ أضيف بناءً على طلبك +++
  description?: string;
}

class Registry {
  private apps: MicroAppDef[] = [];

  register(app: MicroAppDef) {
    this.apps.push(app);
  }

  getAll() {
    return this.apps;
  }

  getApp(id: string) {
    return this.apps.find(a => a.id === id);
  }

  broadcastEvent(sourceId: string, payload: any) {
    this.apps.forEach(app => {
      if (app.id !== sourceId && app.pushEvent) {
        app.pushEvent({ source: sourceId, ...payload });
      }
    });
  }

  sendEvent(sourceId: string, targetId: string, payload: any) {
    const target = this.getApp(targetId);
    if (target && target.pushEvent) {
      target.pushEvent({ source: sourceId, ...payload });
    }
  }
}

// Global Registry to ensure modularity. 
// Adding a new micro-app only requires calling register() without modifying the controller.
export const WidgetRegistry = new Registry();
