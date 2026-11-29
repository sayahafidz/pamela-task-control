import { describe, expect, it } from 'vitest';
import {
  escapeFormulaCell,
  sanitizeFilename,
  sanitizeHttpUrl,
  validateUploadFile,
} from '../src/utils/security.js';

describe('security helpers', () => {
  it('allows only http/https URLs and rejects javascript:/data: payloads', () => {
    expect(sanitizeHttpUrl('https://drive.google.com/file/d/abc/view')).toBe(
      'https://drive.google.com/file/d/abc/view'
    );
    expect(sanitizeHttpUrl('http://localhost:8080/doc')).toBe('http://localhost:8080/doc');
    expect(sanitizeHttpUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeHttpUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeHttpUrl('not a url')).toBeNull();
  });

  it('neutralizes spreadsheet formula injection prefixes', () => {
    expect(escapeFormulaCell('=CMD("calc")')).toBe('\'=CMD("calc")');
    expect(escapeFormulaCell('+1+1')).toBe("'+1+1");
    expect(escapeFormulaCell('-2+3')).toBe("'-2+3");
    expect(escapeFormulaCell('@SUM(A1:A2)')).toBe("'@SUM(A1:A2)");
    expect(escapeFormulaCell('Normal task')).toBe('Normal task');
  });

  it('sanitizes traversal filenames and enforces upload allow-list & size bounds', () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('passwd');
    expect(sanitizeFilename('..\\..\\secret\\doc.pdf')).toBe('doc.pdf');

    expect(
      validateUploadFile({ name: 'bukti.pdf', size: 1024, type: 'application/pdf' }).valid
    ).toBe(true);
    expect(
      validateUploadFile({ name: 'payload.exe', size: 1024, type: 'application/x-msdownload' }).valid
    ).toBe(false);
    expect(
      validateUploadFile({ name: 'huge.pdf', size: 15 * 1024 * 1024, type: 'application/pdf' }).valid
    ).toBe(false);
  });
});
