import { describe, it, expect } from 'vitest';
import {
  dayInfo,
  fromLunar,
  ganZhiOf,
  jieQiOfMonth,
  monthGrid,
  shiChenOf,
  ymd,
} from './calendar';

/** 2026-07-30 12:00　农历六月十七　乙巳日 */
const D = new Date(2026, 6, 30, 12, 0, 0);

describe('四柱干支', () => {
  it('2026-07-30 午时为 丙午年 乙未月 乙巳日 壬午时', () => {
    expect(ganZhiOf(D)).toEqual({
      yearGZ: '丙午',
      monthGZ: '乙未',
      dayGZ: '乙巳',
      timeGZ: '壬午',
    });
  });

  it('晚子时两流派：日柱算明日 / 算当日', () => {
    const late = new Date(2026, 6, 30, 23, 30, 0);
    expect(ganZhiOf(late, 'next').dayGZ).toBe('丙午');
    expect(ganZhiOf(late, 'same').dayGZ).toBe('乙巳');
    expect(ganZhiOf(late).timeGZ).toBe('戊子');
  });
});

describe('时辰', () => {
  it.each([
    [12, '午时 11:00-13:00'],
    [23, '子时 23:00-01:00'],
    [0, '子时 23:00-01:00'],
    [7, '辰时 07:00-09:00'],
  ])('%s 时', (h, want) => {
    expect(shiChenOf(new Date(2026, 6, 30, h, 0, 0))).toBe(want);
  });
});

describe('日详', () => {
  const info = dayInfo(D);

  it('公历农历对应', () => {
    expect(info.ymd).toBe('2026-07-30');
    expect(info.weekCn).toBe('星期四');
    expect(info.lunarMonthCn).toBe('六月');
    expect(info.lunarDayCn).toBe('十七');
    expect(info.shengXiao).toBe('马');
  });

  it('旬空与节气', () => {
    expect(info.xunKong).toBe('寅卯');
    expect(info.prevJieQi).toMatchObject({ name: '大暑', ymd: '2026-07-23', days: -7 });
    expect(info.nextJieQi).toMatchObject({ name: '立秋', ymd: '2026-08-07', days: 8 });
    expect(info.jieQi).toBeNull();
  });
});

describe('月视图', () => {
  const cells = monthGrid(2026, 7);

  it('六周四十二格，周一起始', () => {
    expect(cells).toHaveLength(42);
    expect(ymd(cells[0].date)).toBe('2026-06-29');
    expect(cells.filter((c) => c.inMonth)).toHaveLength(31);
  });

  it('节气与节日居副标题且标重点', () => {
    const xiaoShu = cells.find((c) => c.inMonth && c.day === 7);
    expect(xiaoShu).toMatchObject({ sub: '小暑', highlight: true });
    const first = cells.find((c) => c.inMonth && c.day === 1);
    expect(first?.highlight).toBe(true); // 建党节
  });

  it('本月节气', () => {
    expect(jieQiOfMonth(2026, 7)).toEqual([
      { name: '小暑', day: 7 },
      { name: '大暑', day: 23 },
    ]);
  });
});

describe('农历反查', () => {
  it('2024 年正月初一为 2024-02-10', () => {
    expect(ymd(fromLunar(2024, 1, 1)!)).toBe('2024-02-10');
  });

  it('2023 年闰二月初一为 2023-03-22', () => {
    expect(ymd(fromLunar(2023, 2, 1, true)!)).toBe('2023-03-22');
  });

  it('无此闰月者返回 null', () => {
    expect(fromLunar(2024, 2, 1, true)).toBeNull();
  });
});
