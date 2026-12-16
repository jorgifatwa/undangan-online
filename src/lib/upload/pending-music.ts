"use client";

/**
 * Lagu pilihan pemesan website SEBELUM bayar: file disimpan di IndexedDB
 * browser (belum bisa diunggah karena belum ada undangan/akun), diputar di
 * pratinjau lewat blob URL, lalu diunggah otomatis saat link khusus pesanan
 * itu dibuka di browser yang sama. Semua akses aman gagal (mode privat dsb.).
 */
export interface PendingMusic {
  /** Jenis acara pemesanan (satu lagu per form /pesan). */
  eventType: string;
  file: Blob;
  title: string;
  /** Diisi setelah pesanan dibuat (midtransOrderId). */
  orderId?: string;
  at: number;
}

const DB = "undangku";
const STORE = "musik-pesan";

function open(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE))
          req.result.createObjectStore(STORE, { keyPath: "eventType" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function run<T>(
  mode: IDBTransactionMode,
  fn: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T | null> {
  const db = await open();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const req = fn(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    } finally {
      db.close();
    }
  });
}

export async function readPendingMusic(eventType: string): Promise<PendingMusic | null> {
  return run<PendingMusic>("readonly", (s) => s.get(eventType) as IDBRequest<PendingMusic>);
}

export async function writePendingMusic(m: PendingMusic): Promise<boolean> {
  return (await run("readwrite", (s) => s.put(m))) !== null;
}

export async function deletePendingMusic(eventType: string): Promise<void> {
  revokePendingUrl(eventType);
  await run("readwrite", (s) => s.delete(eventType));
}

/** Tandai lagu dengan pesanan yang baru dibuat. */
export async function tagPendingMusic(eventType: string, orderId: string): Promise<void> {
  const m = await readPendingMusic(eventType);
  if (m) await writePendingMusic({ ...m, orderId });
}

/** Lagu milik pesanan tertentu (dicari di semua jenis acara). */
export async function findPendingMusicByOrder(orderId: string): Promise<PendingMusic | null> {
  const all = await run<PendingMusic[]>(
    "readonly",
    (s) => s.getAll() as IDBRequest<PendingMusic[]>,
  );
  return all?.find((m) => m.orderId === orderId) ?? null;
}

// Satu blob URL per jenis acara (dipakai bersama pratinjau & daftar musik).
const urls = new Map<string, string>();

export function pendingUrl(m: PendingMusic): string {
  const had = urls.get(m.eventType);
  if (had) return had;
  const u = URL.createObjectURL(m.file);
  urls.set(m.eventType, u);
  return u;
}

export function revokePendingUrl(eventType: string) {
  const u = urls.get(eventType);
  if (u) URL.revokeObjectURL(u);
  urls.delete(eventType);
}

export const isBlobUrl = (u: unknown): boolean => typeof u === "string" && u.startsWith("blob:");
