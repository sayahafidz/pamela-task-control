import { computed, reactive, ref, watch } from 'vue';
import initialTasks from '../data/initialTasks.json';
import {
  getJakartaDateStr,
  getJakartaTimestamp,
} from '../utils/dateUtils.js';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_SOURCES,
  TASK_STATUSES,
  computeDashboardMetrics,
  computePicRanking,
  generateNextTaskId,
} from '../utils/kpiEngine.js';
import {
  sanitizeHttpUrl,
  validateUploadFile,
} from '../utils/security.js';
import {
  clearAllAttachmentRecords,
  clearPersistedState,
  deleteAttachmentRecord,
  getAttachmentRecord,
  listAttachmentMetadata,
  loadPersistedState,
  saveAttachmentRecord,
  savePersistedState,
} from '../services/storageService.js';

function cloneSeedTasks() {
  return JSON.parse(JSON.stringify(initialTasks));
}

const persisted = typeof window !== 'undefined' ? loadPersistedState() : null;

const tasks = ref(persisted?.tasks?.length ? persisted.tasks : cloneSeedTasks());
const referenceTodayStr = ref(persisted?.referenceTodayStr || getJakartaDateStr());
const povMode = ref(persisted?.povMode || 'apk'); // 'apk' | 'manajer' | 'pic'
const povPic = ref(persisted?.povPic || 'Sutrisman');
const rankingMonth = ref('');
const attachmentsById = reactive({});
const toasts = ref([]);

let toastSeq = 0;

export function pushToast(message, type = 'success') {
  const id = ++toastSeq;
  toasts.value.push({ id, message, type });
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }, 4000);
}

export function dismissToast(id) {
  toasts.value = toasts.value.filter((t) => t.id !== id);
}

async function hydrateAttachments() {
  const items = await listAttachmentMetadata();
  for (const key of Object.keys(attachmentsById)) {
    delete attachmentsById[key];
  }
  for (const item of items) {
    attachmentsById[item.id] = item;
  }
}

if (typeof window !== 'undefined') {
  hydrateAttachments();
  watch(
    [tasks, referenceTodayStr, povMode, povPic],
    () => {
      savePersistedState({
        tasks: tasks.value,
        referenceTodayStr: referenceTodayStr.value,
        povMode: povMode.value,
        povPic: povPic.value,
      });
    },
    { deep: true }
  );
}

export function useTaskStore() {
  const distinctPics = computed(() => {
    const set = new Set();
    for (const t of tasks.value) {
      for (const p of t.pics || []) {
        if (p) set.add(p);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  });

  const povInfo = computed(() => {
    if (povMode.value === 'manajer') {
      return {
        mode: 'manajer',
        pic: '',
        label: 'Manajer (Monitoring)',
        description: 'Tampilan eksekutif seluruh SDM (read-only: monitoring KPI, keterlambatan, dan ranking PIC).',
        canCreateTask: false,
        canEditFullTask: false,
        canUpdateProgress: false,
        canDeleteTask: false,
        canManageData: false,
        isReadOnly: true,
      };
    }
    if (povMode.value === 'pic') {
      const activePic = distinctPics.value.includes(povPic.value)
        ? povPic.value
        : distinctPics.value[0] || '';
      return {
        mode: 'pic',
        pic: activePic,
        label: `PIC · ${activePic}`,
        description: `Menampilkan tugas milik ${activePic}. Dapat memperbarui status, kendala, dan bukti lampiran (deadline & hapus tugas dikunci).`,
        canCreateTask: false,
        canEditFullTask: false,
        canUpdateProgress: true,
        canDeleteTask: false,
        canManageData: false,
        isReadOnly: false,
      };
    }
    return {
      mode: 'apk',
      pic: '',
      label: 'APK / Asisten (Koordinator)',
      description: 'Akses penuh seluruh SDM: tambah/edit/hapus tugas, tetapkan PIC & deadline, review bukti, dan kelola data.',
      canCreateTask: true,
      canEditFullTask: true,
      canUpdateProgress: true,
      canDeleteTask: true,
      canManageData: true,
      isReadOnly: false,
    };
  });

  const scopedTasks = computed(() => {
    if (povInfo.value.mode === 'pic' && povInfo.value.pic) {
      return tasks.value.filter((t) => (t.pics || []).includes(povInfo.value.pic));
    }
    return tasks.value;
  });

  const metrics = computed(() =>
    computeDashboardMetrics(scopedTasks.value, referenceTodayStr.value)
  );

  const ranking = computed(() =>
    computePicRanking(tasks.value, referenceTodayStr.value, {
      monthFilter: rankingMonth.value,
    })
  );

  const distinctCategories = computed(() => {
    const set = new Set(TASK_CATEGORIES);
    for (const t of tasks.value) {
      if (t.category) set.add(t.category);
    }
    return Array.from(set);
  });

  const availableDeadlineMonths = computed(() => {
    const set = new Set();
    for (const t of tasks.value) {
      if (t.deadline && /^\d{4}-\d{2}/.test(t.deadline)) {
        set.add(t.deadline.slice(0, 7));
      }
    }
    return Array.from(set).sort().reverse();
  });

  function normalizePics(picsInput) {
    if (Array.isArray(picsInput)) {
      return picsInput.map((s) => String(s).trim()).filter(Boolean);
    }
    return String(picsInput || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function normalizeLinks(linksInput) {
    const arr = Array.isArray(linksInput)
      ? linksInput
      : String(linksInput || '').split(/\r?\n/);
    const valid = [];
    for (const item of arr) {
      const safe = sanitizeHttpUrl(item);
      if (safe) valid.push(safe);
    }
    return valid;
  }

  function setPov(mode, picName = '') {
    if (mode === 'pic') {
      povMode.value = 'pic';
      if (picName) {
        povPic.value = picName;
      } else if (!povPic.value && distinctPics.value.length > 0) {
        povPic.value = distinctPics.value[0];
      }
      pushToast(`Beralih ke POV: PIC ${povPic.value}`, 'info');
      return;
    }
    povMode.value = mode === 'manajer' ? 'manajer' : 'apk';
    pushToast(
      `Beralih ke POV: ${povMode.value === 'manajer' ? 'Manajer (Monitoring)' : 'APK / Asisten (Koordinator)'}`,
      'info'
    );
  }

  function assertCanModifyTask(task) {
    if (povInfo.value.isReadOnly) {
      throw new Error('Mode Manajer bersifat monitoring (read-only). Ganti ke POV APK atau PIC untuk mengubah data.');
    }
    if (povInfo.value.mode === 'pic') {
      if (!(task.pics || []).includes(povInfo.value.pic)) {
        throw new Error(`POV PIC ${povInfo.value.pic} tidak diizinkan mengubah tugas milik PIC lain.`);
      }
    }
  }

  function createTask(payload) {
    if (!povInfo.value.canCreateTask) {
      throw new Error('Hanya POV APK / Asisten yang dapat menambah tugas baru.');
    }
    const name = String(payload.name || '').trim();
    const pics = normalizePics(payload.pics);
    const deadline = String(payload.deadline || '').trim();
    if (!name || pics.length === 0 || !deadline) {
      throw new Error('Nama tugas, PIC, dan deadline wajib diisi.');
    }

    const id = generateNextTaskId(tasks.value);
    const status = TASK_STATUSES.includes(payload.status) ? payload.status : 'Belum Mulai';
    const source = TASK_SOURCES.includes(payload.source) ? payload.source : 'Lainnya';
    const priority = TASK_PRIORITIES.includes(payload.priority) ? payload.priority : 'Med';
    const category = String(payload.category || 'Administrasi SDM').trim() || 'Administrasi SDM';
    const completedDate =
      status === 'Selesai'
        ? String(payload.completedDate || referenceTodayStr.value).trim()
        : '';
    const now = getJakartaTimestamp();

    const newTask = {
      id,
      name,
      pics,
      source,
      category,
      priority,
      enteredDate: String(payload.enteredDate || referenceTodayStr.value).trim(),
      deadline,
      status,
      completedDate,
      links: normalizeLinks(payload.links),
      attachmentIds: [],
      notes: String(payload.notes || '').trim(),
      apkQualityNote: String(payload.apkQualityNote || '').trim(),
      history: [
        {
          at: now,
          field: 'Dibuat',
          oldValue: '',
          newValue: `${status} (Deadline: ${deadline})`,
        },
      ],
      updatedAt: now,
    };

    tasks.value.unshift(newTask);
    return newTask;
  }

  function updateTask(id, payload) {
    const idx = tasks.value.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error(`Tugas ${id} tidak ditemukan.`);

    const existing = tasks.value[idx];
    assertCanModifyTask(existing);

    const isPicMode = povInfo.value.mode === 'pic';
    const name = isPicMode ? existing.name : String(payload.name ?? existing.name).trim();
    const pics = isPicMode
      ? existing.pics
      : payload.pics !== undefined
      ? normalizePics(payload.pics)
      : existing.pics;
    const deadline = isPicMode ? existing.deadline : String(payload.deadline ?? existing.deadline).trim();

    if (!name || pics.length === 0 || !deadline) {
      throw new Error('Nama tugas, PIC, dan deadline wajib diisi.');
    }

    const status = TASK_STATUSES.includes(payload.status)
      ? payload.status
      : existing.status;
    const source = isPicMode
      ? existing.source
      : TASK_SOURCES.includes(payload.source)
      ? payload.source
      : existing.source;
    const priority = isPicMode
      ? existing.priority
      : TASK_PRIORITIES.includes(payload.priority)
      ? payload.priority
      : existing.priority;
    const category = isPicMode
      ? existing.category
      : String(payload.category ?? existing.category).trim() || 'Administrasi SDM';

    let completedDate = existing.completedDate;
    if (!isPicMode && payload.completedDate !== undefined) {
      completedDate = String(payload.completedDate || '').trim();
    }

    if (status === 'Selesai' && !completedDate) {
      completedDate = referenceTodayStr.value;
    } else if (status !== 'Selesai' && payload.status !== undefined) {
      completedDate = '';
    }

    const now = getJakartaTimestamp();
    const history = [...(existing.history || [])];

    const trackField = (label, oldVal, newVal) => {
      if (String(oldVal) !== String(newVal)) {
        history.unshift({
          at: now,
          field: label,
          oldValue: String(oldVal || '—'),
          newValue: String(newVal || '—'),
        });
      }
    };

    trackField('Status', existing.status, status);
    trackField('Deadline', existing.deadline, deadline);
    trackField('Tanggal Selesai', existing.completedDate, completedDate);
    trackField('PIC', (existing.pics || []).join(', '), pics.join(', '));

    tasks.value[idx] = {
      ...existing,
      name,
      pics,
      source,
      category,
      priority,
      deadline,
      status,
      completedDate,
      links: payload.links !== undefined ? normalizeLinks(payload.links) : existing.links,
      attachmentIds: existing.attachmentIds || [],
      notes:
        payload.notes !== undefined ? String(payload.notes || '').trim() : existing.notes,
      apkQualityNote:
        !isPicMode && payload.apkQualityNote !== undefined
          ? String(payload.apkQualityNote || '').trim()
          : existing.apkQualityNote || '',
      history: history.slice(0, 50),
      updatedAt: now,
    };

    return tasks.value[idx];
  }

  function inlineUpdateStatus(id, newStatus) {
    const task = tasks.value.find((t) => t.id === id);
    if (!task) return;
    try {
      updateTask(id, {
        status: newStatus,
        completedDate: newStatus === 'Selesai' ? task.completedDate || referenceTodayStr.value : '',
      });
      pushToast(`Status ${id} diperbarui menjadi "${newStatus}".`);
    } catch (err) {
      pushToast(err.message, 'error');
    }
  }

  function inlineUpdatePriority(id, newPriority) {
    const task = tasks.value.find((t) => t.id === id);
    if (!task) return;
    if (!povInfo.value.canEditFullTask) {
      pushToast('Prioritas tugas hanya dapat diubah oleh POV APK / Asisten.', 'error');
      return;
    }
    updateTask(id, { priority: newPriority });
    pushToast(`Prioritas ${id} diubah ke ${newPriority}.`);
  }

  function toggleCompleteCheckbox(id) {
    const task = tasks.value.find((t) => t.id === id);
    if (!task) return;
    const nextStatus = task.status === 'Selesai' ? 'Dalam Proses' : 'Selesai';
    inlineUpdateStatus(id, nextStatus);
  }

  async function deleteTask(id) {
    if (!povInfo.value.canDeleteTask) {
      pushToast('Hanya POV APK / Asisten yang dapat menghapus tugas.', 'error');
      return false;
    }
    const idx = tasks.value.findIndex((t) => t.id === id);
    if (idx === -1) return false;
    const task = tasks.value[idx];
    for (const attId of task.attachmentIds || []) {
      await deleteAttachmentRecord(attId);
      delete attachmentsById[attId];
    }
    tasks.value.splice(idx, 1);
    pushToast(`Tugas ${id} berhasil dihapus.`, 'info');
    return true;
  }

  async function uploadTaskFile(taskId, file) {
    const task = tasks.value.find((t) => t.id === taskId);
    if (!task) throw new Error(`Tugas ${taskId} tidak ditemukan.`);
    assertCanModifyTask(task);

    const validation = validateUploadFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const attId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const record = {
      id: attId,
      taskId,
      name: validation.safeName,
      mime: file.type || 'application/octet-stream',
      size: file.size,
      uploadedAt: getJakartaTimestamp(),
      blob: file,
    };

    await saveAttachmentRecord(record);
    attachmentsById[attId] = {
      id: record.id,
      taskId: record.taskId,
      name: record.name,
      mime: record.mime,
      size: record.size,
      uploadedAt: record.uploadedAt,
    };

    task.attachmentIds = [...(task.attachmentIds || []), attId];
    task.updatedAt = getJakartaTimestamp();
    return attachmentsById[attId];
  }

  async function downloadAttachment(attachmentId) {
    const record = await getAttachmentRecord(attachmentId);
    if (!record || !record.blob) {
      throw new Error('Lampiran tidak ditemukan di penyimpanan lokal browser.');
    }
    const url = URL.createObjectURL(record.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = record.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function removeAttachment(taskId, attachmentId) {
    const task = tasks.value.find((t) => t.id === taskId);
    if (task) {
      assertCanModifyTask(task);
      task.attachmentIds = (task.attachmentIds || []).filter((id) => id !== attachmentId);
      task.updatedAt = getJakartaTimestamp();
    }
    await deleteAttachmentRecord(attachmentId);
    delete attachmentsById[attachmentId];
  }

  function applyImportedTasks(importedTasks, mode = 'replace') {
    if (mode === 'replace') {
      tasks.value = importedTasks;
    } else {
      const byId = new Map(tasks.value.map((t) => [t.id, t]));
      for (const item of importedTasks) {
        const prev = byId.get(item.id);
        byId.set(item.id, prev ? { ...item, attachmentIds: prev.attachmentIds || [] } : item);
      }
      tasks.value = Array.from(byId.values());
    }
    pushToast(`${importedTasks.length} tugas berhasil diimpor (${mode === 'replace' ? 'ganti semua' : 'gabung'}).`);
  }

  function exportJsonBackup() {
    const payload = {
      app: 'PAMELA TASK CONTROL',
      exportedAt: getJakartaTimestamp(),
      referenceTodayStr: referenceTodayStr.value,
      tasks: tasks.value,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pamela_task_control_backup_${referenceTodayStr.value}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importJsonBackup(file) {
    if (!file) throw new Error('Pilih file JSON backup terlebih dahulu.');
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.tasks)) {
      throw new Error('Format file backup JSON tidak valid.');
    }
    tasks.value = parsed.tasks;
    if (parsed.referenceTodayStr) {
      referenceTodayStr.value = parsed.referenceTodayStr;
    }
    pushToast(`Backup JSON berhasil dipulihkan (${parsed.tasks.length} tugas).`);
  }

  async function resetToSeed() {
    clearPersistedState();
    await clearAllAttachmentRecords();
    for (const key of Object.keys(attachmentsById)) {
      delete attachmentsById[key];
    }
    tasks.value = cloneSeedTasks();
    referenceTodayStr.value = getJakartaDateStr();
    pushToast('Data berhasil dikembalikan ke 47 tugas awal Excel.', 'info');
  }

  return {
    tasks,
    scopedTasks,
    povMode,
    povPic,
    povInfo,
    referenceTodayStr,
    rankingMonth,
    attachmentsById,
    toasts,
    metrics,
    ranking,
    distinctPics,
    distinctCategories,
    availableDeadlineMonths,
    setPov,
    createTask,
    updateTask,
    inlineUpdateStatus,
    inlineUpdatePriority,
    toggleCompleteCheckbox,
    deleteTask,
    uploadTaskFile,
    downloadAttachment,
    removeAttachment,
    applyImportedTasks,
    exportJsonBackup,
    importJsonBackup,
    resetToSeed,
    pushToast,
    dismissToast,
  };
}
