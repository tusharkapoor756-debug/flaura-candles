import fs from 'fs';
import path from 'path';
import { supabaseAdmin } from './supabase';

const PRIVATE_FILE_PATH = path.join(process.cwd(), '.flaura_private.json');

export interface AdminAuthRecord {
  salt: string;
  hash: string;
  tokenVersion?: number;
  tokensInvalidBefore?: number;
  updatedAt?: string;
}

export interface IntegrationSecrets {
  razorpayKeySecret?: string;
  razorpayWebhookSecret?: string;
  shiprocketPassword?: string;
  shiprocketEmail?: string;
  shiprocketPickupLocation?: string;
  shiprocketAutoPush?: boolean;
  updatedAt?: string;
}

export type PrivateRecordResult<T> =
  | { status: 'found'; value: T }
  | { status: 'not_found' }
  | { status: 'error'; error: string };

interface LocalPrivateStore {
  admin_auth?: AdminAuthRecord;
  integrations?: IntegrationSecrets;
}

function readLocalStore(): LocalPrivateStore {
  if (process.env.VERCEL) return {};
  try {
    if (fs.existsSync(PRIVATE_FILE_PATH)) {
      return JSON.parse(fs.readFileSync(PRIVATE_FILE_PATH, 'utf8'));
    }
  } catch (err) {
    console.error('Could not read local private store:', err);
  }
  return {};
}

function writeLocalStore(store: LocalPrivateStore): { ok: boolean; error?: string } {
  if (process.env.VERCEL) {
    return { ok: false, error: 'Local filesystem is read-only on Vercel.' };
  }
  try {
    fs.writeFileSync(PRIVATE_FILE_PATH, JSON.stringify(store, null, 2), 'utf8');
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to write local private store';
    console.error('Could not write local private store:', msg);
    return { ok: false, error: msg };
  }
}

export async function getPrivateRecordStatus<T>(
  id: 'admin_auth' | 'integrations'
): Promise<PrivateRecordResult<T>> {
  try {
    const { data, error } = await supabaseAdmin
      .from('private_config')
      .select('value')
      .eq('id', id)
      .single();

    if (!error && data && data.value) {
      return { status: 'found', value: data.value as T };
    }

    if (error) {
      if (error.code === 'PGRST116') {
        if (!process.env.VERCEL) {
          const local = readLocalStore();
          if (local[id]) {
            return { status: 'found', value: local[id] as T };
          }
        }
        return { status: 'not_found' };
      }

      console.warn(`Supabase private_config read (${id}) error:`, error.message);
      return { status: 'error', error: error.message };
    }

    if (!process.env.VERCEL) {
      const local = readLocalStore();
      if (local[id]) {
        return { status: 'found', value: local[id] as T };
      }
    }
    return { status: 'not_found' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Supabase read exception';
    console.warn(`Supabase private_config read (${id}) exception:`, msg);
    return { status: 'error', error: msg };
  }
}

export async function getPrivateRecord<T>(id: 'admin_auth' | 'integrations'): Promise<T | null> {
  const res = await getPrivateRecordStatus<T>(id);
  return res.status === 'found' ? res.value : null;
}

export async function setPrivateRecord<T>(
  id: 'admin_auth' | 'integrations',
  value: T
): Promise<{ ok: boolean; error?: string }> {
  let dbErrorMsg: string | undefined;

  try {
    const { error } = await supabaseAdmin
      .from('private_config')
      .upsert(
        {
          id,
          value,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'id' }
      );

    if (!error) {
      // Also mirror to local store in non-Vercel dev environments
      if (!process.env.VERCEL) {
        const local = readLocalStore();
        (local as Record<string, unknown>)[id] = value;
        writeLocalStore(local);
      }
      return { ok: true };
    }

    dbErrorMsg = error.message;
    console.error(`Supabase private_config write (${id}) error:`, dbErrorMsg);
  } catch (err) {
    dbErrorMsg = err instanceof Error ? err.message : 'Supabase write exception';
    console.error(`Supabase private_config write (${id}) exception:`, dbErrorMsg);
  }

  if (process.env.VERCEL) {
    return { ok: false, error: dbErrorMsg || 'Failed to persist private config to Supabase.' };
  }

  const local = readLocalStore();
  (local as Record<string, unknown>)[id] = value;
  const localRes = writeLocalStore(local);
  if (!localRes.ok) {
    return { ok: false, error: dbErrorMsg || localRes.error || 'Failed to persist private config.' };
  }

  return { ok: true };
}
