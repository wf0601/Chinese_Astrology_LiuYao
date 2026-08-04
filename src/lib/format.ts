/** 卦盘转纯文本，便于复制到笔记或聊天中留存 */

import type { Chart } from './hexagram';
import type { DayInfo } from './calendar';
import { YAO_NAMES, type GuaMeta } from './constants';

const YANG = '▅▅▅▅▅';
const YIN = '▅▅　▅▅';

/** 卦名、卦宫、八宫次序、世应、卦序、冲合 */
function guaLine(label: string, m: GuaMeta, chong: boolean, he: boolean): string {
  const tags = [chong ? '六冲卦' : '', he ? '六合卦' : ''].filter(Boolean).join('　');
  return `${label} ${m.name}（${m.gong}宫${m.gongWuXing}）${m.order}　世${YAO_NAMES[m.shi - 1]}　应${YAO_NAMES[m.ying - 1]}　周易第${m.index}卦${tags && `　${tags}`}`;
}

export function chartToText(chart: Chart, info: DayInfo, question = ''): string {
  const { ben, bian, date } = chart;
  const head = [
    question.trim() ? `所占：${question.trim()}` : '',
    `${info.year}年${info.month}月${info.day}日 ${info.weekCn}　农历${info.lunarYearCn}年${info.lunarMonthCn}${info.lunarDayCn}`,
    `${date.yearGZ}年 ${date.monthGZ}月 ${date.dayGZ}日 ${date.timeGZ}时　旬空${chart.xunkong.join('')}`,
    guaLine('本卦', ben, chart.benLiuChong, chart.benLiuHe),
    bian ? guaLine('变卦', bian, chart.bianLiuChong, chart.bianLiuHe) : '',
  ].filter(Boolean);

  const body = [...chart.yaos].reverse().map((y) => {
    const fu = y.fushen ? `${y.fushen.liuqin}${y.fushen.gan}${y.fushen.zhi}${y.fushen.wuxing}` : '';
    const marks = [
      y.kong ? '空' : '',
      y.yuepo ? '破' : '',
      y.linri ? '日' : '',
      y.linyue ? '月' : '',
    ]
      .filter(Boolean)
      .join('');
    const mark = y.moving ? (y.yang ? '○' : '×') : '　';
    const shiYing = y.isShi ? '世' : y.isYing ? '应' : '　';
    const changed = y.changed
      ? `→ ${y.changed.liuqin}${y.changed.gan}${y.changed.zhi}${y.changed.wuxing}${
          y.changed.notes.length ? `（${y.changed.notes.join('、')}）` : ''
        }`
      : '';
    return [
      y.liushen,
      fu ? `[${fu}]` : '',
      `${y.liuqin}${y.gan}${y.zhi}${y.wuxing}${marks && `(${marks})`}`,
      y.yang ? YANG : YIN,
      mark,
      shiYing,
      changed,
    ]
      .filter(Boolean)
      .join(' ');
  });

  const tail = [
    ...chart.guaNotes,
    `互卦${chart.hu.name}　错卦${chart.cuo.name}　综卦${chart.zong.name}`,
  ].filter(Boolean);

  return [...head, '', ...body, '', ...tail].join('\n');
}
