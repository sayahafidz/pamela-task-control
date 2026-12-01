import { describe, expect, it } from 'vitest';
import {
  attachmentRowToMeta,
  resolveUploadMime,
  rowToTask,
  sortTasksNewestFirst,
  taskToRow,
} from '../src/services/supabaseSyncService.js';

describe('supabaseSyncService helpers', () => {
  it('maps between Supabase DB rows and app task objects cleanly', () => {
    const task = {
      id: 'SDM-048',
      name: 'Rekap lembur afdeling III',
      pics: ['Arif', 'Zul'],
      source: 'Disposisi Manajer',
      category: 'Payroll',
      priority: 'High',
      enteredDate: '2026-12-01',
      deadline: '2026-12-03',
      status: 'Dalam Proses',
      completedDate: '',
      links: ['https://example.com/doc'],
      attachmentIds: ['att-1'],
      notes: 'Proses verifikasi',
      apkQualityNote: '',
      history: [{ at: '2026-12-01T15:00:00+07:00', field: 'Dibuat', oldValue: '', newValue: 'Dalam Proses' }],
      createdBy: 'arif',
      updatedBy: 'arif',
      updatedAt: '2026-12-01T15:00:00+07:00',
    };

    const row = taskToRow(task, 'arif');
    expect(row.id).toBe('SDM-048');
    expect(row.entered_date).toBe('2026-12-01');
    expect(row.attachment_ids).toEqual(['att-1']);
    expect(row.created_by).toBe('arif');

    const roundTrip = rowToTask(row);
    expect(roundTrip).toEqual(task);
  });

  it('sorts SDM tasks newest-first by numeric suffix and normalizes upload MIMEs', () => {
    const sorted = sortTasksNewestFirst([
      { id: 'SDM-002' },
      { id: 'SDM-049' },
      { id: 'SDM-048' },
      { id: 'SDM-010' },
    ]);
    expect(sorted.map((t) => t.id)).toEqual(['SDM-049', 'SDM-048', 'SDM-010', 'SDM-002']);

    expect(resolveUploadMime({ name: 'bukti.xlsx', type: '' })).toBe(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    expect(resolveUploadMime({ name: 'surat.pdf', type: 'application/pdf' })).toBe('application/pdf');
    expect(resolveUploadMime({ name: 'rekap.csv', type: 'application/octet-stream' })).toBe('text/csv');
  });

  it('maps task_attachments rows into client attachment metadata', () => {
    const meta = attachmentRowToMeta({
      id: 'att-9',
      task_id: 'SDM-048',
      name: 'sk.pdf',
      mime: 'application/pdf',
      size: 2048,
      storage_path: 'SDM-048/att-9_sk.pdf',
      uploaded_by: 'arif',
      uploaded_at: '2026-12-01T15:10:00+07:00',
    });

    expect(meta).toEqual({
      id: 'att-9',
      taskId: 'SDM-048',
      name: 'sk.pdf',
      mime: 'application/pdf',
      size: 2048,
      storagePath: 'SDM-048/att-9_sk.pdf',
      uploadedBy: 'arif',
      uploadedAt: '2026-12-01T15:10:00+07:00',
    });
  });
});
