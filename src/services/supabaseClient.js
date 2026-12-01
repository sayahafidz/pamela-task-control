import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://csugaafjhwgnlodnqhym.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_M4iz6I8kIStwq5lacLL23g_YR1tZxLS';

const isTestEnv =
  typeof import.meta !== 'undefined' &&
  Boolean(import.meta.env?.MODE === 'test' || import.meta.env?.VITEST);

export const SUPABASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  DEFAULT_SUPABASE_URL;

export const SUPABASE_ANON_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
  DEFAULT_SUPABASE_ANON_KEY;

export const isSupabaseEnabled = Boolean(
  !isTestEnv && typeof window !== 'undefined' && SUPABASE_URL && SUPABASE_ANON_KEY
);

export const supabase = isSupabaseEnabled
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;
