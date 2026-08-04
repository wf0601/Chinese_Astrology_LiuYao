/** 用神取用：择所占之事定用神，列元神、忌神、泄神、仇神及其在卦中落点 */

import { useState } from 'react';
import { analyzeYongShen, type Chart } from '../lib/hexagram';
import { YAO_NAMES, YONG_SHEN_HINTS, type LiuQin } from '../lib/constants';
import { LIUQIN_COLOR, WUXING_COLOR } from '../lib/theme';
import { Mark, Section } from './ui';

const LIUQIN_LIST: LiuQin[] = ['父母', '兄弟', '子孙', '妻财', '官鬼'];

export function YongShenPanel({ chart }: { chart: Chart }) {
  const [yong, setYong] = useState<LiuQin | null>(null);
  const [topic, setTopic] = useState<string | null>(null);
  const a = yong ? analyzeYongShen(chart, yong) : null;

  return (
    <Section title="用神">
      <div className="flex flex-wrap gap-1.5">
        {YONG_SHEN_HINTS.map((h) => (
          <button
            key={h.topic}
            type="button"
            onClick={() => {
              setTopic(h.topic);
              setYong(h.liuqin);
            }}
            className={`rounded-full border px-2.5 py-1 text-[12px] transition active:scale-[0.97] ${
              topic === h.topic
                ? 'border-gold-dim bg-gold-dim/25 text-gold'
                : 'border-line bg-ink-3 text-paper-dim'
            }`}
          >
            {h.topic}
          </button>
        ))}
      </div>

      <div className="mt-2.5 flex items-center gap-1.5">
        <span className="shrink-0 text-[12px] text-paper-dim">或直取</span>
        {LIUQIN_LIST.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => {
              setTopic(null);
              setYong(q);
            }}
            className={`flex-1 rounded-md border py-1 text-[12px] transition active:scale-[0.97] ${
              yong === q ? 'border-gold-dim bg-gold-dim/25' : 'border-line bg-ink-3'
            } ${LIUQIN_COLOR[q]}`}
          >
            {q}
          </button>
        ))}
      </div>

      {topic !== null && (
        <p className="mt-2 text-[12px] text-paper-dim">
          {YONG_SHEN_HINTS.find((h) => h.topic === topic)?.note}
        </p>
      )}

      {a && (
        <div className="mt-3 border-t border-line pt-3">
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {(
              [
                ['用神', a.yong],
                ['元神', a.yuan],
                ['忌神', a.ji],
                ['泄神', a.xie],
                ['仇神', a.chou],
              ] as const
            ).map(([label, v]) => (
              <div key={label} className="rounded-lg bg-ink-3 px-1 py-1.5">
                <div className="text-[10px] text-paper-dim">{label}</div>
                <div className={`text-[12px] ${LIUQIN_COLOR[v.liuqin]}`}>{v.liuqin}</div>
                <div className={`text-[11px] ${WUXING_COLOR[v.wuxing]}`}>{v.wuxing}</div>
              </div>
            ))}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[12px] text-paper-dim">
            <span>落点</span>
            {a.positions.length > 0 ? (
              a.positions.map((p) => (
                <Mark key={p} tone="gold">
                  {YAO_NAMES[p - 1]}
                </Mark>
              ))
            ) : a.fuPositions.length > 0 ? (
              a.fuPositions.map((p) => (
                <Mark key={p} tone="blue">
                  伏于{YAO_NAMES[p - 1]}
                </Mark>
              ))
            ) : (
              <span>卦中不见，亦无伏神</span>
            )}
          </div>

          <ul className="mt-2 space-y-1 text-[13px] leading-relaxed">
            {a.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>

          <p className="mt-2.5 text-[11px] leading-relaxed text-paper-dim/80">
            以上仅罗列卦象事实（空破、生克、动化、世应），吉凶取舍请自行参断。
          </p>
        </div>
      )}
    </Section>
  );
}
