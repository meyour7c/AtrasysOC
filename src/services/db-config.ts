import { db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export type DatabaseProvider = 'firestore' | 'supabase';

export interface DatabaseConfig {
  provider: DatabaseProvider;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

const CONFIG_KEY = 'global_db_config';

export async function getDatabaseConfig(): Promise<DatabaseConfig> {
  // Read local config first
  const localConfigStr = localStorage.getItem('local_db_config');
  let localConfig: DatabaseConfig | null = null;
  if (localConfigStr) {
    try {
      localConfig = JSON.parse(localConfigStr);
    } catch (e) {}
  }

  // If local config exists and is supabase with credentials, return it
  if (localConfig && localConfig.provider === 'supabase' && localConfig.supabaseUrl) {
    return localConfig;
  }

  try {
    const docRef = doc(db, 'app_state', CONFIG_KEY);
    // 3 second timeout for fast initial boot
    const snap = await Promise.race([
      getDoc(docRef),
      new Promise<null>((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 3000))
    ]);
    if (snap && snap.exists()) {
      const config = snap.data() as DatabaseConfig;
      if (config && config.provider) {
        localStorage.setItem('local_db_config', JSON.stringify(config));
        window.dispatchEvent(new CustomEvent('db_provider_changed', { detail: config }));
        return config;
      }
    }
  } catch (e) {
    console.warn("Failed to get DB config from Firestore", e);
  }
  
  if (localConfig) return localConfig;

  // Default to firestore if not set or error
  return {
    provider: 'firestore',
    supabaseUrl: '',
    supabaseAnonKey: ''
  };
}

export async function saveDatabaseConfig(config: DatabaseConfig): Promise<void> {
  // Save to local storage FIRST so it takes effect immediately on this machine
  localStorage.setItem('local_db_config', JSON.stringify(config));

  // Try saving to Firestore global config so other PCs and devices automatically get this configuration
  try {
    const docRef = doc(db, 'app_state', CONFIG_KEY);
    await Promise.race([
      setDoc(docRef, config),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 3000))
    ]);
  } catch (e) {
    console.warn('Failed to save config to Firestore (Quota exceeded or offline), but saved locally.', e);
  }

  // Notify listeners across the application
  window.dispatchEvent(new CustomEvent('db_provider_changed', { detail: config }));
  window.dispatchEvent(new Event('store_updated'));
}

export function getLocalDatabaseConfig(): DatabaseConfig {
  try {
    const str = localStorage.getItem('local_db_config');
    if (str) return JSON.parse(str);
  } catch (e) {}
  return { provider: 'firestore', supabaseUrl: '', supabaseAnonKey: '' };
}

