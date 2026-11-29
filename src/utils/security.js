const ALLOWED_EXTENSIONS = new Set([
  'pdf',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'doc',
  'docx',
  'xls',
  'xlsx',
  'ppt',
  'pptx',
  'txt',
  'csv',
]);

const ALLOWED_MIME_PREFIXES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.',
  'application/vnd.ms-excel',
  'application/vnd.ms-powerpoint',
  'text/plain',
  'text/csv',
];

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB per file

/**
 * Validate and normalize external links to http/https only (prevents javascript:/data: XSS).
 */
export function sanitizeHttpUrl(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) before export.
 */
export function escapeFormulaCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

/**
 * Strip path traversal segments and unsafe characters from filenames.
 */
export function sanitizeFilename(filename) {
  const base = String(filename || 'lampiran')
    .replaceAll('\\', '/')
    .split('/')
    .pop();
  const cleaned = base.replace(/[^a-zA-Z0-9._\-\s()]/g, '_').trim();
  return cleaned || 'lampiran';
}

/**
 * Validate uploaded attachment against size and extension/MIME allow-lists.
 */
export function validateUploadFile(file) {
  if (!file) {
    return { valid: false, error: 'File tidak ditemukan.' };
  }
  if (file.size <= 0) {
    return { valid: false, error: 'File kosong tidak dapat diunggah.' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: 'Ukuran file melebihi batas maksimal 10 MB.' };
  }
  const safeName = sanitizeFilename(file.name);
  const ext = safeName.includes('.') ? safeName.split('.').pop().toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error: `Tipe file .${ext || 'unknown'} tidak diizinkan. Gunakan PDF, gambar, dokumen Office, TXT, atau CSV.`,
    };
  }
  if (file.type) {
    const mimeAllowed = ALLOWED_MIME_PREFIXES.some((prefix) => file.type.startsWith(prefix));
    if (!mimeAllowed && file.type !== 'application/octet-stream') {
      return { valid: false, error: `MIME type ${file.type} tidak diizinkan.` };
    }
  }
  return { valid: true, safeName, ext };
}
