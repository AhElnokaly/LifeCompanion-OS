import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../core/db';

export function useNotes() {
  const recentNotes = useLiveQuery(
    () => db.userNotes.orderBy('timestamp').reverse().limit(3).toArray(),
    []
  );

  const addNote = async (content: string) => {
    if (!content.trim()) return;
    await db.userNotes.add({
      content: content.trim(),
      timestamp: Date.now(),
    });
  };

  return { recentNotes: recentNotes || [], addNote };
}
