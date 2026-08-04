/**
 * 六爻装卦 · 万年历
 * 全部计算在本机完成：装卦引擎为纯函数，历法取自 lunar-typescript 本地算法，无任何网络请求。
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { CastPanel } from './components/CastPanel';
import { ChartView } from './components/ChartView';
import { YongShenPanel } from './components/YongShenPanel';
import { CalendarView } from './components/CalendarView';
import { RecordsView } from './components/RecordsView';
import { Btn, Section, TabBar } from './components/ui';
import { buildChart, type YaoInput } from './lib/hexagram';
import { dayInfo, ganZhiOf } from './lib/calendar';
import type { CastDraft } from './lib/cast';
import { chartToText } from './lib/format';
import {
  deleteRecord,
  importRecords,
  loadRecords,
  saveRecord,
  updateNote,
  type GuaRecord,
} from './lib/storage';

type Tab = 'gua' | 'calendar' | 'records';

const TABS = [
  { value: 'gua', label: '排盘' },
  { value: 'calendar', label: '万年历' },
  { value: 'records', label: '卦历' },
] as const satisfies readonly { value: Tab; label: string }[];

export default function App() {
  const [tab, setTab] = useState<Tab>('gua');
  const [draft, setDraft] = useState<CastDraft>(() => ({
    method: 'manual',
    question: '',
    time: new Date(),
    ziMode: 'next',
    yaos: [],
    steps: [],
  }));
  const [useNow, setUseNow] = useState(true);
  const [records, setRecords] = useState<GuaRecord[]>(loadRecords);
  const [selected, setSelected] = useState<Date>(() => new Date());
  const [resetKey, setResetKey] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const msgTimer = useRef<number | null>(null);

  const complete = draft.yaos.length === 6;

  // 取系统时间时随钟走；六爻既足则定住起卦时刻，免得卦盘漂移
  useEffect(() => {
    if (!useNow || complete) return;
    const id = window.setInterval(() => setDraft((d) => ({ ...d, time: new Date() })), 20_000);
    return () => clearInterval(id);
  }, [useNow, complete]);

  useEffect(
    () => () => {
      if (msgTimer.current !== null) clearTimeout(msgTimer.current);
    },
    [],
  );

  const chart = useMemo(
    () => (draft.yaos.length === 6 ? buildChart(draft.yaos, ganZhiOf(draft.time, draft.ziMode)) : null),
    [draft.yaos, draft.time, draft.ziMode],
  );
  const info = useMemo(() => dayInfo(draft.time, draft.ziMode), [draft.time, draft.ziMode]);

  function toast(text: string) {
    setMsg(text);
    if (msgTimer.current !== null) clearTimeout(msgTimer.current);
    msgTimer.current = window.setTimeout(() => setMsg(null), 1800);
  }

  function setYaos(yaos: YaoInput[], steps: string[]) {
    setDraft((d) => {
      // 装满六爻的那一刻定住系统时间（时间起卦除外，其时刻即算式所本）
      const stamp = useNow && d.method !== 'time' && d.yaos.length !== 6 && yaos.length === 6;
      return { ...d, yaos, steps, time: stamp ? new Date() : d.time };
    });
  }

  function appendYao(y: YaoInput) {
    setDraft((d) => {
      if (d.yaos.length >= 6) return d;
      const yaos = [...d.yaos, y];
      const stamp = useNow && yaos.length === 6;
      return { ...d, yaos, time: stamp ? new Date() : d.time };
    });
  }

  function pickUseNow(v: boolean) {
    setUseNow(v);
    if (v) setDraft((d) => ({ ...d, time: new Date() }));
  }

  function save() {
    if (!chart) return;
    setRecords(
      saveRecord({
        question: draft.question.trim(),
        method: draft.method,
        time: draft.time.toISOString(),
        ziMode: draft.ziMode,
        yaos: draft.yaos,
        benName: chart.ben.name,
        bianName: chart.bian?.name ?? null,
      }),
    );
    toast('已存入卦历');
  }

  function copy() {
    if (!chart) return;
    navigator.clipboard
      .writeText(chartToText(chart, info, draft.question))
      .then(() => toast('卦盘已复制'))
      .catch(() => toast('复制未成，请长按选取文字'));
  }

  function loadRecord(r: GuaRecord) {
    setDraft({
      method: r.method,
      question: r.question,
      time: new Date(r.time),
      ziMode: r.ziMode,
      yaos: r.yaos,
      steps: [],
    });
    setUseNow(false);
    setResetKey((k) => k + 1);
    setTab('gua');
  }

  function useDateForCast(d: Date) {
    setUseNow(false);
    setDraft((prev) => ({
      ...prev,
      time: new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate(),
        prev.time.getHours(),
        prev.time.getMinutes(),
      ),
    }));
    setTab('gua');
  }

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col">
      <header className="flex items-baseline justify-between px-4 pt-3">
        <h1 className="text-[15px] tracking-[0.3em] text-gold">六爻装卦</h1>
        <span className="text-[10px] text-paper-dim">离线可用 · 卦历仅存本机</span>
      </header>

      <main className="flex-1 space-y-3 p-3 pb-24">
        {tab === 'gua' && (
          <>
            <CastPanel
              method={draft.method}
              question={draft.question}
              time={draft.time}
              ziMode={draft.ziMode}
              useNow={useNow}
              yaos={draft.yaos}
              steps={draft.steps}
              resetKey={resetKey}
              onMethod={(method) => setDraft((d) => ({ ...d, method }))}
              onQuestion={(question) => setDraft((d) => ({ ...d, question }))}
              onTime={(time) => setDraft((d) => ({ ...d, time }))}
              onUseNow={pickUseNow}
              onZiMode={(ziMode) => setDraft((d) => ({ ...d, ziMode }))}
              onAppend={appendYao}
              onSet={setYaos}
            />

            {chart ? (
              <>
                <ChartView chart={chart} info={info} time={draft.time} />
                <div className="flex gap-2">
                  <Btn variant="primary" className="flex-1" onClick={save}>
                    存入卦历
                  </Btn>
                  <Btn className="flex-1" onClick={copy}>
                    复制卦盘
                  </Btn>
                </div>
                <YongShenPanel chart={chart} />
              </>
            ) : (
              <Section title="卦盘">
                <p className="py-8 text-center text-[13px] leading-relaxed text-paper-dim">
                  六爻既定，即自动装卦
                  <br />
                  纳甲、六亲、世应、伏神、六神、旬空月破一并排出
                </p>
              </Section>
            )}
          </>
        )}

        {tab === 'calendar' && (
          <CalendarView
            selected={selected}
            ziMode={draft.ziMode}
            onSelect={setSelected}
            onUseForCast={useDateForCast}
          />
        )}

        {tab === 'records' && (
          <RecordsView
            records={records}
            onLoad={loadRecord}
            onDelete={(id) => setRecords(deleteRecord(id))}
            onNote={(id, note) => {
              setRecords(updateNote(id, note));
              toast('批注已存');
            }}
            onImport={(json) => {
              try {
                setRecords(importRecords(json));
                toast('已导入');
              } catch {
                toast('文件格式不对');
              }
            }}
          />
        )}
      </main>

      {msg && (
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex justify-center">
          <span className="rounded-full border border-line bg-ink-3 px-4 py-2 text-[13px] text-gold">
            {msg}
          </span>
        </div>
      )}

      <TabBar tabs={TABS} value={tab} onChange={setTab} />
    </div>
  );
}
