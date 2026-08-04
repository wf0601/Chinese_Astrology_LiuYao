/**
 * 起卦面板：铜钱摇卦、手动点爻、时间起卦、数字起卦。
 * 随机数由 crypto 本地生成，全程离线。
 */

import { useEffect, useRef, useState } from 'react';
import {
  BACKS_LABEL,
  CAST_METHOD_LABEL,
  castByNumbers,
  castByTime,
  tossOnce,
  type CastMethod,
  type CoinToss,
} from '../lib/cast';
import type { YaoInput } from '../lib/hexagram';
import { ganZhiOf, shiChenOf, type ZiShiMode } from '../lib/calendar';
import { YAO_NAMES } from '../lib/constants';
import { Btn, Section, Segmented } from './ui';
import { YaoBar, YaoMark } from './YaoBar';

const METHODS = (['manual', 'coin', 'time', 'number'] as CastMethod[]).map((m) => ({
  value: m,
  label: CAST_METHOD_LABEL[m],
}));

const pad = (n: number) => String(n).padStart(2, '0');

/** Date → datetime-local 输入值（本地时区） */
function toInput(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const CHOICES: { label: string; yao: YaoInput }[] = [
  { label: '老阳', yao: { yang: true, moving: true } },
  { label: '少阳', yao: { yang: true, moving: false } },
  { label: '少阴', yao: { yang: false, moving: false } },
  { label: '老阴', yao: { yang: false, moving: true } },
];

const sameYao = (a: YaoInput | null | undefined, b: YaoInput) =>
  Boolean(a) && a!.yang === b.yang && a!.moving === b.moving;

interface Props {
  method: CastMethod;
  question: string;
  time: Date;
  ziMode: ZiShiMode;
  /** 取系统时间（随钟走），否则用自定时间 */
  useNow: boolean;
  yaos: YaoInput[];
  steps: string[];
  onMethod: (m: CastMethod) => void;
  onQuestion: (q: string) => void;
  onTime: (d: Date) => void;
  onUseNow: (v: boolean) => void;
  onZiMode: (m: ZiShiMode) => void;
  /** 摇卦：追加一爻 */
  onAppend: (y: YaoInput) => void;
  /** 直接设定六爻（未满则传空数组以清盘） */
  onSet: (yaos: YaoInput[], steps: string[]) => void;
  /** 外部载入卦例时递增，用以重置面板内部状态 */
  resetKey: number;
}

export function CastPanel(props: Props) {
  const { method, question, time, ziMode, useNow, yaos, steps } = props;
  const gz = ganZhiOf(time, ziMode);

  return (
    <Section title="起卦">
      {/* 一、定时间 */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="w-16 shrink-0 text-[12px] text-paper-dim">起卦时间</span>
          <Segmented
            className="min-w-0 flex-1"
            options={[
              { value: 'now', label: '系统时间' },
              { value: 'custom', label: '自定时间' },
            ]}
            value={useNow ? 'now' : 'custom'}
            onChange={(v) => props.onUseNow(v === 'now')}
          />
        </div>

        {!useNow && (
          <div className="flex items-center gap-2">
            <span className="w-16 shrink-0 text-[12px] text-paper-dim">年月日时</span>
            <input
              type="datetime-local"
              value={toInput(time)}
              onChange={(e) => {
                const d = new Date(e.target.value);
                if (!Number.isNaN(d.getTime())) props.onTime(d);
              }}
              className="tnum min-w-0 flex-1 rounded-lg border border-line bg-ink-3 px-2 py-1.5 text-[13px] outline-none focus:border-gold-dim"
            />
          </div>
        )}

        <div className="rounded-lg bg-ink-3 px-2.5 py-2">
          <div className="tnum text-[14px] text-gold">
            {gz.yearGZ}年 {gz.monthGZ}月 {gz.dayGZ}日 {gz.timeGZ}时
          </div>
          <div className="mt-0.5 text-[11px] text-paper-dim">
            {time.getFullYear()}年{time.getMonth() + 1}月{time.getDate()}日 {shiChenOf(time)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-16 shrink-0 text-[12px] text-paper-dim">晚子时</span>
          <Segmented
            className="min-w-0 flex-1"
            options={[
              { value: 'next', label: '日柱算明日' },
              { value: 'same', label: '日柱算当日' },
            ]}
            value={ziMode}
            onChange={props.onZiMode}
          />
        </div>
      </div>

      {/* 二、定六爻 */}
      <div className="mt-3 border-t border-line pt-3">
        <Segmented options={METHODS} value={method} onChange={pickMethod} />
        <div className="mt-3">
          {method === 'manual' && (
            <ManualCast key={props.resetKey} yaos={yaos} onSet={props.onSet} />
          )}
          {method === 'coin' && (
            <CoinCast key={props.resetKey} yaos={yaos} onAppend={props.onAppend} onClear={clear} />
          )}
          {method === 'time' && (
            <TimeCast time={time} steps={steps} onSet={props.onSet} filled={yaos.length === 6} />
          )}
          {method === 'number' && <NumberCast steps={steps} onSet={props.onSet} />}
        </div>
      </div>

      <div className="mt-3 border-t border-line pt-3">
        <input
          value={question}
          onChange={(e) => props.onQuestion(e.target.value)}
          placeholder="所占何事（存入卦历时一并记下）"
          className="w-full rounded-lg border border-line bg-ink-3 px-2.5 py-2 text-[13px] outline-none placeholder:text-paper-dim/70 focus:border-gold-dim"
        />
      </div>
    </Section>
  );

  function clear() {
    props.onSet([], []);
  }

  function pickMethod(m: CastMethod) {
    if (m !== method) clear();
    props.onMethod(m);
  }
}

// ---------------------------------------------------------------------------
// 铜钱摇卦
// ---------------------------------------------------------------------------

function CoinCast({
  yaos,
  onAppend,
  onClear,
}: {
  yaos: YaoInput[];
  onAppend: (y: YaoInput) => void;
  onClear: () => void;
}) {
  const [spin, setSpin] = useState(false);
  const [last, setLast] = useState<CoinToss | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    [],
  );

  const done = yaos.length >= 6;

  function run(remaining: number) {
    if (remaining <= 0) return;
    setSpin(true);
    timer.current = window.setTimeout(() => {
      const t = tossOnce();
      setLast(t);
      setSpin(false);
      onAppend(t.yao);
      run(remaining - 1);
    }, 620);
  }

  return (
    <div>
      <div className="flex items-center justify-center gap-3">
        {[0, 1, 2].map((i) => (
          <Coin key={i} back={last?.coins[i] ?? false} spinning={spin} delay={i * 60} />
        ))}
      </div>
      <p className="mt-2 h-5 text-center text-[12px] text-gold">
        {spin ? '摇……' : last ? BACKS_LABEL[last.backs] : '静心默念所占之事，再摇卦'}
      </p>

      <Ladder yaos={yaos} />

      <div className="mt-3 flex gap-2">
        <Btn
          variant="primary"
          className="flex-1"
          disabled={spin || done}
          onClick={() => run(1)}
        >
          {done ? '六爻已足' : `摇第${YAO_NAMES[yaos.length]}`}
        </Btn>
        <Btn disabled={spin || done} onClick={() => run(6 - yaos.length)}>
          一气摇满
        </Btn>
        <Btn
          variant="quiet"
          disabled={spin || yaos.length === 0}
          onClick={() => {
            setLast(null);
            onClear();
          }}
        >
          重摇
        </Btn>
      </div>
    </div>
  );
}

function Coin({ back, spinning, delay }: { back: boolean; spinning: boolean; delay: number }) {
  return (
    <div
      className={`flex h-12 w-12 items-center justify-center rounded-full border text-[14px] ${
        back ? 'border-gold bg-gold/15 text-gold' : 'border-line bg-ink-3 text-paper-dim'
      } ${spinning ? 'coin-spin' : ''}`}
      style={spinning ? { animationDelay: `${delay}ms` } : undefined}
    >
      {back ? '背' : '字'}
    </div>
  );
}

/** 已摇之爻，自上（六爻）而下（初爻） */
function Ladder({ yaos }: { yaos: YaoInput[] }) {
  return (
    <div className="mt-3 space-y-1.5">
      {[5, 4, 3, 2, 1, 0].map((i) => {
        const y = yaos[i];
        return (
          <div key={i} className={`flex items-center gap-2 ${y && i === yaos.length - 1 ? 'yao-in' : ''}`}>
            <span className="w-7 shrink-0 text-[11px] text-paper-dim">{YAO_NAMES[i]}</span>
            <YaoBar yao={y} />
            <YaoMark yao={y} />
            <span className="text-[11px] text-paper-dim">
              {y ? (y.moving ? (y.yang ? '老阳 · 动' : '老阴 · 动') : y.yang ? '少阳' : '少阴') : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 手动点爻
// ---------------------------------------------------------------------------

function ManualCast({
  yaos,
  onSet,
}: {
  yaos: YaoInput[];
  onSet: (yaos: YaoInput[], steps: string[]) => void;
}) {
  const [slots, setSlots] = useState<(YaoInput | null)[]>(() =>
    yaos.length === 6 ? [...yaos] : Array(6).fill(null),
  );

  function pick(pos: number, yao: YaoInput) {
    const next = slots.map((s, i) => (i === pos - 1 ? yao : s));
    setSlots(next);
    if (next.every(Boolean)) onSet(next as YaoInput[], []);
    else onSet([], []);
  }

  const filled = slots.filter(Boolean).length;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <p className="text-[12px] text-paper-dim">
          自六爻至初爻逐位点定（{filled}/6）
        </p>
        <Btn
          variant="quiet"
          disabled={filled === 0}
          onClick={() => {
            setSlots(Array(6).fill(null));
            onSet([], []);
          }}
        >
          清空
        </Btn>
      </div>
      {[6, 5, 4, 3, 2, 1].map((pos) => {
        const cur = slots[pos - 1];
        return (
          <div key={pos} className="flex items-center gap-1.5">
            <span className="w-7 shrink-0 text-[11px] text-paper-dim">{YAO_NAMES[pos - 1]}</span>
            {CHOICES.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => pick(pos, c.yao)}
                className={`flex-1 rounded-md border py-1 text-[12px] transition active:scale-[0.97] ${
                  sameYao(cur, c.yao)
                    ? 'border-gold-dim bg-gold-dim/25 text-gold'
                    : 'border-line bg-ink-3 text-paper-dim'
                }`}
              >
                {c.label}
              </button>
            ))}
            <div className="w-[50px] shrink-0 pl-1">
              <YaoBar yao={cur} width={40} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 时间起卦
// ---------------------------------------------------------------------------

function TimeCast({
  time,
  steps,
  filled,
  onSet,
}: {
  time: Date;
  steps: string[];
  filled: boolean;
  onSet: (yaos: YaoInput[], steps: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-[12px] leading-relaxed text-paper-dim">
        梅花易数法：上卦取「年支＋农历月＋日」除八之余，下卦再加时辰数，动爻取总数除六之余。
        改「起卦时间」即按彼时推演。
      </p>
      <Btn
        variant="primary"
        className="w-full"
        onClick={() => {
          const d = castByTime(time);
          onSet(d.yaos, d.steps);
        }}
      >
        {filled ? '重新按此时起卦' : '按此时起卦'}
      </Btn>
      <Steps steps={steps} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// 数字起卦
// ---------------------------------------------------------------------------

function NumberCast({
  steps,
  onSet,
}: {
  steps: string[];
  onSet: (yaos: YaoInput[], steps: string[]) => void;
}) {
  const [nums, setNums] = useState<string[]>(['', '', '']);
  const parsed = nums.map((n) => Math.trunc(Number(n)));
  const ok = parsed.every((n) => Number.isFinite(n) && n >= 1);

  const LABELS = ['上卦数', '下卦数', '动爻数'];

  return (
    <div className="space-y-2">
      <p className="text-[12px] leading-relaxed text-paper-dim">
        先天八卦数：乾一 兑二 离三 震四 巽五 坎六 艮七 坤八。任报三数，前二数除八取卦，末数除六取动爻。
      </p>
      <div className="flex gap-2">
        {nums.map((n, i) => (
          <label key={i} className="min-w-0 flex-1">
            <span className="mb-1 block text-[11px] text-paper-dim">{LABELS[i]}</span>
            <input
              value={n}
              inputMode="numeric"
              onChange={(e) =>
                setNums(nums.map((v, j) => (j === i ? e.target.value.replace(/\D/g, '') : v)))
              }
              className="tnum w-full rounded-lg border border-line bg-ink-3 px-2 py-1.5 text-center text-[14px] outline-none focus:border-gold-dim"
            />
          </label>
        ))}
      </div>
      <div className="flex gap-2">
        <Btn
          variant="primary"
          className="flex-1"
          disabled={!ok}
          onClick={() => {
            const d = castByNumbers(parsed[0], parsed[1], parsed[2]);
            onSet(d.yaos, d.steps);
          }}
        >
          依数起卦
        </Btn>
        <Btn
          onClick={() => {
            const buf = new Uint16Array(3);
            crypto.getRandomValues(buf);
            setNums(Array.from(buf, (v) => String((v % 999) + 1)));
          }}
        >
          随机取数
        </Btn>
      </div>
      <Steps steps={steps} />
    </div>
  );
}

function Steps({ steps }: { steps: string[] }) {
  if (steps.length === 0) return null;
  return (
    <ol className="space-y-1 rounded-lg bg-ink-3 p-2.5 text-[12px] leading-relaxed text-paper-dim">
      {steps.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
  );
}
