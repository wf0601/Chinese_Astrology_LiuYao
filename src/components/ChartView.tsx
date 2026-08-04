/** 卦盘：六神、伏神、六亲纳甲、爻象、世应、变爻，并列日月旬空与卦象提示 */

import { chongOf, type Chart, type YaoDetail } from '../lib/hexagram';
import { YAO_NAMES, type Gan, type GuaMeta, type Zhi } from '../lib/constants';
import type { DayInfo } from '../lib/calendar';
import { shiChenOf } from '../lib/calendar';
import { LIUQIN_COLOR, LIUSHEN_COLOR, WUXING_COLOR } from '../lib/theme';
import { Mark, Section, type Tone } from './ui';
import { YaoBar, YaoMark } from './YaoBar';

/** 神煞简称，省版面 */
const SHENSHA_SHORT: Record<string, string> = {
  驿马: '马',
  桃花: '花',
  贵人: '贵',
  羊刃: '刃',
};

function marksOf(y: YaoDetail): { t: string; tone: Tone; title: string }[] {
  const out: { t: string; tone: Tone; title: string }[] = [];
  if (y.kong) out.push({ t: '空', tone: 'gold', title: '旬空' });
  if (y.yuepo) out.push({ t: '破', tone: 'red', title: '月破' });
  if (y.richong) out.push({ t: '冲', tone: 'red', title: '日辰相冲' });
  if (y.linri) out.push({ t: '日', tone: 'blue', title: '临日辰' });
  if (y.linyue) out.push({ t: '月', tone: 'blue', title: '临月建' });
  for (const s of y.shensha) out.push({ t: SHENSHA_SHORT[s] ?? s, tone: 'dim', title: s });
  return out;
}

/** 一卦之要：卦名、卦宫五行、八宫次序（游魂归魂几世卦）、世应、卦序、六冲六合 */
function GuaLine({
  label,
  meta,
  liuChong,
  liuHe,
}: {
  label: string;
  meta: GuaMeta;
  liuChong: boolean;
  liuHe: boolean;
}) {
  const notable = meta.order === '游魂卦' || meta.order === '归魂卦' || meta.order === '本宫卦';
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="w-7 shrink-0 text-[11px] text-paper-dim">{label}</span>
        <span className="text-[15px]">{meta.name}</span>
        <span className="text-[12px] text-paper-dim">
          {meta.gong}宫
          <span className={WUXING_COLOR[meta.gongWuXing]}>{meta.gongWuXing}</span>
        </span>
        {liuChong && <Mark tone="red">六冲卦</Mark>}
        {liuHe && <Mark tone="jade">六合卦</Mark>}
      </div>
      <div className="mt-0.5 flex flex-wrap gap-x-2.5 pl-9 text-[11px] text-paper-dim">
        <span className={notable ? 'text-gold' : ''}>{meta.order}</span>
        <span>世 {YAO_NAMES[meta.shi - 1]}</span>
        <span>应 {YAO_NAMES[meta.ying - 1]}</span>
        <span>周易第{meta.index}卦</span>
      </div>
    </div>
  );
}

function GanZhi({ gan, zhi, wuxing }: { gan: Gan; zhi: Zhi; wuxing: string }) {
  return (
    <span className="tnum">
      {gan}
      {zhi}
      <span className={WUXING_COLOR[wuxing as keyof typeof WUXING_COLOR]}>{wuxing}</span>
    </span>
  );
}

export function ChartView({ chart, info, time }: { chart: Chart; info: DayInfo; time: Date }) {
  const { ben, bian, date } = chart;
  const dayZhi = date.dayGZ[1] as Zhi;
  const hasFu = chart.yaos.some((y) => y.fushen);
  const rows = [...chart.yaos].reverse();

  return (
    <>
      <Section title="卦盘">
        {/* 时空 */}
        <div className="mb-1 flex flex-wrap justify-between gap-x-3 text-[11px] text-paper-dim">
          <span>
            {info.year}年{info.month}月{info.day}日 {info.weekCn} {shiChenOf(time)}
          </span>
          <span>
            {info.lunarYearCn}年{info.lunarMonthCn}
            {info.lunarDayCn}
          </span>
        </div>
        <div className="tnum text-[16px] tracking-wide text-gold">
          {date.yearGZ}年 {date.monthGZ}月 {date.dayGZ}日 {date.timeGZ}时
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-paper-dim">
          <span>
            旬空 <span className="text-gold">{chart.xunkong.join('')}</span>
          </span>
          <span>
            月破 <span className="text-cinnabar">{chart.yuepo}</span>
          </span>
          <span>
            日冲 <span className="text-cinnabar">{chongOf(dayZhi)}</span>
          </span>
        </div>

        {/* 本卦 / 变卦 各列卦宫次序、世应、卦序、冲合 */}
        <div className="mt-2.5 space-y-2 border-t border-line pt-2.5">
          <GuaLine label="本卦" meta={ben} liuChong={chart.benLiuChong} liuHe={chart.benLiuHe} />
          {bian && (
            <GuaLine
              label="变卦"
              meta={bian}
              liuChong={chart.bianLiuChong}
              liuHe={chart.bianLiuHe}
            />
          )}
        </div>

        {/* 六爻 */}
        <div className="-mx-1 mt-3 overflow-x-auto">
          <table className="w-full border-separate border-spacing-x-[3px] border-spacing-y-1.5">
            <thead>
              <tr className="text-[10px] text-paper-dim">
                <th className="font-normal"></th>
                <th className="font-normal">六神</th>
                {hasFu && <th className="text-left font-normal">伏神</th>}
                <th className="text-left font-normal">本卦</th>
                <th className="font-normal"></th>
                <th className="font-normal"></th>
                <th className="text-left font-normal">{bian ? '变卦' : ''}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((y) => (
                <tr key={y.pos} className="align-middle whitespace-nowrap">
                  <td className="text-[10px] text-paper-dim">{YAO_NAMES[y.pos - 1][0]}</td>
                  <td className={`text-[12px] ${LIUSHEN_COLOR[y.liushen]}`}>{y.liushen}</td>
                  {hasFu && (
                    <td className="text-[11px] text-paper-dim">
                      {y.fushen && (
                        <span>
                          <span className={LIUQIN_COLOR[y.fushen.liuqin]}>{y.fushen.liuqin}</span>
                          <GanZhi
                            gan={y.fushen.gan}
                            zhi={y.fushen.zhi}
                            wuxing={y.fushen.wuxing}
                          />
                        </span>
                      )}
                    </td>
                  )}
                  <td className="text-[12.5px]">
                    <span className={LIUQIN_COLOR[y.liuqin]}>{y.liuqin}</span>{' '}
                    <GanZhi gan={y.gan} zhi={y.zhi} wuxing={y.wuxing} />
                    <span className="ml-0.5 inline-flex gap-0.5">
                      {marksOf(y).map((m) => (
                        <Mark key={m.t} tone={m.tone} title={m.title}>
                          {m.t}
                        </Mark>
                      ))}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-0.5">
                      <YaoBar yao={y} width={hasFu ? 38 : 46} />
                      <YaoMark yao={y} />
                    </div>
                  </td>
                  <td className="text-[12px]">
                    {y.isShi && <span className="text-gold">世</span>}
                    {y.isYing && <span className="text-azure">应</span>}
                  </td>
                  <td className="text-[11px]">
                    {y.changed && (
                      <span className="text-paper-dim">
                        <span className={LIUQIN_COLOR[y.changed.liuqin]}>{y.changed.liuqin}</span>
                        <GanZhi
                          gan={y.changed.gan}
                          zhi={y.changed.zhi}
                          wuxing={y.changed.wuxing}
                        />
                        {y.changed.kong && <Mark tone="gold">空</Mark>}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-2 text-[10px] leading-relaxed text-paper-dim/80">
          标记　空＝旬空　破＝月破　冲＝日辰相冲　日＝临日辰　月＝临月建　马＝驿马　花＝桃花　贵＝天乙贵人　刃＝羊刃
        </p>
      </Section>

      {/* 动爻与提示 */}
      {(chart.moving.length > 0 || chart.guaNotes.length > 0 || hasFu) && (
        <Section title="卦象">
          <div className="space-y-1.5 text-[13px] leading-relaxed">
            {chart.moving.length === 0 && <p className="text-paper-dim">六爻安静，无动爻。</p>}
            {chart.moving.map((p) => {
              const y = chart.yaos[p - 1];
              const c = y.changed!;
              return (
                <p key={p}>
                  <span className="text-paper-dim">{YAO_NAMES[p - 1]}动　</span>
                  <span className={LIUQIN_COLOR[y.liuqin]}>{y.liuqin}</span>
                  <GanZhi gan={y.gan} zhi={y.zhi} wuxing={y.wuxing} />
                  <span className="text-paper-dim"> 化 </span>
                  <span className={LIUQIN_COLOR[c.liuqin]}>{c.liuqin}</span>
                  <GanZhi gan={c.gan} zhi={c.zhi} wuxing={c.wuxing} />
                  {c.notes.length > 0 && (
                    <span className="ml-1 inline-flex gap-1">
                      {c.notes.map((n) => (
                        <Mark key={n} tone="gold">
                          {n}
                        </Mark>
                      ))}
                    </span>
                  )}
                </p>
              );
            })}
            {chart.yaos
              .filter((y) => y.fushen)
              .map((y) => (
                <p key={`fu-${y.pos}`} className="text-paper-dim">
                  {YAO_NAMES[y.pos - 1]}
                  <span className={LIUQIN_COLOR[y.fushen!.liuqin]}>{y.fushen!.liuqin}</span>
                  <GanZhi gan={y.fushen!.gan} zhi={y.fushen!.zhi} wuxing={y.fushen!.wuxing} />
                  伏于飞神
                  <GanZhi gan={y.gan} zhi={y.zhi} wuxing={y.wuxing} />之下
                </p>
              ))}
            {chart.guaNotes.map((n) => (
              <p key={n} className="text-cinnabar">
                {n}
              </p>
            ))}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-2.5 text-[12px] text-paper-dim">
            <span>互卦 {chart.hu.name}</span>
            <span>错卦 {chart.cuo.name}</span>
            <span>综卦 {chart.zong.name}</span>
          </div>
        </Section>
      )}
    </>
  );
}
