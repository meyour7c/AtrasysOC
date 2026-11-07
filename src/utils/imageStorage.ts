// Utility for Mockup Image Compression and Persistent IndexedDB Storage
// Ensures mockup images are lightweight (< 50KB) to prevent localStorage quota exhaustion and Firestore 1MB limits

const DB_NAME = 'AtraKonveksi_Media';
const DB_VERSION = 1;
const STORE_NAME = 'order_mockups';

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB tidak didukung pada lingkungan ini'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = event => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'orderCode' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Saves an order mockup into IndexedDB for durable local persistence.
 */
export async function saveOrderMockup(orderCode: string, dataUrl: string): Promise<void> {
  if (!orderCode || !dataUrl) return;
  try {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put({
        orderCode,
        dataUrl,
        updatedAt: new Date().toISOString()
      });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to save order mockup to IndexedDB:', err);
  }
}

/**
 * Retrieves an order mockup from IndexedDB.
 */
export async function getOrderMockup(orderCode: string): Promise<string | null> {
  if (!orderCode) return null;
  try {
    const db = await openMediaDB();
    return new Promise(resolve => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(orderCode);
      req.onsuccess = () => {
        if (req.result && req.result.dataUrl) {
          resolve(req.result.dataUrl);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn('Failed to get order mockup from IndexedDB:', err);
    return null;
  }
}

/**
 * Deletes an order mockup from IndexedDB.
 */
export async function deleteOrderMockup(orderCode: string): Promise<void> {
  if (!orderCode) return;
  try {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(orderCode);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to delete order mockup from IndexedDB:', err);
  }
}

/**
 * Clears all order mockups from IndexedDB (used during transactional / full system reset).
 */
export async function clearAllOrderMockups(): Promise<void> {
  try {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Failed to clear order mockups from IndexedDB:', err);
  }
}

/**
 * Compresses an image (File, Blob, or base64 dataUrl) to a lightweight web-friendly JPEG (~30KB-60KB).
 * - Max dimension: 800px
 * - Automatic canvas scaling
 * - Iterative quality reduction if needed to prevent localStorage / Firestore quota issues
 */
export async function compressImage(
  source: File | Blob | string,
  maxDimension = 800,
  initialQuality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    // If it's already an external HTTP / Drive URL, return as-is
    if (typeof source === 'string' && (source.startsWith('http://') || source.startsWith('https://'))) {
      resolve(source);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    const renderAndCompress = () => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (!width || !height) {
          resolve(typeof source === 'string' ? source : '');
          return;
        }

        // Calculate aspect ratio dimensions
        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof source === 'string' ? source : '');
          return;
        }

        // Clean white background for transparent PNG / WebP
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let result = canvas.toDataURL('image/jpeg', initialQuality);

        // If result is still over ~65KB (approx 85,000 chars in base64), compress further
        if (result.length > 85000) {
          result = canvas.toDataURL('image/jpeg', 0.58);
        }

        // Second pass with smaller dimension if still too large
        if (result.length > 85000 && (width > 500 || height > 500)) {
          const smallCanvas = document.createElement('canvas');
          const sWidth = Math.round(width * 0.75);
          const sHeight = Math.round(height * 0.75);
          smallCanvas.width = Math.max(1, sWidth);
          smallCanvas.height = Math.max(1, sHeight);
          const sCtx = smallCanvas.getContext('2d');
          if (sCtx) {
            sCtx.fillStyle = '#FFFFFF';
            sCtx.fillRect(0, 0, sWidth, sHeight);
            sCtx.drawImage(canvas, 0, 0, sWidth, sHeight);
            result = smallCanvas.toDataURL('image/jpeg', 0.6);
          }
        }

        resolve(result);
      } catch (err) {
        console.warn('Canvas compression warning:', err);
        // Fallback to original string if error
        if (typeof source === 'string') {
          resolve(source);
        } else {
          reject(err);
        }
      }
    };

    img.onload = renderAndCompress;
    img.onerror = () => {
      reject(new Error('Gagal memuat dan membaca file gambar.'));
    };

    if (typeof source === 'string') {
      img.src = source;
    } else {
      const reader = new FileReader();
      reader.onload = e => {
        const srcData = e.target?.result as string;
        if (srcData) {
          img.src = srcData;
        } else {
          reject(new Error('Gagal membaca data file gambar.'));
        }
      };
      reader.onerror = err => reject(err);
      reader.readAsDataURL(source);
    }
  });
}
