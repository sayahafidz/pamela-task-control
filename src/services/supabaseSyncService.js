import { supabase } from './supabaseClient.js';

export const ATTACHMENT_BUCKET = 'pamela-attachments';

const EXT_TO_MIME = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain',
  csv: 'text/csv',
};

export function resolveUploadMime(file) {
  const rawType = String(file?.type || '').trim();
  if (rawType && rawType !== 'application/octet-stream') {
    return rawType;
  }
  const ext = String(file?.name || '').split('.').pop()?.toLowerCase() || '';
  return EXT_TO_MIME[ext] || 'application/octet-stream';
}

export function rowToTask(row) {
  if (!row) return null;
  const pics = Array.isArray(row.pics)
    ? row.pics.map((p) => String(p).trim()).filter(Boolean)
    : [];
  const links = Array.isArray(row.links) ? row.links : [];
  const attachmentIds = Array.isArray(row.attachment_ids) ? row.attachment_ids : [];
  const history = Array.isArray(row.history) ? row.history : [];

  return {
    id: String(row.id || ''),
    name: String(row.name || ''),
    pics,
    source: String(row.source || 'Lainnya'),
    category: String(row.category || ''),
    priority: String(row.priority || 'Med'),
    enteredDate: String(row.entered_date || ''),
    deadline: String(row.deadline || ''),
    status: String(row.status || 'Belum Mulai'),
    completedDate: String(row.completed_date || ''),
    links,
    attachmentIds,
    notes: String(row.notes || ''),
    apkQualityNote: String(row.apk_quality_note || ''),
    history,
    createdBy: String(row.created_by || ''),
    updatedBy: String(row.updated_by || ''),
    updatedAt: String(row.updated_at || ''),
  };
}

export function taskToRow(task, actorUsername = '') {
  const actor = String(actorUsername || task.updatedBy || '').trim();
  return {
    id: String(task.id || ''),
    name: String(task.name || ''),
    pics: Array.isArray(task.pics) ? task.pics : [],
    source: String(task.source || 'Lainnya'),
    category: String(task.category || ''),
    priority: String(task.priority || 'Med'),
    entered_date: String(task.enteredDate || ''),
    deadline: String(task.deadline || ''),
    status: String(task.status || 'Belum Mulai'),
    completed_date: String(task.completedDate || ''),
    links: Array.isArray(task.links) ? task.links : [],
    attachment_ids: Array.isArray(task.attachmentIds) ? task.attachmentIds : [],
    notes: String(task.notes || ''),
    apk_quality_note: String(task.apkQualityNote || ''),
    history: Array.isArray(task.history) ? task.history : [],
    created_by: String(task.createdBy || actor),
    updated_by: actor,
    updated_at: String(task.updatedAt || ''),
  };
}

export function attachmentRowToMeta(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    taskId: String(row.task_id),
    name: String(row.name || 'lampiran'),
    mime: String(row.mime || 'application/octet-stream'),
    size: Number(row.size || 0),
    storagePath: String(row.storage_path || ''),
    uploadedBy: String(row.uploaded_by || ''),
    uploadedAt: String(row.uploaded_at || ''),
  };
}

export function sortTasksNewestFirst(list) {
  const parseNum = (id) => {
    const m = /^SDM-(\d+)$/i.exec(String(id || '').trim());
    return m ? Number(m[1]) : 999999;
  };
  return [...list].sort((a, b) => {
    const diff = parseNum(b.id) - parseNum(a.id);
    if (diff !== 0) return diff;
    return String(b.id).localeCompare(String(a.id));
  });
}

function assertClient() {
  if (!supabase) {
    throw new Error('Koneksi Supabase tidak aktif.');
  }
  return supabase;
}

export async function fetchCloudSnapshot() {
  const client = assertClient();
  const [tasksRes, attRes, pinRes] = await Promise.all([
    client
      .from('tasks')
      .select('*')
      .order('sort_order', { ascending: false })
      .order('id', { ascending: false }),
    client.from('task_attachments').select('*'),
    client
      .from('app_settings')
      .select('value')
      .eq('key', 'custom_pin_map')
      .maybeSingle(),
  ]);

  if (tasksRes.error) throw tasksRes.error;
  if (attRes.error) throw attRes.error;
  if (pinRes.error) throw pinRes.error;

  const tasks = (tasksRes.data || []).map(rowToTask).filter(Boolean);
  const attachments = (attRes.data || []).map(attachmentRowToMeta).filter(Boolean);
  const customPinMap =
    pinRes.data?.value && typeof pinRes.data.value === 'object' ? pinRes.data.value : {};

  return { tasks, attachments, customPinMap };
}

export async function createCloudTask(taskInput, actorUsername = '') {
  const client = assertClient();
  const payload = taskToRow({ ...taskInput, id: '' }, actorUsername);
  delete payload.id;

  const { data, error } = await client.rpc('create_task_next_id', {
    p_task: payload,
  });
  if (error) throw error;
  return rowToTask(data);
}

export async function updateCloudTask(task, actorUsername = '') {
  const client = assertClient();
  const row = taskToRow(task, actorUsername);
  const { id, created_by, ...patch } = row;
  const { data, error } = await client
    .from('tasks')
    .update({
      ...patch,
      server_updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw error;
  return rowToTask(data);
}

export async function deleteCloudTask(taskId, attachmentMetas = []) {
  const client = assertClient();
  const paths = attachmentMetas
    .map((m) => m?.storagePath)
    .filter(Boolean);
  if (paths.length > 0) {
    await client.storage.from(ATTACHMENT_BUCKET).remove(paths);
  }
  const { error } = await client.from('tasks').delete().eq('id', taskId);
  if (error) throw error;
}

export async function upsertCloudTasks(tasks, actorUsername = '') {
  const client = assertClient();
  if (!tasks.length) return [];
  const rows = tasks.map((t) => ({
    ...taskToRow(t, actorUsername),
    server_updated_at: new Date().toISOString(),
  }));
  const { data, error } = await client
    .from('tasks')
    .upsert(rows, { onConflict: 'id' })
    .select('*');
  if (error) throw error;
  return (data || []).map(rowToTask).filter(Boolean);
}

export async function replaceCloudTasks(tasks, actorUsername = '') {
  const client = assertClient();
  const { data: existingAtts } = await client
    .from('task_attachments')
    .select('storage_path');
  const paths = (existingAtts || []).map((a) => a.storage_path).filter(Boolean);
  if (paths.length > 0) {
    await client.storage.from(ATTACHMENT_BUCKET).remove(paths);
  }

  const rows = tasks.map((t) => taskToRow(t, actorUsername));
  const { error } = await client.rpc('replace_all_tasks', { p_tasks: rows });
  if (error) throw error;
}

export async function uploadCloudAttachment(task, file, recordMeta, actorUsername = '') {
  const client = assertClient();
  const contentType = resolveUploadMime(file);
  const storagePath = `${task.id}/${recordMeta.id}_${recordMeta.name}`;

  const { error: uploadErr } = await client.storage
    .from(ATTACHMENT_BUCKET)
    .upload(storagePath, file, {
      contentType,
      upsert: false,
    });
  if (uploadErr) throw uploadErr;

  const metaRow = {
    id: recordMeta.id,
    task_id: task.id,
    name: recordMeta.name,
    mime: contentType,
    size: Number(file.size || 0),
    storage_path: storagePath,
    uploaded_by: String(actorUsername || ''),
    uploaded_at: recordMeta.uploadedAt,
  };

  const { data: insertedMeta, error: metaErr } = await client
    .from('task_attachments')
    .insert(metaRow)
    .select('*')
    .single();

  if (metaErr) {
    await client.storage.from(ATTACHMENT_BUCKET).remove([storagePath]);
    throw metaErr;
  }

  const nextAttachmentIds = [...new Set([...(task.attachmentIds || []), recordMeta.id])];
  const { data: updatedTaskRow, error: taskErr } = await client
    .from('tasks')
    .update({
      attachment_ids: nextAttachmentIds,
      updated_at: recordMeta.uploadedAt,
      updated_by: String(actorUsername || ''),
      server_updated_at: new Date().toISOString(),
    })
    .eq('id', task.id)
    .select('*')
    .single();

  if (taskErr) throw taskErr;

  return {
    meta: attachmentRowToMeta(insertedMeta),
    task: rowToTask(updatedTaskRow),
  };
}

export async function downloadCloudAttachmentBlob(storagePath) {
  const client = assertClient();
  const { data, error } = await client.storage
    .from(ATTACHMENT_BUCKET)
    .download(storagePath);
  if (error) throw error;
  return data;
}

export async function deleteCloudAttachment(task, attachmentId, storagePath, actorUsername = '', updatedAt = '') {
  const client = assertClient();
  if (storagePath) {
    await client.storage.from(ATTACHMENT_BUCKET).remove([storagePath]);
  }
  const { error: delErr } = await client
    .from('task_attachments')
    .delete()
    .eq('id', attachmentId);
  if (delErr) throw delErr;

  if (task) {
    const nextAttachmentIds = (task.attachmentIds || []).filter((id) => id !== attachmentId);
    const { data: updatedRow, error: taskErr } = await client
      .from('tasks')
      .update({
        attachment_ids: nextAttachmentIds,
        updated_at: updatedAt,
        updated_by: String(actorUsername || ''),
        server_updated_at: new Date().toISOString(),
      })
      .eq('id', task.id)
      .select('*')
      .single();
    if (taskErr) throw taskErr;
    return rowToTask(updatedRow);
  }
  return null;
}

export async function saveCloudCustomPinMap(customPinMap) {
  const client = assertClient();
  const { error } = await client
    .from('app_settings')
    .upsert(
      {
        key: 'custom_pin_map',
        value: customPinMap || {},
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    );
  if (error) throw error;
}

export function subscribeCloudChanges({
  onTaskUpsert,
  onTaskDelete,
  onAttachmentUpsert,
  onAttachmentDelete,
  onPinMapUpdate,
  onStatusChange,
}) {
  if (!supabase) return () => {};

  const channel = supabase
    .channel('pamela-task-control-sync')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'tasks' },
      (payload) => {
        if (payload.eventType === 'DELETE') {
          const deletedId = payload.old?.id;
          if (deletedId) onTaskDelete?.(deletedId);
          return;
        }
        const task = rowToTask(payload.new);
        if (task) onTaskUpsert?.(task);
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'task_attachments' },
      (payload) => {
        if (payload.eventType === 'DELETE') {
          const deletedId = payload.old?.id;
          if (deletedId) onAttachmentDelete?.(deletedId);
          return;
        }
        const meta = attachmentRowToMeta(payload.new);
        if (meta) onAttachmentUpsert?.(meta);
      }
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'app_settings', filter: 'key=eq.custom_pin_map' },
      (payload) => {
        const value = payload.new?.value;
        if (value && typeof value === 'object') {
          onPinMapUpdate?.(value);
        }
      }
    )
    .subscribe((status) => {
      onStatusChange?.(status);
    });

  return () => {
    supabase.removeChannel(channel);
  };
}
