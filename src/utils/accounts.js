import { getPersonRoleMeta } from './kpiEngine.js';

/**
 * Lightweight deterministic hash for client-side pilot PIN verification.
 * TODO(security): Static GitHub Pages has no backend server; client-side auth is a
 * UX/pilot access gate only. Replace with server-side OAuth/session auth + Argon2/bcrypt
 * before using with confidential data across shared devices.
 */
export function hashPinClient(pin, salt = 'pamela-2026') {
  const input = `${salt}:${String(pin || '')}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i << 3);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export const PILOT_ACCOUNTS = [
  {
    username: 'apk',
    displayName: 'APK / Asisten',
    roleTitle: 'APK / Asisten',
    mode: 'apk',
    pic: '',
    defaultPin: '1000',
    pinHash: hashPinClient('1000'),
  },
  {
    username: 'manajer',
    displayName: 'Manajer Kebun',
    roleTitle: 'Manajer',
    mode: 'manajer',
    pic: '',
    defaultPin: '2000',
    pinHash: hashPinClient('2000'),
  },
  {
    username: 'zul',
    displayName: 'Zul',
    roleTitle: 'Krani I',
    mode: 'krani',
    pic: 'Zul',
    defaultPin: '3001',
    pinHash: hashPinClient('3001'),
  },
  {
    username: 'arif',
    displayName: 'Arif',
    roleTitle: 'Krani',
    mode: 'krani',
    pic: 'Arif',
    defaultPin: '3002',
    pinHash: hashPinClient('3002'),
  },
  {
    username: 'lesmajar',
    displayName: 'Lesmajar',
    roleTitle: 'Krani',
    mode: 'krani',
    pic: 'Lesmajar',
    defaultPin: '3003',
    pinHash: hashPinClient('3003'),
  },
  {
    username: 'suhendra',
    displayName: 'Suhendra',
    roleTitle: 'Krani',
    mode: 'krani',
    pic: 'Suhendra',
    defaultPin: '3004',
    pinHash: hashPinClient('3004'),
  },
  {
    username: 'sutrisman',
    displayName: 'Sutrisman',
    roleTitle: 'Krani',
    mode: 'krani',
    pic: 'Sutrisman',
    defaultPin: '3005',
    pinHash: hashPinClient('3005'),
  },
  {
    username: 'yogi',
    displayName: 'Yogi',
    roleTitle: 'Krani',
    mode: 'krani',
    pic: 'Yogi',
    defaultPin: '3006',
    pinHash: hashPinClient('3006'),
  },
  {
    username: 'zai',
    displayName: 'Zai',
    roleTitle: 'Krani',
    mode: 'krani',
    pic: 'Zai',
    defaultPin: '3007',
    pinHash: hashPinClient('3007'),
  },
  {
    username: 'danton',
    displayName: 'Danton',
    roleTitle: 'Pengamanan',
    mode: 'krani',
    pic: 'Danton',
    defaultPin: '4001',
    pinHash: hashPinClient('4001'),
  },
  {
    username: 'jengger',
    displayName: 'Jengger',
    roleTitle: 'Pengamanan',
    mode: 'krani',
    pic: 'Jengger',
    defaultPin: '4002',
    pinHash: hashPinClient('4002'),
  },
];

export function authenticateAccount(usernameInput, pinInput, customPinMap = {}) {
  const uname = String(usernameInput || '').trim().toLowerCase();
  const pin = String(pinInput || '').trim();
  if (!uname || !pin) {
    return { ok: false, error: 'Username dan PIN wajib diisi.' };
  }

  const account = PILOT_ACCOUNTS.find((a) => a.username === uname);
  if (!account) {
    return { ok: false, error: 'Username tidak ditemukan.' };
  }

  const expectedHash = customPinMap[uname] || account.pinHash;
  if (hashPinClient(pin) !== expectedHash) {
    return { ok: false, error: 'PIN tidak sesuai.' };
  }

  const roleMeta = account.pic ? getPersonRoleMeta(account.pic) : null;
  return {
    ok: true,
    user: {
      username: account.username,
      displayName: account.displayName,
      roleTitle: account.roleTitle,
      mode: account.mode,
      pic: account.pic,
      label: roleMeta ? roleMeta.displayLabel : account.displayName,
    },
  };
}
