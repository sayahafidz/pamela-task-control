import { describe, expect, it } from 'vitest';
import { PILOT_ACCOUNTS, authenticateAccount } from '../src/utils/accounts.js';

describe('accounts authentication', () => {
  it('validates all pilot accounts with correct PINs and rejects invalid credentials', () => {
    expect(PILOT_ACCOUNTS.some((a) => a.username === 'nabila')).toBe(false);

    const apk = authenticateAccount('apk', '1000');
    expect(apk.ok).toBe(true);
    expect(apk.user.mode).toBe('apk');

    const zul = authenticateAccount('ZUL', '3001');
    expect(zul.ok).toBe(true);
    expect(zul.user.label).toBe('Krani I · Zul');

    const jengger = authenticateAccount('jengger', '4002');
    expect(jengger.ok).toBe(true);
    expect(jengger.user.label).toBe('Pengamanan · Jengger');

    const wrongPin = authenticateAccount('apk', '9999');
    expect(wrongPin.ok).toBe(false);

    const unknown = authenticateAccount('nobody', '1000');
    expect(unknown.ok).toBe(false);
  });
});
