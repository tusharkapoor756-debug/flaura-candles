import fs from 'fs';
import path from 'path';
import { supabaseAdmin } from './supabase';

const PRIVATE_FILE_PATH = path.join(process.cwd(), '.flaura_private.json');

export interface AdminAuthRecord {
  salt: string;
  hash: string;
  updatedAt?: string;
}

export interface IntegrationSecrets {
  razorpayKeySecret?: string;
  shiprocketPassword?: string;
  updatedAt?: string;
}

interface LocalPrivateStore {
  admin_auth?: AdminAuthRecord;
  integrations?: IntegrationSecrets;
}

function readLocalStore(): LocalPrivateStore {
  try {
    if (fs.existsSync(PRIVATE_FILE_PATH)) {
      return JSON.parse(fs.readFileSync(PRIVATE_FILE_PATH, 'utf8'));
    }
  } catch (err) {
    console.warn('Could not read local private store:', err);
  }
  return {};
}

function writeLocalStore(store: LocalPrivateStore): void {
  try {
    fs.writeFileSync(PRIVATE_FILE_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch (err) {
    console.warn('Could not write local private store (read-only fs?):', err);
  }
}

export async function getPrivateRecord<T>(id: 'admin_auth' | 'integrations'): Promise<T | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from('private_config')
      .select('value')
      .eq('id', id)
      .single();

    if (!error && data && data.value) {
      return data.value as T;
    }
  } catch (err) {
    console.warn(`Supabase private_config read (${id}) fallback:`, err);
  }

  const local = readLocalStore();
  return (local[id] as T) || null;
}

export async function setPrivateRecord<T>(id: 'admin_auth' | 'integrations', value: T): Promise<{ ok: boolean; error?: string }> {
  const local = readLocalStore();
  (local as Record<string, unknown>)[id] = value;
  writeLocalStore(local);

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

    if (error) {
      console.warn(`Supabase private_config write (${id}) error:`, error.message);
      if (process.env.VERCEL) {
        return { ok: false, error: error.message };
      }
    }
  } catch (err) {
    console.warn(`Supabase private_config write (${id}) exception:`, err);
  }

  return { ok: true };
}
