const DB_NAME = "zeakus_cms_media_v1";
const STORE_NAME = "media";

const objectUrlCache = new Map();

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaBlob(id, file) {
  const db = await openDb();
  const mime = file.type || "application/octet-stream";
  const name = file.name || "upload";
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);
    store.put({ id, blob: file, mime, name, updatedAt: Date.now() });
    tx.oncomplete = () => {
      const prevUrl = objectUrlCache.get(id);
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      const url = URL.createObjectURL(file);
      objectUrlCache.set(id, url);
      resolve({ id, url, mime, name });
    };
    tx.onerror = () => reject(tx.error);
  });
}

export async function getMediaRecord(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function loadAllMediaUrls() {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const out = {};
        (req.result || []).forEach((row) => {
          if (row?.id && row?.blob) {
            let url = objectUrlCache.get(row.id);
            if (!url) {
              url = URL.createObjectURL(row.blob);
              objectUrlCache.set(row.id, url);
            }
            out[row.id] = url;
          }
        });
        resolve(out);
      };
      req.onerror = () => resolve({});
    });
  } catch {
    return {};
  }
}

export async function deleteMediaBlob(id) {
  const prevUrl = objectUrlCache.get(id);
  if (prevUrl) {
    URL.revokeObjectURL(prevUrl);
    objectUrlCache.delete(id);
  }
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch {
    // ignore
  }
}

export async function clearAllMediaBlobs() {
  objectUrlCache.forEach((url) => URL.revokeObjectURL(url));
  objectUrlCache.clear();
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });
  } catch {
    // ignore
  }
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function exportAllMediaAsDataUrls() {
  try {
    const db = await openDb();
    const rows = await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
    const out = {};
    for (const row of rows) {
      if (row?.id && row?.blob) {
        out[row.id] = {
          name: row.name || "asset",
          mime: row.mime || row.blob.type || "application/octet-stream",
          dataUrl: await blobToDataUrl(row.blob),
        };
      }
    }
    return out;
  } catch {
    return {};
  }
}
