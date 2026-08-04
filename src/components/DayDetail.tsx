/** 某日详情：公历农历、四柱、节气、旬空纳音、宜忌吉凶、方位 */

import type { ReactNode } from 'react';
import type { DayInfo } from '../lib/calendar';
import { KV, Mark, Section } from './ui';

function Chips({ items, tone }: { items: string[]; tone: 'jade' | 'red' | 'dim' }) {
  if (items.length === 0) return <span className="text-paper-dim">—</span>;
  return (
    <span className="inline-flex flex-wrap gap-1">
      {items.map((s) => (
        <Mark key={s} tone={tone}>
          {s}
        </Mark>
      ))}
    </span>
  );
}

export function DayDetail({ info, right }: { info: DayInfo; right?: ReactNode }) {
  const jq = info.jieQi;
  return (
    <Section title="日详" right={right}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="text-[20px] text-gold">
          {info.year}年{info.month}月{info.day}日
        </span>
        <span className="text-[13px] text-paper-dim">{info.weekCn}</span>
        {jq && <Mark tone="gold">{jq}</Mark>}
        {info.festivals.map((f) => (
          <Mark key={f} tone="red">
            {f}
          </Mark>
        ))}
      </div>
      <div className="mt-1 text-[14px]">
        农历 {info.lunarYearCn}年{info.lunarMonthCn}
        {info.lunarDayCn}
        <span className="ml-2 text-[12px] text-paper-dim">{info.shengXiao}年</span>
      </div>

      <div className="mt-2.5 border-t border-line pt-2.5">
        <div className="tnum text-[15px] text-gold">
          {info.ganzhi.yearGZ}年 {info.ganzhi.monthGZ}月 {info.ganzhi.dayGZ}日
        </div>
        <div className="mt-1.5">
          <KV k="八字" v={<span className="tnum">{info.bazi.join('  ')}</span>} />
          <KV k="日旬空" v={info.xunKong} />
          <KV k="日纳音" v={info.naYin} />
          <KV k="冲煞" v={info.chongSha} />
        </div>
      </div>

      <div className="mt-1.5 border-t border-line pt-2.5">
        <KV
          k="节气"
          v={
            <span>
              {info.prevJieQi.name} {info.prevJieQi.ymd}（{-info.prevJieQi.days}天前）
              <br />
              {info.nextJieQi.name} {info.nextJieQi.ymd}（{info.nextJieQi.days}天后）
            </span>
          }
        />
      </div>

      <div className="mt-1.5 border-t border-line pt-2.5">
        <KV k="宜" v={<Chips items={info.yi} tone="jade" />} />
        <KV k="忌" v={<Chips items={info.ji} tone="red" />} />
        <KV k="吉神" v={<Chips items={info.jiShen} tone="jade" />} />
        <KV k="凶煞" v={<Chips items={info.xiongSha} tone="red" />} />
      </div>

      <div className="mt-1.5 border-t border-line pt-2.5">
        <KV k="建除" v={`${info.tianShen} · ${info.tianShenLuck}`} />
        <KV k="九星" v={info.nineStar} />
        <KV k="星宿" v={info.xiu} />
        <KV k="方位" v={`财${info.caiPosition} 喜${info.xiPosition} 福${info.fuPosition}`} />
      </div>
    </Section>
  );
}
