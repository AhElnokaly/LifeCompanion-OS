import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import { db } from '../core/db';
import { useLiveQuery } from 'dexie-react-hooks';

export function useSmartContextEngine() {
  const { setTrigger } = useStore();
  const activeApps = useLiveQuery(() => db.appRegistry.where('isActive').equals(1).toArray()) || [];

  useEffect(() => {
    // This interval checks conditions every minute to update triggers
    const checkContext = () => {
      const now = new Date();
      const hours = now.getHours();
      
      activeApps.forEach(app => {
        if (app.visibilityMode !== 'smart') return;

        let shouldShow = false;

        switch (app.id) {
          case 'muslim-habits':
            // Example: Show around prayer times (simplified for now: show early morning, noon, afternoon, sunset, night)
            // A real implementation would use the prayer times engine
            if (
              (hours >= 4 && hours <= 6) || // Fajr
              (hours >= 11 && hours <= 13) || // Dhuhr
              (hours >= 14 && hours <= 16) || // Asr
              (hours >= 17 && hours <= 19) || // Maghrib
              (hours >= 19 && hours <= 21)    // Isha
            ) {
              shouldShow = true;
            }
            break;
            
          case 'health-meds':
            // Example: Show in the morning and evening for meds
            if ((hours >= 7 && hours <= 9) || (hours >= 20 && hours <= 22)) {
              shouldShow = true;
            }
            break;

          case 'cash-flow':
            // Example: Show at the end of the day or end of the month to log expenses
            if (hours >= 18 || now.getDate() >= 28) {
              shouldShow = true;
            }
            break;

          case 'mood-reflector':
            // Example: Show in the evening to reflect on the day
            if (hours >= 19) {
              shouldShow = true;
            }
            break;
            
          case 'focus-engine':
            // Example: Show during typical work hours
            if (hours >= 9 && hours <= 17 && now.getDay() !== 0 && now.getDay() !== 6) {
              shouldShow = true;
            }
            break;
        }

        setTrigger(app.id, shouldShow);
      });
    };

    // Run immediately and then every minute
    checkContext();
    const interval = setInterval(checkContext, 60000);

    return () => clearInterval(interval);
  }, [activeApps, setTrigger]);
}
