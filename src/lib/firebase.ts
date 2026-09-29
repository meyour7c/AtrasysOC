import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { initializeFirestore, Firestore, doc, getDocFromServer, persistentLocalCache, persistentMultipleTabManager, setLogLevel } from 'firebase/firestore';

// Suppress internal Firestore errors (like background quota exceeded retries) from polluting the console
setLogLevel('silent');

import defaultConfig from '../../firebase-applet-config.json';

export interface FirebaseConfigType {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
}

export function getFirebaseConfig(): FirebaseConfigType {
  try {
    const custom = localStorage.getItem('atra_custom_firebase_config');
    if (custom) {
      const parsed = JSON.parse(custom);
      if (parsed && parsed.projectId && parsed.apiKey) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Gagal membaca custom firebase config:', e);
  }
  return defaultConfig;
}

export function isUsingCustomConfig(): boolean {
  try {
    const custom = localStorage.getItem('atra_custom_firebase_config');
    return !!custom;
  } catch {
    return false;
  }
}

export function saveCustomFirebaseConfig(newConfig: FirebaseConfigType) {
  localStorage.setItem('atra_custom_firebase_config', JSON.stringify(newConfig));
  window.location.reload();
}

export function resetFirebaseConfig() {
  localStorage.removeItem('atra_custom_firebase_config');
  window.location.reload();
}

const activeConfig = getFirebaseConfig();

export const app: FirebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(activeConfig);

const dbId = activeConfig.firestoreDatabaseId && activeConfig.firestoreDatabaseId.trim() !== '' 
  ? activeConfig.firestoreDatabaseId.trim() 
  : undefined;

export const db: Firestore = dbId
  ? initializeFirestore(app, { 
      experimentalForceLongPolling: true,
      localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})
    }, dbId)
  : initializeFirestore(app, { 
      experimentalForceLongPolling: true,
      localCache: persistentLocalCache({tabManager: persistentMultipleTabManager()})
    });

export async function testFirestoreConnection(): Promise<{ success: boolean; message: string }> {
  try {
    const testDocRef = doc(db, 'app_state', 'AKUN');
    await getDocFromServer(testDocRef);
    return {
      success: true,
      message: `Terhubung dengan sukses ke Firestore (Project: ${activeConfig.projectId}, DB: ${activeConfig.firestoreDatabaseId || '(default)'})`
    };
  } catch (error: any) {
    console.error('Test connection error:', error);
    return {
      success: false,
      message: `Gagal terhubung ke Firestore Database: ${error?.message || String(error)}`
    };
  }
}

