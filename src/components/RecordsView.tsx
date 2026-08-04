/** 卦历：本地存档，可回看、批注、删除、导出导入（纯 localStorage） */

import { useRef, useState } from 'react';
import { CAST_METHOD_LABEL } from '../lib/cast';
import { exportRecords, type GuaRecord } from '../lib/storage';
import { ganZhiOf } from '../lib/calendar';
import { Btn, Mark, Section } from './ui';

export function RecordsView({
  records,
  onLoad,
  onDelete,
  onNote,
  onImport,
}: {
  records: GuaRecord[];
  onLoad: (r: GuaRecord) => void;
  onDelete: (id: string) => void;
  onNote: (id: string, note: string) => void;
  onImport: (json: string) => void;
}) {
  const file = useRef<HTMLInputElement | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  function download() {
    const blob = new Blob([exportRecords()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `liuyao-records-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Section
      title={`卦历 · ${records.length}`}
      right={
        <>
          <Btn variant="quiet" onClick={() => file.current?.click()}>
            导入
          </Btn>
          <Btn variant="quiet" onClick={download}>
            导出
          </Btn>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              f.text().then(onImport);
              e.target.value = '';
            }}
          />
        </>
      }
    >
      {records.length === 0 && (
        <p className="py-6 text-center text-[13px] text-paper-dim">
          尚无存档。装卦后按「存入卦历」即可留存，数据只在本机。
        </p>
      )}

      <ul className="divide-y divide-line">
        {records.map((r) => {
          const t = new Date(r.time);
          const gz = ganZhiOf(t, r.ziMode);
          return (
            <li key={r.id} className="py-2.5">
              <div className="flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => onLoad(r)}
                  className="min-w-0 flex-1 text-left active:opacity-70"
                >
                  <div className="text-[14px]">
                    {r.benName}
                    {r.bianName && <span className="text-paper-dim"> 变 {r.bianName}</span>}
                  </div>
                  <div className="mt-0.5 truncate text-[12px] text-paper-dim">
                    {r.question || '（未记事由）'}
                  </div>
                  <div className="tnum mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-paper-dim">
                    <span>
                      {t.getFullYear()}-{String(t.getMonth() + 1).padStart(2, '0')}-
                      {String(t.getDate()).padStart(2, '0')}{' '}
                      {String(t.getHours()).padStart(2, '0')}:
                      {String(t.getMinutes()).padStart(2, '0')}
                    </span>
                    <span>
                      {gz.dayGZ}日 {gz.timeGZ}时
                    </span>
                    <Mark>{CAST_METHOD_LABEL[r.method]}</Mark>
                  </div>
                  {r.note && <p className="mt-1 text-[12px] text-jade">批：{r.note}</p>}
                </button>
                <div className="flex shrink-0 flex-col gap-1">
                  <Btn
                    variant="quiet"
                    onClick={() => {
                      setEditing(editing === r.id ? null : r.id);
                      setDraft(r.note ?? '');
                    }}
                  >
                    批注
                  </Btn>
                  <Btn variant="quiet" onClick={() => onDelete(r.id)}>
                    删除
                  </Btn>
                </div>
              </div>

              {editing === r.id && (
                <div className="mt-2 flex gap-1.5">
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    rows={2}
                    placeholder="记下所断与应验"
                    className="min-w-0 flex-1 rounded-lg border border-line bg-ink-3 px-2 py-1.5 text-[13px] outline-none focus:border-gold-dim"
                  />
                  <Btn
                    variant="primary"
                    onClick={() => {
                      onNote(r.id, draft.trim());
                      setEditing(null);
                    }}
                  >
                    存
                  </Btn>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
