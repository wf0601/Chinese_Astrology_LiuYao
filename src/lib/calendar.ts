/**
 * 万年历：基于 lunar-typescript 本地计算，公历/农历/干支/节气/宜忌，全程离线。
 */

import { Solar, Lunar } from 'lunar-typescript';
import type { DateGanZhi } from './hexagram';

/** 晚子时（23:00-24:00）换日流派：next = 算明天（六爻常用），same = 算当天 */
export type ZiShiMode = 'next' | 'same';

export interface JieQiInfo {
  name: string;
  ymd: string;
  /** 距今天数，负为已过 */
  days: number;
}

export interface DayInfo {
  ymd: string;
  year: number;
  month: number;
  day: number;
  weekCn: string;
  weekIndex: number;
  /** 农历：二〇二六年 六月 十七 */
  lunarYearCn: string;
  lunarMonthCn: string;
  lunarDayCn: string;
  lunarMonth: number;
  lunarDay: number;
  isLeapMonth: boolean;
  shengXiao: string;
  ganzhi: DateGanZhi;
  /** 当日节气名，无则 null */
  jieQi: string | null;
  prevJieQi: JieQiInfo;
  nextJieQi: JieQiInfo;
  /** 日旬空 */
  xunKong: string;
  naYin: string;
  chongSha: string;
  /** 二十八宿 / 建除 / 九星 */
  xiu: string;
  tianShen: string;
  tianShenLuck: string;
  nineStar: string;
  yi: string[];
  ji: string[];
  jiShen: string[];
  xiongSha: string[];
  caiPosition: string;
  xiPosition: string;
  fuPosition: string;
  festivals: string[];
  /** 八字四柱 */
  bazi: string[];
}

const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function solarOf(d: Date): Solar {
  return Solar.fromYmdHms(
    d.getFullYear(), d.getMonth() + 1, d.getDate(),
    d.getHours(), d.getMinutes(), d.getSeconds(),
  );
}

/** 取排盘所用四柱干支 */
export function ganZhiOf(d: Date, mode: ZiShiMode = 'next'): DateGanZhi {
  const lunar = solarOf(d).getLunar();
  return {
    yearGZ: lunar.getYearInGanZhiExact(),
    monthGZ: lunar.getMonthInGanZhiExact(),
    dayGZ: mode === 'next' ? lunar.getDayInGanZhiExact() : lunar.getDayInGanZhiExact2(),
    timeGZ: lunar.getTimeInGanZhi(),
  };
}

/** 时辰名，如「未时 13:00-15:00」 */
export function shiChenOf(d: Date): string {
  const h = d.getHours();
  const zhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const i = Math.floor(((h + 1) % 24) / 2);
  const start = (i * 2 + 23) % 24;
  const end = (start + 2) % 24;
  return `${zhi[i]}时 ${pad(start)}:00-${pad(end)}:00`;
}

export function dayInfo(d: Date, mode: ZiShiMode = 'next'): DayInfo {
  const solar = solarOf(d);
  const lunar = solar.getLunar();
  const prev = lunar.getPrevJieQi();
  const next = lunar.getNextJieQi();
  const todayJd = solar.getJulianDay();
  const bazi = lunar.getEightChar();

  const jq = lunar.getJieQi();

  return {
    ymd: solar.toYmd(),
    year: solar.getYear(),
    month: solar.getMonth(),
    day: solar.getDay(),
    weekCn: `星期${solar.getWeekInChinese()}`,
    weekIndex: solar.getWeek(),
    lunarYearCn: lunar.getYearInChinese(),
    lunarMonthCn: `${lunar.getMonth() < 0 ? '闰' : ''}${lunar.getMonthInChinese()}月`,
    lunarDayCn: lunar.getDayInChinese(),
    lunarMonth: Math.abs(lunar.getMonth()),
    lunarDay: lunar.getDay(),
    isLeapMonth: lunar.getMonth() < 0,
    shengXiao: lunar.getYearShengXiaoExact(),
    ganzhi: ganZhiOf(d, mode),
    jieQi: jq ? jq : null,
    prevJieQi: {
      name: prev.getName(),
      ymd: prev.getSolar().toYmd(),
      days: Math.round(prev.getSolar().getJulianDay() - todayJd),
    },
    nextJieQi: {
      name: next.getName(),
      ymd: next.getSolar().toYmd(),
      days: Math.round(next.getSolar().getJulianDay() - todayJd),
    },
    xunKong: mode === 'next' ? lunar.getDayXunKongExact() : lunar.getDayXunKongExact2(),
    naYin: lunar.getDayNaYin(),
    chongSha: `${lunar.getDayChongDesc()} 煞${lunar.getDaySha()}`,
    xiu: `${lunar.getXiu()}${lunar.getZheng()}${lunar.getAnimal()} ${lunar.getXiuLuck()}`,
    tianShen: lunar.getDayTianShen(),
    tianShenLuck: lunar.getDayTianShenLuck(),
    nineStar: lunar.getDayNineStar().toString(),
    yi: lunar.getDayYi(),
    ji: lunar.getDayJi(),
    jiShen: lunar.getDayJiShen(),
    xiongSha: lunar.getDayXiongSha(),
    caiPosition: lunar.getDayPositionCaiDesc(),
    xiPosition: lunar.getDayPositionXiDesc(),
    fuPosition: lunar.getDayPositionFuDesc(),
    festivals: [...solar.getFestivals(), ...lunar.getFestivals()],
    bazi: [
      `${bazi.getYear()}`,
      `${bazi.getMonth()}`,
      `${bazi.getDay()}`,
      `${bazi.getTime()}`,
    ],
  };
}

export interface MonthCell {
  date: Date;
  day: number;
  inMonth: boolean;
  isToday: boolean;
  /** 副标题：节气 / 节日 / 农历日 */
  sub: string;
  /** 副标题是否为重点（节气或节日） */
  highlight: boolean;
  lunarDayCn: string;
  isLunarFirst: boolean;
  jieQi: string | null;
  festival: string | null;
}

/** 生成某公历月的日历网格（含前后补白，周一起始为 false 时以周日起始） */
export function monthGrid(year: number, month: number, mondayFirst = true): MonthCell[] {
  const first = new Date(year, month - 1, 1);
  const offsetRaw = first.getDay(); // 0=周日
  const offset = mondayFirst ? (offsetRaw + 6) % 7 : offsetRaw;
  const start = new Date(year, month - 1, 1 - offset);
  const todayStr = ymd(new Date());

  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const solar = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const lunar = solar.getLunar();
    const jieQi = lunar.getJieQi() || null;
    const fests = [...solar.getFestivals(), ...lunar.getFestivals()];
    const festival = fests.length ? fests[0] : null;
    const isLunarFirst = lunar.getDay() === 1;
    const lunarDayCn = lunar.getDayInChinese();

    let sub = lunarDayCn;
    let highlight = false;
    if (jieQi) {
      sub = jieQi;
      highlight = true;
    } else if (festival) {
      sub = festival.length > 4 ? festival.slice(0, 4) : festival;
      highlight = true;
    } else if (isLunarFirst) {
      sub = `${lunar.getMonth() < 0 ? '闰' : ''}${lunar.getMonthInChinese()}月`;
    }

    return {
      date,
      day: date.getDate(),
      inMonth: date.getMonth() === month - 1,
      isToday: ymd(date) === todayStr,
      sub,
      highlight,
      lunarDayCn,
      isLunarFirst,
      jieQi,
      festival,
    };
  });
}

/** 某公历月内的节气列表 */
export function jieQiOfMonth(year: number, month: number): { name: string; day: number }[] {
  const out: { name: string; day: number }[] = [];
  const days = new Date(year, month, 0).getDate();
  for (let d = 1; d <= days; d++) {
    const jq = Solar.fromYmd(year, month, d).getLunar().getJieQi();
    if (jq) out.push({ name: jq, day: d });
  }
  return out;
}

/** 由农历反查公历，用于农历查询；日期不存在（如无此闰月）返回 null */
export function fromLunar(year: number, month: number, day: number, leap = false): Date | null {
  try {
    const m = leap ? -month : month;
    const s = Lunar.fromYmd(year, m, day).getSolar();
    // 往返校验：农历→公历→农历 须与所求一致，藉此排除不存在之日
    const back = s.getLunar();
    if (back.getYear() !== year || back.getMonth() !== m || back.getDay() !== day) return null;
    return new Date(s.getYear(), s.getMonth() - 1, s.getDay());
  } catch {
    return null;
  }
}
