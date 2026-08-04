/**
 * 卦历：存于 localStorage，纯本地，不上传。
 */

import type { YaoInput } from './hexagram';
import type { CastMethod } from './cast';
import type { ZiShiMode } from './calendar';

export interface GuaRecord {
  id: string;
  /** 所占之事 */
  question: string;
  method: CastMethod;
  /** 起卦时间 ISO 串 */
  time: string;
  ziMode: ZiShiMode;
  yaos: YaoInput[];
  /** 本卦名，仅为列表展示方便 */
  benName: string;
  bianName: string | null;
  note?: string;
}

const KEY = 'liuyao.records.v1';

/** crypto.randomUUID 限安全上下文，单文件从 file:// 打开时另备一路 */
function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const buf = new Uint8Array(16);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function loadRecords(): GuaRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as GuaRecord[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function persist(list: GuaRecord[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

export function saveRecord(rec: Omit<GuaRecord, 'id'>): GuaRecord[] {
  const list = loadRecords();
  const full: GuaRecord = { ...rec, id: newId() };
  const next = [full, ...list].slice(0, 500);
  persist(next);
  return next;
}

export function deleteRecord(id: string): GuaRecord[] {
  const next = loadRecords().filter((r) => r.id !== id);
  persist(next);
  return next;
}

export function updateNote(id: string, note: string): GuaRecord[] {
  const next = loadRecords().map((r) => (r.id === id ? { ...r, note } : r));
  persist(next);
  return next;
}

/** 导出为 JSON 文本，便于自行备份 */
export function exportRecords(): string {
  return JSON.stringify(loadRecords(), null, 2);
}

/** 导入（合并，按 id 去重） */
export function importRecords(json: string): GuaRecord[] {
  const incoming = JSON.parse(json) as GuaRecord[];
  if (!Array.isArray(incoming)) throw new Error('格式不正确');
  const existing = loadRecords();
  const seen = new Set(existing.map((r) => r.id));
  const merged = [...existing, ...incoming.filter((r) => r.id && !seen.has(r.id))];
  merged.sort((a, b) => b.time.localeCompare(a.time));
  persist(merged);
  return merged;
}
