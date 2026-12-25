const DB_NAME = 'garde-robe';
const VERSION = 1;
let connection;

function open() {
  if (!connection) {
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        db.createObjectStore('garments', { keyPath: 'id' });
        db.createObjectStore('outfits', { keyPath: 'id' });
        db.createObjectStore('meta', { keyPath: 'id' });
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); connection = null; };
        resolve(db);
      };
      request.onerror = () => reject(request.error);
    }).catch((error) => {
      connection = null;
      throw error;
    });
  }
  return connection;
}

/** Runs synchronous store operations in one atomic transaction. */
async function transact(stores, mode, work) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    const request = work(tx);
    tx.oncomplete = () => resolve(request?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Storage transaction aborted.'));
  });
}

export const getAll = (store) =>
  transact([store], 'readonly', (tx) => tx.objectStore(store).getAll());

export const getMeta = (id) =>
  transact(['meta'], 'readonly', (tx) => tx.objectStore('meta').get(id));

export const putMany = (store, records) =>
  transact([store], 'readwrite', (tx) => {
    records.forEach((record) => tx.objectStore(store).put(record));
  });

export const removeMany = (store, ids) =>
  transact([store], 'readwrite', (tx) => {
    ids.forEach((id) => tx.objectStore(store).delete(id));
  });

/** Garments, outfits and the seeded flag commit together or not at all. */
export const importRecords = ({ garments, outfits }, replace = false) =>
  transact(['garments', 'outfits', 'meta'], 'readwrite', (tx) => {
    const garmentStore = tx.objectStore('garments');
    const outfitStore = tx.objectStore('outfits');
    if (replace) {
      garmentStore.clear();
      outfitStore.clear();
    }
    garments.forEach((g) => garmentStore.put(g));
    outfits.forEach((o) => outfitStore.put(o));
    tx.objectStore('meta').put({ id: 'seeded', value: true });
  });
