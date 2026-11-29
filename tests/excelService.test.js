import { describe, expect, it } from 'vitest';
import { parseExcelDateCell } from '../src/services/excelService.js';

describe('excelService helpers', () => {
  it('parses UTC Excel Date cells without off-by-one timezone shifts', () => {
    const utcDate = new Date(Date.UTC(2026, 10, 26, 0, 0, 0)); // 2026-11-26
    expect(parseExcelDateCell(utcDate)).toBe('2026-11-26');
    expect(parseExcelDateCell('2026-11-30')).toBe('2026-11-30');
    expect(parseExcelDateCell('29/11/2026')).toBe('2026-11-29');
    expect(parseExcelDateCell(null)).toBe('');
  });
});
