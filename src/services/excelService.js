import readXlsxFile from 'read-excel-file/browser';
import writeXlsxFile from 'write-excel-file/browser';
import { escapeFormulaCell, sanitizeHttpUrl, MAX_UPLOAD_BYTES } from '../utils/security.js';
import { getJakartaDateStr, getDeadlineState } from '../utils/dateUtils.js';
import { TASK_STATUSES, TASK_SOURCES, TASK_PRIORITIES } from '../utils/kpiEngine.js';

const MAX_IMPORT_ROWS = 2000;

/**
 * Parse a cell value into YYYY-MM-DD in Asia/Jakarta without timezone off-by-one errors.
 */
export function parseExcelDateCell(cell) {
  if (!cell) return '';
  if (cell instanceof Date && !Number.isNaN(cell.getTime())) {
    // read-excel-file constructs UTC Dates for spreadsheet serial dates
    const y = cell.getUTCFullYear();
    const m = String(cell.getUTCMonth() + 1).padStart(2, '0');
    const d = String(cell.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  const str = String(cell).trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(str);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const dmyMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(str);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
  }
  return '';
}

/**
 * Import tasks from an uploaded .xlsx workbook compatible with PAMELA_TASK_CONTROL_KPI_Cards.xlsx.
 */
export async function importTasksFromExcel(file) {
  if (!file) throw new Error('Pilih file Excel (.xlsx) terlebih dahulu.');
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Ukuran file Excel melebihi batas 10 MB.');
  }
  if (!file.name.toLowerCase().endsWith('.xlsx')) {
    throw new Error('Format file harus .xlsx.');
  }

  const sheets = await readXlsxFile(file);
  const matched =
    sheets.find((s) => s.sheet === 'Task Register SDM') || sheets[0];

  if (!matched || !Array.isArray(matched.data)) {
    throw new Error('Workbook tidak memiliki sheet yang dapat dibaca.');
  }

  const targetSheet = matched.sheet;
  const rows = matched.data;
  if (rows.length > MAX_IMPORT_ROWS) {
    throw new Error(`Jumlah baris melebihi batas aman (${MAX_IMPORT_ROWS} baris).`);
  }

  // Locate header row containing "ID Tugas" & "Nama Tugas"
  let headerIdx = -1;
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const normalized = rows[i].map((c) => String(c || '').trim().toLowerCase());
    if (normalized.includes('id tugas') && normalized.includes('nama tugas')) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx === -1) {
    throw new Error('Header kolom "ID Tugas" dan "Nama Tugas" tidak ditemukan.');
  }

  const headers = rows[headerIdx].map((c) => String(c || '').trim().toLowerCase());
  const colIndex = {
    id: headers.indexOf('id tugas'),
    name: headers.indexOf('nama tugas'),
    pic: headers.indexOf('pic'),
    source: headers.indexOf('sumber tugas'),
    category: headers.indexOf('kategori'),
    priority: headers.indexOf('prioritas'),
    deadline: headers.indexOf('deadline'),
    status: headers.indexOf('status'),
    completed: headers.indexOf('tanggal selesai'),
    links: headers.findIndex((h) => h.includes('link')),
    notes: headers.findIndex((h) => h.includes('kendala') || h.includes('keterangan')),
  };

  const warnings = [];
  const tasks = [];
  const todayStr = getJakartaDateStr();

  for (let r = headerIdx + 1; r < rows.length; r++) {
    const row = rows[r];
    const id = String(row[colIndex.id] || '').trim();
    const name = String(row[colIndex.name] || '').trim();
    if (!id || !name) continue; // skip blank placeholder rows like SDM-048

    const picRaw = colIndex.pic >= 0 ? String(row[colIndex.pic] || '').trim() : '';
    const pics = picRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const rawSource = colIndex.source >= 0 ? String(row[colIndex.source] || '').trim() : 'Lainnya';
    const source = TASK_SOURCES.includes(rawSource) ? rawSource : 'Lainnya';

    const rawStatus = colIndex.status >= 0 ? String(row[colIndex.status] || '').trim() : 'Belum Mulai';
    const status = TASK_STATUSES.includes(rawStatus) ? rawStatus : 'Belum Mulai';

    const rawPriority = colIndex.priority >= 0 ? String(row[colIndex.priority] || '').trim() : 'Med';
    const priority = TASK_PRIORITIES.includes(rawPriority) ? rawPriority : 'Med';

    const category =
      colIndex.category >= 0 && row[colIndex.category]
        ? String(row[colIndex.category]).trim()
        : 'Administrasi SDM';

    const deadline = colIndex.deadline >= 0 ? parseExcelDateCell(row[colIndex.deadline]) : '';
    const completedDate =
      colIndex.completed >= 0 ? parseExcelDateCell(row[colIndex.completed]) : '';

    const rawLinks = colIndex.links >= 0 ? String(row[colIndex.links] || '').trim() : '';
    const links = rawLinks
      .split(/\r?\n/)
      .map((u) => sanitizeHttpUrl(u))
      .filter(Boolean);

    if (rawLinks && links.length === 0) {
      warnings.push(`${id}: Link lampiran diabaikan karena bukan URL http/https yang valid.`);
    }

    const notes = colIndex.notes >= 0 ? String(row[colIndex.notes] || '').trim() : '';

    tasks.push({
      id,
      name,
      pics,
      source,
      category,
      priority,
      enteredDate: deadline || todayStr,
      deadline,
      status,
      completedDate,
      links,
      attachmentIds: [],
      notes,
      apkQualityNote: '',
      history: [],
      updatedAt: new Date().toISOString(),
    });
  }

  return { tasks, warnings, sheetName: targetSheet };
}

/**
 * Export Dashboard + Task Register SDM + Ranking PIC into a clean .xlsx workbook.
 */
export async function exportTasksToExcel(tasks, metrics, ranking, referenceTodayStr) {
  const registerHeader = [
    { value: 'ID Tugas', fontWeight: 'bold' },
    { value: 'Nama Tugas', fontWeight: 'bold' },
    { value: 'PIC', fontWeight: 'bold' },
    { value: 'Sumber Tugas', fontWeight: 'bold' },
    { value: 'Kategori', fontWeight: 'bold' },
    { value: 'Prioritas', fontWeight: 'bold' },
    { value: 'Deadline', fontWeight: 'bold' },
    { value: 'Status', fontWeight: 'bold' },
    { value: 'Tanggal Selesai', fontWeight: 'bold' },
    { value: 'Kondisi Deadline', fontWeight: 'bold' },
    { value: 'Link Lampiran', fontWeight: 'bold' },
    { value: 'Kendala/Keterangan', fontWeight: 'bold' },
  ];

  const registerRows = [
    [{ value: 'TASK REGISTER SDM — PAMELA TASK CONTROL', fontWeight: 'bold' }],
    registerHeader,
    ...tasks.map((t) => {
      const state = getDeadlineState(t, referenceTodayStr);
      const stateLabel =
        state === 'overdue'
          ? 'Terlambat'
          : state === 'due-soon'
          ? 'H-1'
          : state === 'due-today'
          ? 'Hari Ini'
          : state === 'completed-ontime'
          ? 'Selesai Tepat Waktu'
          : state === 'completed-late'
          ? 'Selesai Terlambat'
          : t.status;
      return [
        { value: escapeFormulaCell(t.id), type: String },
        { value: escapeFormulaCell(t.name), type: String },
        { value: escapeFormulaCell((t.pics || []).join(', ')), type: String },
        { value: escapeFormulaCell(t.source), type: String },
        { value: escapeFormulaCell(t.category || 'Administrasi SDM'), type: String },
        { value: escapeFormulaCell(t.priority || 'Med'), type: String },
        { value: escapeFormulaCell(t.deadline || ''), type: String },
        { value: escapeFormulaCell(t.status), type: String },
        { value: escapeFormulaCell(t.completedDate || ''), type: String },
        { value: stateLabel, type: String },
        { value: escapeFormulaCell((t.links || []).join('\n')), type: String },
        { value: escapeFormulaCell(t.notes || ''), type: String },
      ];
    }),
  ];

  const dashboardRows = [
    [{ value: 'PAMELA TASK CONTROL — RINGKASAN DASHBOARD KPI', fontWeight: 'bold' }],
    [{ value: 'Tanggal Referensi', fontWeight: 'bold' }, { value: referenceTodayStr, type: String }],
    [],
    [{ value: 'Indikator KPI', fontWeight: 'bold' }, { value: 'Nilai', fontWeight: 'bold' }],
    [{ value: 'Total Tugas', type: String }, { value: metrics.totalTasks, type: Number }],
    [{ value: 'Selesai', type: String }, { value: metrics.completedCount, type: Number }],
    [{ value: 'Belum Mulai', type: String }, { value: metrics.statusCounts['Belum Mulai'], type: Number }],
    [{ value: 'Dalam Proses', type: String }, { value: metrics.statusCounts['Dalam Proses'], type: Number }],
    [{ value: 'Menunggu Pihak Lain', type: String }, { value: metrics.statusCounts['Menunggu Pihak Lain'], type: Number }],
    [{ value: 'Terlambat (Aktif)', type: String }, { value: metrics.overdueCount, type: Number }],
    [{ value: 'H-1 (Besok)', type: String }, { value: metrics.h1Count, type: Number }],
    [{ value: 'Cohort Jatuh Tempo (< Hari Ini)', type: String }, { value: metrics.cohortDueCount, type: Number }],
    [{ value: 'Selesai Tepat Waktu (Cohort)', type: String }, { value: metrics.cohortOnTimeCount, type: Number }],
    [
      { value: 'KPI Selesai Tepat Waktu (%)', type: String },
      {
        value: metrics.onTimeRatePercent === null ? 'N/A' : `${metrics.onTimeRatePercent}%`,
        type: String,
      },
    ],
    [
      { value: 'KPI Penyelesaian Tugas (%)', type: String },
      {
        value: metrics.completionRatePercent === null ? 'N/A' : `${metrics.completionRatePercent}%`,
        type: String,
      },
    ],
  ];

  const rankingRows = [
    [{ value: 'RANKING EVALUASI KETEPATAN WAKTU PIC', fontWeight: 'bold' }],
    [
      { value: 'Peringkat', fontWeight: 'bold' },
      { value: 'Nama PIC', fontWeight: 'bold' },
      { value: 'Total Tugas', fontWeight: 'bold' },
      { value: 'Jatuh Tempo (Cohort)', fontWeight: 'bold' },
      { value: 'Selesai Tepat Waktu', fontWeight: 'bold' },
      { value: 'Selesai Terlambat', fontWeight: 'bold' },
      { value: 'Aktif Overdue', fontWeight: 'bold' },
      { value: 'On-Time Rate (%)', fontWeight: 'bold' },
    ],
    ...ranking.map((r, idx) => [
      { value: idx + 1, type: Number },
      { value: escapeFormulaCell(r.pic), type: String },
      { value: r.total, type: Number },
      { value: r.cohortDue, type: Number },
      { value: r.onTime, type: Number },
      { value: r.completedLate, type: Number },
      { value: r.overdueActive, type: Number },
      { value: r.onTimeRate === null ? 'N/A' : `${r.onTimeRate}%`, type: String },
    ]),
  ];

  await writeXlsxFile([
    { sheet: 'Dashboard', data: dashboardRows },
    { sheet: 'Task Register SDM', data: registerRows },
    { sheet: 'Ranking PIC', data: rankingRows },
  ]).toFile(`PAMELA_TASK_CONTROL_${referenceTodayStr}.xlsx`);
}
