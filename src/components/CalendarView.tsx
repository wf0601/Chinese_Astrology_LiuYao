/** 万年历：公历月视图、农历/节气/节日，可反查农历，可取某日为起卦时间 */

import { useState } from 'react';
import { dayInfo, fromLunar, monthGrid, ymd, type ZiShiMode } from '../lib/calendar';
import { Btn, Section } from './ui';
import { DayDetail } from './DayDetail';

const WEEK = ['一', '二', '三', '四', '五', '六', '日'];

export function CalendarView({
  selected,
  ziMode,
  onSelect,
  onUseForCast,
}: {
  selected: Date;
  ziMode: ZiShiMode;
  onSelect: (d: Date) => void;
  onUseForCast: (d: Date) => void;
}) {
  const [view, setView] = useState(() => ({
    year: selected.getFullYear(),
    month: selected.getMonth() + 1,
  }));
  const [lunarQuery, setLunarQuery] = useState(false);

  const cells = monthGrid(view.year, view.month);
  const selectedStr = ymd(selected);
  const info = dayInfo(selected, ziMode);

  function shift(months: number) {
    const d = new Date(view.year, view.month - 1 + months, 1);
    setView({ year: d.getFullYear(), month: d.getMonth() + 1 });
  }

  function jump(d: Date) {
    setView({ year: d.getFullYear(), month: d.getMonth() + 1 });
    onSelect(d);
  }

  return (
    <>
      <Section
        title="万年历"
        right={
          <>
            <Btn variant="quiet" onClick={() => setLunarQuery(!lunarQuery)}>
              农历反查
            </Btn>
            <Btn variant="quiet" onClick={() => jump(new Date())}>
              今天
            </Btn>
          </>
        }
      >
        {lunarQuery && <LunarQuery onFound={jump} />}

        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            <Btn variant="quiet" onClick={() => shift(-12)}>
              «年
            </Btn>
            <Btn variant="quiet" onClick={() => shift(-1)}>
              ‹月
            </Btn>
          </div>
          <div className="tnum text-[16px] text-gold">
            {view.year} 年 {view.month} 月
          </div>
          <div className="flex gap-1">
            <Btn variant="quiet" onClick={() => shift(1)}>
              月›
            </Btn>
            <Btn variant="quiet" onClick={() => shift(12)}>
              年»
            </Btn>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-7 text-center text-[11px] text-paper-dim">
          {WEEK.map((w) => (
            <div key={w} className="py-1">
              {w}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {cells.map((c) => {
            const isSel = ymd(c.date) === selectedStr;
            return (
              <button
                key={c.date.getTime()}
                type="button"
                onClick={() => onSelect(c.date)}
                className={`flex h-12 flex-col items-center justify-center rounded-md border transition active:scale-[0.96] ${
                  isSel
                    ? 'border-gold bg-gold/15'
                    : c.isToday
                      ? 'border-gold-dim/70 bg-ink-3'
                      : 'border-transparent'
                } ${c.inMonth ? '' : 'opacity-35'}`}
              >
                <span className="tnum text-[15px] leading-none">{c.day}</span>
                <span
                  className={`mt-1 max-w-full truncate px-0.5 text-[9px] leading-none ${
                    c.highlight ? 'text-gold' : 'text-paper-dim'
                  }`}
                >
                  {c.sub}
                </span>
              </button>
            );
          })}
        </div>
      </Section>

      <DayDetail
        info={info}
        right={
          <Btn variant="primary" onClick={() => onUseForCast(selected)}>
            以此日起卦
          </Btn>
        }
      />
    </>
  );
}

function LunarQuery({ onFound }: { onFound: (d: Date) => void }) {
  const [y, setY] = useState('');
  const [m, setM] = useState('');
  const [d, setD] = useState('');
  const [leap, setLeap] = useState(false);
  const [err, setErr] = useState('');

  const box =
    'tnum w-full rounded-lg border border-line bg-ink-3 px-2 py-1.5 text-center text-[13px] outline-none focus:border-gold-dim';

  function search() {
    const date = fromLunar(Number(y), Number(m), Number(d), leap);
    if (!date) {
      setErr('无此农历日期');
      return;
    }
    setErr('');
    onFound(date);
  }

  return (
    <div className="mb-3 rounded-lg bg-ink-3/60 p-2.5">
      <div className="flex items-end gap-1.5">
        <label className="min-w-0 flex-[1.4]">
          <span className="mb-1 block text-[11px] text-paper-dim">农历年</span>
          <input value={y} inputMode="numeric" onChange={(e) => setY(e.target.value.replace(/\D/g, ''))} className={box} />
        </label>
        <label className="min-w-0 flex-1">
          <span className="mb-1 block text-[11px] text-paper-dim">月</span>
          <input value={m} inputMode="numeric" onChange={(e) => setM(e.target.value.replace(/\D/g, ''))} className={box} />
        </label>
        <label className="min-w-0 flex-1">
          <span className="mb-1 block text-[11px] text-paper-dim">日</span>
          <input value={d} inputMode="numeric" onChange={(e) => setD(e.target.value.replace(/\D/g, ''))} className={box} />
        </label>
        <Btn variant={leap ? 'primary' : 'ghost'} onClick={() => setLeap(!leap)}>
          闰月
        </Btn>
        <Btn variant="primary" onClick={search}>
          查
        </Btn>
      </div>
      {err && <p className="mt-1.5 text-[12px] text-cinnabar">{err}</p>}
    </div>
  );
}
