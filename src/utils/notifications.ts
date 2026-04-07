export class NotificationService {
  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support desktop notification');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  static async show(title: string, options?: NotificationOptions) {
    const hasPermission = await this.requestPermission();
    if (hasPermission) {
      new Notification(title, {
        icon: '/vite.svg', // Default icon, should be replaced with app icon
        badge: '/vite.svg',
        ...options,
      });
    }
  }

  static async schedule(title: string, options: NotificationOptions & { timestamp: number }) {
    // In a real PWA, this would use the Service Worker and the Web Notification API
    // or the Web Alarm API / Push API.
    // For this prototype, we'll use a simple setTimeout if the time is within the current session.
    // A robust solution requires a Service Worker.
    
    const now = Date.now();
    const delay = options.timestamp - now;
    
    if (delay > 0) {
      // If it's within 24 hours, schedule it in memory (prototype limitation without SW)
      if (delay < 24 * 60 * 60 * 1000) {
        setTimeout(() => {
          this.show(title, options);
        }, delay);
        console.log(`Scheduled notification "${title}" in ${Math.round(delay / 1000 / 60)} minutes.`);
      } else {
        console.log(`Notification "${title}" is too far in the future to schedule in-memory.`);
      }
    }
  }
}
