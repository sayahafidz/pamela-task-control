<script setup>
import { computed, ref } from 'vue';
import LoginView from './components/LoginView.vue';
import TopHeader from './components/TopHeader.vue';
import DashboardOverview from './components/DashboardOverview.vue';
import TaskRegisterTable from './components/TaskRegisterTable.vue';
import TaskFormModal from './components/TaskFormModal.vue';
import TaskDetailModal from './components/TaskDetailModal.vue';
import DeadlineMonitorView from './components/DeadlineMonitorView.vue';
import PicRankingView from './components/PicRankingView.vue';
import GuideAndToolsView from './components/GuideAndToolsView.vue';
import ConfirmModal from './components/ConfirmModal.vue';
import ToastContainer from './components/ToastContainer.vue';
import { useTaskStore } from './composables/useTaskStore.js';
import { exportTasksToExcel, importTasksFromExcel } from './services/excelService.js';

const {
  tasks,
  scopedTasks,
  currentUser,
  accountsRoster,
  povMode,
  povInfo,
  liveTodayStr,
  referenceTodayStr,
  isViewingCustomDate,
  rankingMonth,
  attachmentsById,
  toasts,
  cloudSyncState,
  metrics,
  ranking,
  distinctPics,
  staffAccountPics,
  availableDeadlineMonths,
  login,
  logout,
  setPov,
  setReferenceDate,
  resetReferenceDateToToday,
  syncFromCloud,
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
} = useTaskStore();

const activeTab = ref('dashboard');
const quickFilter = ref('all');

const formModalOpen = ref(false);
const editingTaskId = ref(null);
const detailTaskId = ref(null);

const editingTask = computed(() =>
  editingTaskId.value ? tasks.value.find((t) => t.id === editingTaskId.value) || null : null
);
const detailTask = computed(() =>
  detailTaskId.value ? tasks.value.find((t) => t.id === detailTaskId.value) || null : null
);
const confirmState = ref({
  open: false,
  title: '',
  message: '',
  confirmText: 'Ya',
  danger: false,
  onConfirm: null,
});

function handleLoginSubmit({ username, pin, onError }) {
  const res = login(username, pin);
  if (!res.ok) {
    onError(res.error);
  } else {
    activeTab.value = 'dashboard';
    quickFilter.value = 'all';
  }
}

function handleQuickFilterFromDashboard(filterId) {
  quickFilter.value = filterId;
}

function openCreateModal() {
  editingTaskId.value = null;
  formModalOpen.value = true;
}

function openEditModal(task) {
  editingTaskId.value = task?.id || null;
  formModalOpen.value = true;
}

async function handleSaveForm({ id, payload, files }) {
  try {
    const saved = id ? await updateTask(id, payload) : await createTask(payload);
    for (const file of files || []) {
      await uploadTaskFile(saved.id, file);
    }
    formModalOpen.value = false;
    pushToast(id ? `Perubahan ${saved.id} berhasil disimpan.` : `Tugas baru ${saved.id} ditambahkan.`);
  } catch (err) {
    pushToast(err.message || 'Gagal menyimpan tugas.', 'error');
  }
}

async function handleRowUpload(taskId, file) {
  try {
    const meta = await uploadTaskFile(taskId, file);
    pushToast(`Lampiran "${meta.name}" diunggah ke ${taskId}.`);
  } catch (err) {
    pushToast(err.message || 'Gagal mengunggah lampiran.', 'error');
  }
}

async function handleDownloadAttachment(attachmentId) {
  try {
    await downloadAttachment(attachmentId);
  } catch (err) {
    pushToast(err.message || 'Gagal mengunduh lampiran.', 'error');
  }
}

async function handleRemoveAttachment(taskId, attachmentId) {
  try {
    await removeAttachment(taskId, attachmentId);
    pushToast('Lampiran berhasil dihapus.', 'info');
  } catch (err) {
    pushToast(err.message || 'Gagal menghapus lampiran.', 'error');
  }
}

function requestDeleteTask(task) {
  confirmState.value = {
    open: true,
    title: `Hapus Tugas ${task.id}?`,
    message: `Tugas "${task.name}" beserta lampirannya akan dihapus permanen.`,
    confirmText: 'Hapus Tugas',
    danger: true,
    onConfirm: async () => {
      confirmState.value.open = false;
      await deleteTask(task.id);
    },
  };
}

function requestResetSeed() {
  confirmState.value = {
    open: true,
    title: 'Reset ke Data Awal Excel?',
    message: 'Seluruh data tugas saat ini akan diganti dengan 47 tugas awal SDM-001 s.d. SDM-047.',
    confirmText: 'Ya, Reset Data',
    danger: true,
    onConfirm: async () => {
      confirmState.value.open = false;
      await resetToSeed();
    },
  };
}

async function handleExportExcel() {
  try {
    await exportTasksToExcel(tasks.value, metrics.value, ranking.value, referenceTodayStr.value);
    pushToast('Workbook Excel (.xlsx) berhasil diunduh.');
  } catch (err) {
    pushToast(err.message || 'Gagal mengekspor Excel.', 'error');
  }
}

async function handleImportExcel(file, mode) {
  try {
    const result = await importTasksFromExcel(file);
    await applyImportedTasks(result.tasks, mode);
    if (result.warnings.length > 0) {
      pushToast(result.warnings[0], 'info');
    }
  } catch (err) {
    pushToast(err.message || 'Gagal mengimpor file Excel.', 'error');
  }
}

async function handleImportJson(file) {
  try {
    await importJsonBackup(file);
  } catch (err) {
    pushToast(err.message || 'Gagal memulihkan backup JSON.', 'error');
  }
}
</script>

<template>
  <Transition name="tab-fade" mode="out-in">
    <LoginView
      v-if="!currentUser"
      key="login-screen"
      :accounts-roster="accountsRoster"
      @login="handleLoginSubmit"
    />

    <div v-else key="app-shell" class="min-h-screen bg-[#f3f6f4] text-[#172b24]">
      <TopHeader
        v-model:active-tab="activeTab"
        :reference-today-str="referenceTodayStr"
        :live-today-str="liveTodayStr"
        :is-viewing-custom-date="isViewingCustomDate"
        :overdue-count="metrics.overdueCount"
        :h1-count="metrics.h1Count"
        :current-user="currentUser"
        :pov-mode="povMode"
        :pov-pic="povInfo.pic"
        :pov-info="povInfo"
        :staff-account-pics="staffAccountPics"
        :cloud-sync-state="cloudSyncState"
        @update:reference-today-str="setReferenceDate"
        @reset-reference-date="resetReferenceDateToToday"
        @change-pov="setPov"
        @open-create="openCreateModal"
        @export-excel="handleExportExcel"
        @sync-cloud="() => syncFromCloud({ silent: false })"
        @logout="logout"
      />

      <main class="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">
        <Transition name="tab-fade" mode="out-in">
          <div :key="`${activeTab}-${povInfo.label}`" class="space-y-5">
            <template v-if="activeTab === 'dashboard'">
              <DashboardOverview
                :metrics="metrics"
                :reference-today-str="referenceTodayStr"
                :is-viewing-custom-date="isViewingCustomDate"
                :pov-info="povInfo"
                @quick-filter="handleQuickFilterFromDashboard"
              />

              <TaskRegisterTable
                v-model:quick-filter="quickFilter"
                :tasks="scopedTasks"
                :reference-today-str="referenceTodayStr"
                :distinct-pics="distinctPics"
                :attachments-by-id="attachmentsById"
                :pov-info="povInfo"
                @toggle-complete="toggleCompleteCheckbox"
                @inline-status="inlineUpdateStatus"
                @inline-priority="inlineUpdatePriority"
                @edit-task="openEditModal"
                @detail-task="detailTaskId = $event?.id || null"
                @delete-task="requestDeleteTask"
                @upload-file="handleRowUpload"
                @download-attachment="handleDownloadAttachment"
              />
            </template>

            <DeadlineMonitorView
              v-else-if="activeTab === 'monitor'"
              :tasks="scopedTasks"
              :reference-today-str="referenceTodayStr"
              :pov-info="povInfo"
              @mark-complete="(id) => inlineUpdateStatus(id, 'Selesai')"
              @edit-task="openEditModal"
            />

            <PicRankingView
              v-else-if="activeTab === 'ranking'"
              v-model:ranking-month="rankingMonth"
              :ranking="ranking"
              :weekly-trend="metrics.weeklyTrend"
              :available-months="availableDeadlineMonths"
              :pov-info="povInfo"
            />

            <GuideAndToolsView
              v-else-if="activeTab === 'guide'"
              :total-tasks="tasks.length"
              :reference-today-str="referenceTodayStr"
              :pov-info="povInfo"
              :current-user="currentUser"
              :accounts-roster="accountsRoster"
              @export-excel="handleExportExcel"
              @import-excel="handleImportExcel"
              @export-json="exportJsonBackup"
              @import-json="handleImportJson"
              @request-reset="requestResetSeed"
            />
          </div>
        </Transition>
      </main>

      <TaskFormModal
        :open="formModalOpen"
        :editing-task="editingTask"
        :distinct-pics="distinctPics"
        :attachments-by-id="attachmentsById"
        :reference-today-str="referenceTodayStr"
        :pov-info="povInfo"
        @close="formModalOpen = false"
        @save="handleSaveForm"
        @remove-attachment="handleRemoveAttachment"
      />

      <TaskDetailModal
        :task="detailTask"
        :attachments-by-id="attachmentsById"
        :pov-info="povInfo"
        @close="detailTaskId = null"
        @download-attachment="handleDownloadAttachment"
        @edit-task="openEditModal"
      />

      <ConfirmModal
        :open="confirmState.open"
        :title="confirmState.title"
        :message="confirmState.message"
        :confirm-text="confirmState.confirmText"
        :danger="confirmState.danger"
        @cancel="confirmState.open = false"
        @confirm="confirmState.onConfirm && confirmState.onConfirm()"
      />
    </div>
  </Transition>

  <ToastContainer :toasts="toasts" @dismiss="dismissToast" />
</template>
