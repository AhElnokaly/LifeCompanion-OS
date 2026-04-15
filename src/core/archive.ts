import { db } from './db';

const ARCHIVE_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Soft deletes an item from a specified table and moves a copy to the archive.
 * @param tableName The name of the table (e.g., 'habits', 'pdf_tasks')
 * @param id The ID of the record to delete
 */
export async function softDelete(tableName: string, id: number): Promise<void> {
  return db.transaction('rw', db.table(tableName), db.pdf_archive, async () => {
    const table = db.table(tableName);
    const record = await table.get(id);
    
    if (!record) {
      throw new Error(`Record with id ${id} not found in table ${tableName}`);
    }

    const now = Date.now();
    
    // 1. Update source table with deleted_at
    await table.update(id, { deleted_at: now });

    // 2. Insert into archive
    await db.pdf_archive.add({
      original_id: id,
      entity_type: tableName,
      data_snapshot: JSON.stringify(record),
      archived_at: now,
      auto_delete_at: now + (ARCHIVE_DAYS * MS_PER_DAY),
      restored_at: null
    });
  });
}

/**
 * Restores an item from the archive back to its active state.
 * @param archiveId The ID of the record in the pdf_archive table
 */
export async function restoreFromArchive(archiveId: number): Promise<void> {
  const archiveRecord = await db.pdf_archive.get(archiveId);
  if (!archiveRecord) {
    throw new Error(`Archive record with id ${archiveId} not found`);
  }

  const tableName = archiveRecord.entity_type;
  
  return db.transaction('rw', db.table(tableName), db.pdf_archive, async () => {
    const table = db.table(tableName);
    
    // 1. Remove deleted_at from source table
    await table.update(archiveRecord.original_id, { deleted_at: null });

    // 2. Mark archive record as restored (for logging) before deleting
    await db.pdf_archive.update(archiveId, { restored_at: Date.now() });
    
    // 3. Delete from archive
    await db.pdf_archive.delete(archiveId);
  });
}

/**
 * Runs on app open to permanently delete expired archive records.
 */
export async function autoCleanupArchive(): Promise<void> {
  const now = Date.now();
  
  return db.transaction('rw', db.pdf_archive, async () => {
    // Find records where auto_delete_at < now AND restored_at is null
    const expiredRecords = await db.pdf_archive
      .filter(record => record.auto_delete_at < now && record.restored_at === null)
      .toArray();

    const idsToDelete = expiredRecords.map(r => r.id!);
    if (idsToDelete.length > 0) {
      await db.pdf_archive.bulkDelete(idsToDelete);
      console.log(`[Archive] Cleaned up ${idsToDelete.length} expired records.`);
    }
  });
}
