import { useLiveQuery } from 'dexie-react-hooks';
import { db, GlobalEvent } from '../core/db';

export function useTasks() {
  const tasks = useLiveQuery(async () => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    return db.globalEvents
      .where('startTime')
      .between(startOfDay.getTime(), endOfDay.getTime())
      .filter(event => event.category === 'task')
      .toArray();
  }, []);

  const toggleTask = async (id: number, isCompleted: boolean) => {
    await db.globalEvents.update(id, { isCompleted });
  };

  return { tasks: tasks || [], toggleTask };
}
