import type { Language } from "./languages";

const DATABASE = "phatak";
const STORE = "voice";
const KEY = "mine";

/** The person's recording, and the last reminder made from it. */
export type KeptVoice = { voice: Blob; readIn: Language; line: string; reminder: Blob };

// Used when the browser refuses storage, such as in some private windows.
let memory: KeptVoice | null = null;

function finish<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function inStore<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const opening = indexedDB.open(DATABASE, 1);
  opening.onupgradeneeded = () => opening.result.createObjectStore(STORE);
  const database = await finish(opening);
  try {
    return await finish(work(database.transaction(STORE, mode).objectStore(STORE)));
  } finally {
    database.close();
  }
}

/** @returns the voice kept on this phone, or null */
export async function loadVoice(): Promise<KeptVoice | null> {
  try {
    return (await inStore<KeptVoice | undefined>("readonly", (store) => store.get(KEY))) ?? memory;
  } catch {
    return memory;
  }
}

/** Keeps the voice on this phone. */
export async function keepVoice(kept: KeptVoice): Promise<void> {
  memory = kept;
  try {
    await inStore("readwrite", (store) => store.put(kept, KEY));
  } catch {
    // The copy in memory still works until the page closes.
  }
}

/** Deletes the voice and the reminder from this phone. */
export async function forgetVoice(): Promise<void> {
  memory = null;
  try {
    await inStore("readwrite", (store) => store.delete(KEY));
  } catch (error) {
    console.error("[voice]", error instanceof Error ? error.message : "could not delete");
  }
}
