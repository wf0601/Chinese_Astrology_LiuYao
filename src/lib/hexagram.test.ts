import { describe, it, expect } from 'vitest';
import {
  GUA_TABLE, TRIGRAMS, GUA_NAMES, type TrigramName,
} from './constants';
import {
  buildChart, naJia, codeOf, metaOf, xunKongOf, liuQinOf, type YaoInput,
} from './hexagram';
import { trigramFromNumber, assemble, tossOnce, castByNumbers } from './cast';

const yang = (moving = false): YaoInput => ({ yang: true, moving });
const yin = (moving = false): YaoInput => ({ yang: false, moving });

const DATE = { yearGZ: '丙午', monthGZ: '乙未', dayGZ: '乙巳', timeGZ: '癸未' };

/** 按下卦、上卦取卦码 */
const code = (lower: TrigramName, upper: TrigramName) =>
  TRIGRAMS[lower].code | (TRIGRAMS[upper].code << 3);

/** 由卦码组六爻，movingPos 为动爻位（0 为六爻皆静） */
const yaosOf = (c: number, movingPos = 0): YaoInput[] =>
  Array.from({ length: 6 }, (_, i) => ({
    yang: Boolean((c >> i) & 1),
    moving: i + 1 === movingPos,
  }));

describe('六十四卦表', () => {
  it('恰好 64 卦，且周易卦序 1..64 各一次', () => {
    expect(GUA_TABLE.size).toBe(64);
    const idx = [...GUA_TABLE.values()].map((g) => g.index).sort((a, b) => a - b);
    expect(idx).toEqual(Array.from({ length: 64 }, (_, i) => i + 1));
  });

  it('卦名表中 64 个名称互不重复', () => {
    const names = Object.values(GUA_NAMES).flatMap((row) => Object.values(row).map(([n]) => n));
    expect(new Set(names).size).toBe(64);
  });

  it('八宫各领八卦', () => {
    const byGong = new Map<string, number>();
    for (const g of GUA_TABLE.values()) byGong.set(g.gong, (byGong.get(g.gong) ?? 0) + 1);
    expect([...byGong.values()]).toEqual([8, 8, 8, 8, 8, 8, 8, 8]);
  });
});

describe('纳甲', () => {
  it('乾为天：甲子、甲寅、甲辰、壬午、壬申、壬戌', () => {
    const c = code('乾', '乾');
    const got = [1, 2, 3, 4, 5, 6].map((p) => { const { gan, zhi } = naJia(c, p); return gan + zhi; });
    expect(got).toEqual(['甲子', '甲寅', '甲辰', '壬午', '壬申', '壬戌']);
  });

  it('坤为地：乙未、乙巳、乙卯、癸丑、癸亥、癸酉', () => {
    const c = code('坤', '坤');
    const got = [1, 2, 3, 4, 5, 6].map((p) => { const { gan, zhi } = naJia(c, p); return gan + zhi; });
    expect(got).toEqual(['乙未', '乙巳', '乙卯', '癸丑', '癸亥', '癸酉']);
  });

  it('天风姤（下巽上乾）：辛丑、辛亥、辛酉、壬午、壬申、壬戌', () => {
    const c = code('巽', '乾');
    const got = [1, 2, 3, 4, 5, 6].map((p) => { const { gan, zhi } = naJia(c, p); return gan + zhi; });
    expect(got).toEqual(['辛丑', '辛亥', '辛酉', '壬午', '壬申', '壬戌']);
  });

  it('八纯卦纳支与京房本表一致', () => {
    const expected: Record<TrigramName, string[]> = {
      乾: ['子', '寅', '辰', '午', '申', '戌'],
      坎: ['寅', '辰', '午', '申', '戌', '子'],
      艮: ['辰', '午', '申', '戌', '子', '寅'],
      震: ['子', '寅', '辰', '午', '申', '戌'],
      巽: ['丑', '亥', '酉', '未', '巳', '卯'],
      离: ['卯', '丑', '亥', '酉', '未', '巳'],
      坤: ['未', '巳', '卯', '丑', '亥', '酉'],
      兑: ['巳', '未', '酉', '亥', '丑', '卯'],
    };
    for (const [name, zhis] of Object.entries(expected) as [TrigramName, string[]][]) {
      const c = code(name, name);
      expect([1, 2, 3, 4, 5, 6].map((p) => naJia(c, p).zhi)).toEqual(zhis);
    }
  });
});

describe('卦宫与世应', () => {
  it('乾宫八卦次序、世爻正确', () => {
    const cases: [TrigramName, TrigramName, string, number, string][] = [
      ['乾', '乾', '乾为天', 6, '本宫卦'],
      ['巽', '乾', '天风姤', 1, '一世卦'],
      ['艮', '乾', '天山遯', 2, '二世卦'],
      ['坤', '乾', '天地否', 3, '三世卦'],
      ['坤', '巽', '风地观', 4, '四世卦'],
      ['坤', '艮', '山地剥', 5, '五世卦'],
      ['坤', '离', '火地晋', 4, '游魂卦'],
      ['乾', '离', '火天大有', 3, '归魂卦'],
    ];
    for (const [lower, upper, name, shi, order] of cases) {
      const m = metaOf(code(lower, upper));
      expect(m.name).toBe(name);
      expect(m.gong).toBe('乾');
      expect(m.shi).toBe(shi);
      expect(m.order).toBe(order);
    }
  });

  it('坎宫八卦：节、屯、既济、革、丰、明夷、师', () => {
    const names = ['坎为水', '水泽节', '水雷屯', '水火既济', '泽火革', '雷火丰', '地火明夷', '地水师'];
    const got = [...GUA_TABLE.values()]
      .filter((g) => g.gong === '坎')
      .sort((a, b) => ['本宫卦', '一世卦', '二世卦', '三世卦', '四世卦', '五世卦', '游魂卦', '归魂卦']
        .indexOf(a.order) - ['本宫卦', '一世卦', '二世卦', '三世卦', '四世卦', '五世卦', '游魂卦', '归魂卦'].indexOf(b.order))
      .map((g) => g.name);
    expect(got).toEqual(names);
  });

  it('应爻与世爻相隔三位', () => {
    for (const g of GUA_TABLE.values()) {
      expect(Math.abs(g.shi - g.ying)).toBe(3);
    }
  });
});

describe('六亲', () => {
  it('乾宫属金，乾为天六亲为子孙、妻财、父母、官鬼、兄弟、父母', () => {
    const chart = buildChart([yang(), yang(), yang(), yang(), yang(), yang()], DATE);
    expect(chart.ben.name).toBe('乾为天');
    expect(chart.yaos.map((y) => y.liuqin)).toEqual(['子孙', '妻财', '父母', '官鬼', '兄弟', '父母']);
  });

  it('生克判定', () => {
    expect(liuQinOf('金', '金')).toBe('兄弟');
    expect(liuQinOf('金', '水')).toBe('子孙');
    expect(liuQinOf('金', '土')).toBe('父母');
    expect(liuQinOf('金', '木')).toBe('妻财');
    expect(liuQinOf('金', '火')).toBe('官鬼');
  });
});

describe('旬空', () => {
  it.each([
    ['甲子', ['戌', '亥']],
    ['乙巳', ['寅', '卯']],
    ['癸亥', ['子', '丑']],
    ['甲戌', ['申', '酉']],
    ['庚辰', ['申', '酉']],
    ['壬申', ['戌', '亥']],
  ])('%s 日空 %s', (gz, kong) => {
    expect(xunKongOf(gz as string)).toEqual(kong);
  });
});

describe('变卦', () => {
  it('乾为天初爻动，变天风姤', () => {
    const chart = buildChart([yang(true), yang(), yang(), yang(), yang(), yang()], DATE);
    expect(chart.bian?.name).toBe('天风姤');
    expect(chart.moving).toEqual([1]);
    // 甲子水 化 辛丑土：土克水，回头克
    expect(chart.yaos[0].changed?.gan).toBe('辛');
    expect(chart.yaos[0].changed?.zhi).toBe('丑');
    expect(chart.yaos[0].changed?.notes).toContain('回头克');
  });

  it('变爻六亲从本卦卦宫论', () => {
    const chart = buildChart([yang(true), yang(), yang(), yang(), yang(), yang()], DATE);
    // 本卦乾宫金，变出丑土 → 父母
    expect(chart.yaos[0].changed?.liuqin).toBe('父母');
  });

  it('变卦亦具卦宫、次序、世应：水风井初爻动变水天需（游魂卦）', () => {
    const chart = buildChart(yaosOf(code('巽', '坎'), 1), DATE);
    expect(chart.ben.name).toBe('水风井');
    expect(chart.bian).toMatchObject({
      name: '水天需',
      gong: '坤',
      gongWuXing: '土',
      order: '游魂卦',
      shi: 4,
      ying: 1,
      index: 5,
    });
  });

  it('天山遯初爻动变天火同人（归魂卦）', () => {
    const chart = buildChart(yaosOf(code('艮', '乾'), 1), DATE);
    expect(chart.ben.name).toBe('天山遯');
    expect(chart.bian).toMatchObject({ name: '天火同人', order: '归魂卦', shi: 3, ying: 6 });
  });

  it('无动爻则无变卦', () => {
    const chart = buildChart([yang(), yin(), yin(), yin(), yang(), yin()], DATE);
    expect(chart.bian).toBeNull();
    expect(chart.moving).toEqual([]);
  });
});

describe('伏神', () => {
  it('天风姤缺妻财，二爻伏甲寅木妻财，飞神辛亥水', () => {
    const chart = buildChart([yin(), yang(), yang(), yang(), yang(), yang()], DATE);
    expect(chart.ben.name).toBe('天风姤');
    const y2 = chart.yaos[1];
    expect(y2.gan + y2.zhi).toBe('辛亥');
    expect(y2.fushen).toEqual({ gan: '甲', zhi: '寅', wuxing: '木', liuqin: '妻财' });
    // 其余爻无伏神
    expect(chart.yaos.filter((y) => y.fushen).length).toBe(1);
  });

  it('八纯卦六亲俱全，无伏神', () => {
    const chart = buildChart([yang(), yang(), yang(), yang(), yang(), yang()], DATE);
    expect(chart.yaos.every((y) => !y.fushen)).toBe(true);
  });
});

describe('六神', () => {
  it('甲日自初爻起青龙', () => {
    const chart = buildChart(Array(6).fill(yang()), { ...DATE, dayGZ: '甲子' });
    expect(chart.yaos.map((y) => y.liushen))
      .toEqual(['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武']);
  });

  it('庚日自初爻起白虎', () => {
    const chart = buildChart(Array(6).fill(yang()), { ...DATE, dayGZ: '庚午' });
    expect(chart.yaos.map((y) => y.liushen))
      .toEqual(['白虎', '玄武', '青龙', '朱雀', '勾陈', '螣蛇']);
  });
});

describe('六冲卦 / 六合卦', () => {
  it('十大六冲卦 = 八纯卦 + 天雷无妄 + 雷天大壮', () => {
    const chong = [...GUA_TABLE.values()]
      .filter((g) => {
        const chart = buildChart(
          Array.from({ length: 6 }, (_, i) => ({ yang: Boolean((g.code >> i) & 1), moving: false })),
          DATE,
        );
        return chart.benLiuChong;
      })
      .map((g) => g.name)
      .sort();
    expect(chong).toEqual([
      '乾为天', '兑为泽', '坎为水', '坤为地', '天雷无妄',
      '巽为风', '震为雷', '艮为山', '离为火', '雷天大壮',
    ].sort());
  });

  it('六冲变六合：天雷无妄初爻动变天地否', () => {
    const chart = buildChart(yaosOf(code('震', '乾'), 1), DATE);
    expect(chart.ben.name).toBe('天雷无妄');
    expect(chart.bian?.name).toBe('天地否');
    expect(chart.benLiuChong).toBe(true);
    expect(chart.bianLiuHe).toBe(true);
    expect(chart.guaNotes).toContain('六冲变六合（冲中逢合）');
  });

  it('六合变六冲：地天泰四爻动变雷天大壮', () => {
    const chart = buildChart(yaosOf(code('乾', '坤'), 4), DATE);
    expect(chart.ben.name).toBe('地天泰');
    expect(chart.bian?.name).toBe('雷天大壮');
    expect(chart.benLiuHe).toBe(true);
    expect(chart.bianLiuChong).toBe(true);
    expect(chart.guaNotes).toContain('六合变六冲（合处逢冲）');
  });

  it('六合卦为六卦', () => {
    const he = [...GUA_TABLE.values()].filter((g) => {
      const chart = buildChart(
        Array.from({ length: 6 }, (_, i) => ({ yang: Boolean((g.code >> i) & 1), moving: false })),
        DATE,
      );
      return chart.benLiuHe;
    });
    expect(he.length).toBe(6);
  });
});

describe('互 / 错 / 综卦', () => {
  it('水雷屯：互山地剥', () => {
    const chart = buildChart([yang(), yin(), yin(), yin(), yang(), yin()], DATE);
    expect(chart.ben.name).toBe('水雷屯');
    expect(chart.hu.name).toBe('山地剥');
  });

  it('乾为天：错坤为地、综乾为天', () => {
    const chart = buildChart(Array(6).fill(yang()), DATE);
    expect(chart.cuo.name).toBe('坤为地');
    expect(chart.zong.name).toBe('乾为天');
  });

  it('天风姤之综卦为泽天夬', () => {
    const chart = buildChart([yin(), yang(), yang(), yang(), yang(), yang()], DATE);
    expect(chart.zong.name).toBe('泽天夬');
  });
});

describe('空破与日月', () => {
  it('乙巳日空寅卯、乙未月破丑', () => {
    const chart = buildChart(Array(6).fill(yang()), DATE);
    expect(chart.xunkong).toEqual(['寅', '卯']);
    expect(chart.yuepo).toBe('丑');
    // 乾为天二爻甲寅，逢空
    expect(chart.yaos[1].kong).toBe(true);
    expect(chart.yaos[0].kong).toBe(false);
  });

  it('日冲、临日辰标记', () => {
    const chart = buildChart(Array(6).fill(yang()), { ...DATE, dayGZ: '甲子' });
    expect(chart.yaos[0].linri).toBe(true);        // 初爻甲子 临日辰
    expect(chart.yaos[3].richong).toBe(true);      // 四爻壬午 冲子
  });
});

describe('起卦', () => {
  it('先天八卦数：1 乾 … 8 坤，逢 9 复始', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 16].map(trigramFromNumber))
      .toEqual(['乾', '兑', '离', '震', '巽', '坎', '艮', '坤', '乾', '坤']);
  });

  it('assemble 下震上坎为水雷屯，动爻在位', () => {
    const yaos = assemble('震', '坎', 5);
    expect(metaOf(codeOf(yaos)).name).toBe('水雷屯');
    expect(yaos.map((y) => y.moving)).toEqual([false, false, false, false, true, false]);
  });

  it('数字起卦 27 / 14 / 9 得火水未济，三爻动（英文说明所举之例）', () => {
    const d = castByNumbers(27, 14, 9);
    expect(d.upper).toBe('离');
    expect(d.lower).toBe('坎');
    expect(d.movingPos).toBe(3);
    expect(metaOf(codeOf(d.yaos)).name).toBe('火水未济');
  });

  it('摇卦：背数与爻象对应', () => {
    for (let i = 0; i < 300; i++) {
      const t = tossOnce();
      expect(t.backs).toBe(t.coins.filter(Boolean).length);
      if (t.backs === 3) expect(t.yao).toEqual({ yang: true, moving: true });
      if (t.backs === 2) expect(t.yao).toEqual({ yang: false, moving: false });
      if (t.backs === 1) expect(t.yao).toEqual({ yang: true, moving: false });
      if (t.backs === 0) expect(t.yao).toEqual({ yang: false, moving: true });
    }
  });
});
