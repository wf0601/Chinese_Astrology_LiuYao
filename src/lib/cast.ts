/**
 * 起卦：铜钱摇卦、手动点爻、时间起卦、数字起卦。
 * 随机数取自 crypto.getRandomValues，本地生成，不联网。
 */

import { TRIGRAMS, type TrigramName } from './constants';
import type { YaoInput } from './hexagram';
import type { ZiShiMode } from './calendar';
import { Solar } from 'lunar-typescript';

export type CastMethod = 'coin' | 'manual' | 'time' | 'number';

/** 一次起卦的全部输入，满六爻即可装卦 */
export interface CastDraft {
  method: CastMethod;
  /** 所占何事 */
  question: string;
  /** 起卦时间，决定四柱干支 */
  time: Date;
  ziMode: ZiShiMode;
  /** 已定之爻，自初爻起；不足六爻为进行中 */
  yaos: YaoInput[];
  /** 推演算式（时间 / 数字起卦） */
  steps: string[];
}

export const CAST_METHOD_LABEL: Record<CastMethod, string> = {
  coin: '铜钱摇卦',
  manual: '手动点爻',
  time: '时间起卦',
  number: '数字起卦',
};

/** 一次摇卦的三枚铜钱结果，true = 背（阳面） */
export interface CoinToss {
  coins: [boolean, boolean, boolean];
  /** 背面数：3 老阳、2 少阴、1 少阳、0 老阴 */
  backs: number;
  yao: YaoInput;
}

function randomBits(n: number): boolean[] {
  const buf = new Uint8Array(n);
  crypto.getRandomValues(buf);
  return Array.from(buf, (b) => (b & 1) === 1);
}

/**
 * 摇一爻：三枚铜钱，字为阴、背为阳。
 * 三背为老阳（动），两背为少阴，一背为少阳，无背为老阴（动）。
 */
export function tossOnce(): CoinToss {
  const [a, b, c] = randomBits(3);
  const coins: [boolean, boolean, boolean] = [a, b, c];
  const backs = coins.filter(Boolean).length;
  const yao: YaoInput =
    backs === 3 ? { yang: true, moving: true }
    : backs === 2 ? { yang: false, moving: false }
    : backs === 1 ? { yang: true, moving: false }
    : { yang: false, moving: true };
  return { coins, backs, yao };
}

/** 摇满六爻（自初爻至六爻） */
export function tossSix(): CoinToss[] {
  return Array.from({ length: 6 }, () => tossOnce());
}

export const BACKS_LABEL: Record<number, string> = {
  3: '三背 · 老阳（○动）',
  2: '两背 · 少阴',
  1: '一背 · 少阳',
  0: '无背 · 老阴（×动）',
};

// ---------------------------------------------------------------------------
// 先天八卦数起卦（时间 / 数字）
// ---------------------------------------------------------------------------

/** 先天八卦数：乾1 兑2 离3 震4 巽5 坎6 艮7 坤8 */
export const XIANTIAN_NUM: TrigramName[] = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

/** 数字取卦：n mod 8，余 0 作 8（即坤） */
export function trigramFromNumber(n: number): TrigramName {
  const r = ((Math.abs(Math.trunc(n)) - 1) % 8 + 8) % 8;
  return XIANTIAN_NUM[r];
}

/** 由上下卦与动爻位组成六爻 */
export function assemble(lower: TrigramName, upper: TrigramName, movingPos: number): YaoInput[] {
  const lc = TRIGRAMS[lower].code;
  const uc = TRIGRAMS[upper].code;
  const code = lc | (uc << 3);
  return Array.from({ length: 6 }, (_, i) => ({
    yang: Boolean((code >> i) & 1),
    moving: i + 1 === movingPos,
  }));
}

export interface DerivedCast {
  lower: TrigramName;
  upper: TrigramName;
  movingPos: number;
  yaos: YaoInput[];
  /** 推演算式，便于核对 */
  steps: string[];
}

/**
 * 时间起卦（梅花易数法）：
 * 上卦 =（年支数 + 农历月 + 农历日）÷8 取余
 * 下卦 =（年支数 + 农历月 + 农历日 + 时辰数）÷8 取余
 * 动爻 = 上式总数 ÷6 取余
 */
export function castByTime(d: Date): DerivedCast {
  const solar = Solar.fromYmdHms(
    d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), 0,
  );
  const lunar = solar.getLunar();
  const zhiList = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const yearZhi = lunar.getYearZhiExact();
  const yearNum = zhiList.indexOf(yearZhi) + 1;
  const monthNum = Math.abs(lunar.getMonth());
  const dayNum = lunar.getDay();
  const timeNum = zhiList.indexOf(lunar.getTimeZhi()) + 1;

  const upperSum = yearNum + monthNum + dayNum;
  const lowerSum = upperSum + timeNum;
  const upper = trigramFromNumber(upperSum);
  const lower = trigramFromNumber(lowerSum);
  const movingPos = ((lowerSum - 1) % 6) + 1;

  return {
    lower,
    upper,
    movingPos,
    yaos: assemble(lower, upper, movingPos),
    steps: [
      `年支 ${yearZhi}=${yearNum}，农历${monthNum}月=${monthNum}，${dayNum}日=${dayNum}，${lunar.getTimeZhi()}时=${timeNum}`,
      `上卦 (${yearNum}+${monthNum}+${dayNum})=${upperSum} ÷8 余${upperSum % 8 || 8} → ${upper}`,
      `下卦 ${upperSum}+${timeNum}=${lowerSum} ÷8 余${lowerSum % 8 || 8} → ${lower}`,
      `动爻 ${lowerSum} ÷6 余${lowerSum % 6 || 6} → 第${movingPos}爻`,
    ],
  };
}

/** 数字起卦：三数分取上卦、下卦、动爻 */
export function castByNumbers(a: number, b: number, c: number): DerivedCast {
  const upper = trigramFromNumber(a);
  const lower = trigramFromNumber(b);
  const movingPos = ((Math.abs(Math.trunc(c)) - 1) % 6 + 6) % 6 + 1;
  return {
    lower,
    upper,
    movingPos,
    yaos: assemble(lower, upper, movingPos),
    steps: [
      `上卦 ${a} ÷8 余${a % 8 || 8} → ${upper}`,
      `下卦 ${b} ÷8 余${b % 8 || 8} → ${lower}`,
      `动爻 ${c} ÷6 余${c % 6 || 6} → 第${movingPos}爻`,
    ],
  };
}
