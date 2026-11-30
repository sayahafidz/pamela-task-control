import { computed, reactive, ref, watch } from 'vue';
import initialTasks from '../data/initialTasks.json';
import {
  getJakartaDateStr,
  getJakartaTimestamp,
} from '../utils/dateUtils.js';
import {
  TASK_PRIORITIES,
  TASK_SOURCES,
  TASK_STATUSES,
  computeDashboardMetrics,
  computePicRanking,
  generateNextTaskId,
  getPersonRoleMeta,
  isStaffAccountPic,
} from '../utils/kpiEngine.js';
import {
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
import {
  PILOT_ACCOUNTS,
  authenticateAccount,
  hashPinClient,
} from '../utils/accounts.js';

function cloneSeedTasks() {
  return JSON.parse(JSON.stringify(initialTasks));
}

function migrateLegacyTasks(list) {
  return list.map((t) => ({
    ...t,
    pics: (t.pics || []).map((p) => (String(p).trim().toLowerCase() === 'nabila' ? 'APK' : p)),
  }));
}

const persisted = typeof window !== 'undefined' ? loadPersistedState() : null;

const tasks = ref(persisted?.tasks?.length ? migrateLegacyTasks(persisted.tasks) : cloneSeedTasks());
const referenceTodayStr = ref(persisted?.referenceTodayStr || getJakartaDateStr());
const currentUser = ref(persisted?.currentUser || null);
const customPinMap = ref(persisted?.customPinMap || {});
const rawMode = persisted?.povMode || 'apk';
const povMode = ref(rawMode === 'pic' ? 'krani' : rawMode); // 'apk' | 'manajer' | 'krani'
const rawPovPic = persisted?.povPic || '';
const povPic = ref(String(rawPovPic).trim().toLowerCase() === 'nabila' ? '' : rawPovPic); // '' = semua tugas krani, atau nama PIC spesifik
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
    [tasks, referenceTodayStr, povMode, povPic, currentUser, customPinMap],
    () => {
      savePersistedState({
        tasks: tasks.value,
        referenceTodayStr: referenceTodayStr.value,
        povMode: povMode.value,
        povPic: povPic.value,
        currentUser: currentUser.value,
        customPinMap: customPinMap.value,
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

  const staffAccountPics = computed(() =>
    distinctPics.value.filter((pic) => isStaffAccountPic(pic))
  );

  const activeMode = computed(() => {
    if (!currentUser.value) return povMode.value;
    if (currentUser.value.mode === 'apk') return povMode.value; // APK can preview other POVs
    return currentUser.value.mode;
  });

  const activePicName = computed(() => {
    if (!currentUser.value) return povPic.value;
    if (currentUser.value.mode === 'apk') return povPic.value;
    return currentUser.value.pic || '';
  });

  const povInfo = computed(() => {
    if (activeMode.value === 'manajer') {
      return {
        mode: 'manajer',
        pic: '',
        label: 'Manajer (View Only)',
        description: 'Hanya melihat dashboard KPI, daftar tugas, deadline monitor, dan ranking PIC (tanpa ubah/hapus data).',
        canCreateTask: false,
        canEditFullTask: false,
        canUpdateProgress: false,
        canUploadDocument: false,
        canDeleteTask: false,
        canManageData: false,
        isReadOnly: true,
      };
    }
    if (activeMode.value === 'krani') {
      const activePic =
        activePicName.value && staffAccountPics.value.includes(activePicName.value)
          ? activePicName.value
          : '';
      const meta = activePic ? getPersonRoleMeta(activePic) : null;
      return {
        mode: 'krani',
        pic: activePic,
        label: meta ? meta.displayLabel : 'Krani (Semua Tugas)',
        description: meta
          ? `Akun ${meta.displayLabel}: dapat menambah tugas, mengatur progres, dan mengunggah dokumen.`
          : 'Akses Krani: dapat menambah tugas baru, mengatur progres pekerjaan, dan mengunggah dokumen.',
        canCreateTask: true,
        canEditFullTask: false,
        canUpdateProgress: true,
        canUploadDocument: true,
        canDeleteTask: false,
        canManageData: false,
        isReadOnly: false,
      };
    }
    return {
      mode: 'apk',
      pic: '',
      label: 'APK / Asisten (All Access)',
      description: 'Akses penuh: menambah, mengedit seluruh detail tugas, menghapus, memonitor KPI, dan mengelola data.',
      canCreateTask: true,
      canEditFullTask: true,
      canUpdateProgress: true,
      canUploadDocument: true,
      canDeleteTask: true,
      canManageData: true,
      isReadOnly: false,
    };
  });

  const scopedTasks = computed(() => {
    if (povInfo.value.mode === 'krani' && povInfo.value.pic) {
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

  function login(username, pin) {
    const result = authenticateAccount(username, pin, customPinMap.value);
    if (!result.ok) {
      return result;
    }
    currentUser.value = result.user;
    povMode.value = result.user.mode;
    povPic.value = result.user.pic || '';
    pushToast(`Selamat datang, ${result.user.label}!`);
    return result;
  }

  function logout() {
    currentUser.value = null;
    povMode.value = 'apk';
    povPic.value = '';
    pushToast('Anda telah keluar dari akun.', 'info');
  }

  function updateAccountPin(username, newPin) {
    if (currentUser.value?.mode !== 'apk') {
      throw new Error('Hanya APK yang dapat mengubah PIN akun.');
    }
    const cleanPin = String(newPin || '').trim();
    if (cleanPin.length < 4) {
      throw new Error('PIN minimal 4 karakter.');
    }
    customPinMap.value = {
      ...customPinMap.value,
      [username]: hashPinClient(cleanPin),
    };
    pushToast(`PIN untuk username "${username}" berhasil diperbarui.`);
  }

  function setPov(mode, picName = '') {
    if (currentUser.value && currentUser.value.mode !== 'apk') {
      pushToast('Ganti akun melalui tombol Keluar untuk berpindah POV.', 'info');
      return;
    }
    if (mode === 'krani' || mode === 'pic') {
      povMode.value = 'krani';
      povPic.value = picName || '';
      const label = povPic.value
        ? getPersonRoleMeta(povPic.value).displayLabel
        : 'Krani (Semua Tugas)';
      pushToast(`Beralih ke POV: ${label}`, 'info');
      return;
    }
    povMode.value = mode === 'manajer' ? 'manajer' : 'apk';
    povPic.value = '';
    pushToast(
      `Beralih ke POV: ${povMode.value === 'manajer' ? 'Manajer (View Only)' : 'APK / Asisten (All Access)'}`,
      'info'
    );
  }

  function assertCanModifyTask(task) {
    if (povInfo.value.isReadOnly) {
      throw new Error('Mode Manajer hanya dapat melihat data (View Only).');
    }
    if (povInfo.value.mode === 'krani' && povInfo.value.pic) {
      if (!(task.pics || []).includes(povInfo.value.pic)) {
        throw new Error(`Akun Krani ${povInfo.value.pic} tidak dapat mengubah tugas milik PIC lain.`);
      }
    }
  }

  function createTask(payload) {
    if (!povInfo.value.canCreateTask) {
      throw new Error('Mode Manajer hanya dapat melihat data dan tidak dapat menambah tugas.');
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
      priority,
      enteredDate: String(payload.enteredDate || referenceTodayStr.value).trim(),
      deadline,
      status,
      completedDate,
      attachmentIds: [],
      notes: String(payload.notes || '').trim(),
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

    const isFullEdit = povInfo.value.canEditFullTask;
    const name = isFullEdit ? String(payload.name ?? existing.name).trim() : existing.name;
    const pics = isFullEdit
      ? payload.pics !== undefined
        ? normalizePics(payload.pics)
        : existing.pics
      : existing.pics;
    const deadline = isFullEdit ? String(payload.deadline ?? existing.deadline).trim() : existing.deadline;

    if (!name || pics.length === 0 || !deadline) {
      throw new Error('Nama tugas, PIC, dan deadline wajib diisi.');
    }

    const status = TASK_STATUSES.includes(payload.status)
      ? payload.status
      : existing.status;
    const source = isFullEdit
      ? TASK_SOURCES.includes(payload.source)
        ? payload.source
        : existing.source
      : existing.source;
    const priority = isFullEdit
      ? TASK_PRIORITIES.includes(payload.priority)
        ? payload.priority
        : existing.priority
      : existing.priority;

    let completedDate = existing.completedDate;
    if (isFullEdit && payload.completedDate !== undefined) {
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
      priority,
      deadline,
      status,
      completedDate,
      attachmentIds: existing.attachmentIds || [],
      notes:
        payload.notes !== undefined ? String(payload.notes || '').trim() : existing.notes,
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
    currentUser,
    accountsRoster: PILOT_ACCOUNTS,
    povMode: activeMode,
    povPic: activePicName,
    povInfo,
    referenceTodayStr,
    rankingMonth,
    attachmentsById,
    toasts,
    metrics,
    ranking,
    distinctPics,
    staffAccountPics,
    availableDeadlineMonths,
    login,
    logout,
    updateAccountPin,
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
