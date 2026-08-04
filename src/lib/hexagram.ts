/**
 * 六爻装卦引擎：由六爻阴阳动静 + 日月干支，推出完整卦盘。
 * 纯函数、无副作用、无网络依赖。
 */

import {
  GAN, ZHI, ZHI_WUXING, SHENG, KE, SHENG_BY, KE_BY, LIU_SHEN, LIU_SHEN_START,
  TRIGRAMS, TRIGRAM_BY_CODE, GUA_TABLE, GONG_PURE_CODE,
  YI_MA, TAO_HUA, TIAN_YI, YANG_REN,
  type Gan, type Zhi, type WuXing, type LiuQin, type LiuShen,
  type GuaMeta, type Trigram, type TrigramName,
} from './constants';

// ---------------------------------------------------------------------------
// 输入 / 输出类型
// ---------------------------------------------------------------------------

/** 一爻：阳/阴 + 是否动爻 */
export interface YaoInput {
  yang: boolean;
  moving: boolean;
}

/** 铜钱摇卦的四种爻象 */
export type YaoSymbol = '老阳' | '少阳' | '少阴' | '老阴';

/** 变爻信息（仅动爻有） */
export interface ChangedYao {
  yang: boolean;
  gan: Gan;
  zhi: Zhi;
  wuxing: WuXing;
  /** 变爻六亲仍以本卦卦宫论 */
  liuqin: LiuQin;
  kong: boolean;
  /** 变爻对本爻的作用：回头生 / 回头克 / 化进神 / 化退神 等 */
  notes: string[];
}

/** 伏神 */
export interface FuShen {
  zhi: Zhi;
  gan: Gan;
  wuxing: WuXing;
  liuqin: LiuQin;
}

/** 单爻完整信息 */
export interface YaoDetail {
  /** 爻位 1..6（初爻为 1） */
  pos: number;
  yang: boolean;
  moving: boolean;
  symbol: YaoSymbol;
  gan: Gan;
  zhi: Zhi;
  wuxing: WuXing;
  liuqin: LiuQin;
  liushen: LiuShen;
  isShi: boolean;
  isYing: boolean;
  /** 旬空（值日旬之空亡） */
  kong: boolean;
  /** 月破：与月建地支相冲 */
  yuepo: boolean;
  /** 日冲：与日辰地支相冲（静爻可作暗动参看） */
  richong: boolean;
  /** 与日辰相同（临日辰） */
  linri: boolean;
  /** 与月建相同（临月建） */
  linyue: boolean;
  /** 月建对此爻五行的作用 */
  yueRelation: Relation;
  /** 日辰对此爻五行的作用 */
  riRelation: Relation;
  /** 神煞标签 */
  shensha: string[];
  changed?: ChangedYao;
  fushen?: FuShen;
  /** 伏神所伏之飞神即本爻，此字段标记本爻是否为飞神 */
  isFeiShen: boolean;
}

export type Relation = '生' | '克' | '同' | '被生' | '被克';

/** 排盘所依据的时间干支 */
export interface DateGanZhi {
  yearGZ: string;
  monthGZ: string;
  dayGZ: string;
  timeGZ: string;
}

/** 完整卦盘 */
export interface Chart {
  /** 本卦 */
  ben: GuaMeta;
  /** 变卦（无动爻时为 null） */
  bian: GuaMeta | null;
  /** 互卦 */
  hu: GuaMeta;
  /** 错卦 */
  cuo: GuaMeta;
  /** 综卦 */
  zong: GuaMeta;
  /** 六爻详情，index 0 为初爻 */
  yaos: YaoDetail[];
  /** 动爻位（1..6） */
  moving: number[];
  /** 日旬空两支 */
  xunkong: [Zhi, Zhi];
  /** 月破之支 */
  yuepo: Zhi;
  /** 本卦是否六冲卦 / 六合卦 */
  benLiuChong: boolean;
  benLiuHe: boolean;
  bianLiuChong: boolean;
  bianLiuHe: boolean;
  /** 卦级反吟伏吟提示 */
  guaNotes: string[];
  date: DateGanZhi;
}

// ---------------------------------------------------------------------------
// 基础工具
// ---------------------------------------------------------------------------

const zhiIdx = (z: Zhi) => ZHI.indexOf(z);

/** a 对 b 的五行关系 */
export function relationOf(a: WuXing, b: WuXing): Relation {
  if (a === b) return '同';
  if (SHENG[a] === b) return '生';
  if (KE[a] === b) return '克';
  if (SHENG[b] === a) return '被生';
  return '被克';
}

/** 六亲：以卦宫五行为「我」 */
export function liuQinOf(gong: WuXing, yao: WuXing): LiuQin {
  if (gong === yao) return '兄弟';
  if (SHENG[gong] === yao) return '子孙';
  if (SHENG[yao] === gong) return '父母';
  if (KE[gong] === yao) return '妻财';
  return '官鬼';
}

/** 地支相冲 */
export const isChong = (a: Zhi, b: Zhi) => Math.abs(zhiIdx(a) - zhiIdx(b)) === 6;

/** 地支六合 */
export const isHe = (a: Zhi, b: Zhi) => {
  const s = zhiIdx(a) + zhiIdx(b);
  return s === 1 || s === 13;
};

/** 相冲之支 */
export const chongOf = (z: Zhi): Zhi => ZHI[(zhiIdx(z) + 6) % 12];

/** 由日干支求旬空二支 */
export function xunKongOf(dayGZ: string): [Zhi, Zhi] {
  const gan = dayGZ[0] as Gan;
  const zhi = dayGZ[1] as Zhi;
  const gi = GAN.indexOf(gan);
  const zi = zhiIdx(zhi);
  // 旬首地支 = 当前地支回退天干序数
  const head = ((zi - gi) % 12 + 12) % 12;
  return [ZHI[(head + 10) % 12], ZHI[(head + 11) % 12]];
}

/** 进神组：寅→卯、巳→午、申→酉、亥→子，土局丑→辰→未→戌→丑 */
const JIN_SHEN: Partial<Record<Zhi, Zhi>> = {
  寅: '卯', 巳: '午', 申: '酉', 亥: '子',
  丑: '辰', 辰: '未', 未: '戌', 戌: '丑',
};

// ---------------------------------------------------------------------------
// 卦码 / 卦象
// ---------------------------------------------------------------------------

/** 六爻数组 -> 六位二进制（初爻为 bit0） */
export function codeOf(yaos: Pick<YaoInput, 'yang'>[]): number {
  return yaos.reduce((acc, y, i) => acc | ((y.yang ? 1 : 0) << i), 0);
}

/** 二进制 -> 六爻阴阳数组 */
export function yaosOfCode(code: number): boolean[] {
  return Array.from({ length: 6 }, (_, i) => Boolean((code >> i) & 1));
}

export function metaOf(code: number): GuaMeta {
  const m = GUA_TABLE.get(code);
  if (!m) throw new Error(`未知卦码：${code}`);
  return m;
}

function lowerTrigram(code: number): Trigram {
  return TRIGRAM_BY_CODE[code & 0b111];
}
function upperTrigram(code: number): Trigram {
  return TRIGRAM_BY_CODE[(code >> 3) & 0b111];
}

/** 纳甲：取某卦第 pos 爻（1..6）之干支 */
export function naJia(code: number, pos: number): { gan: Gan; zhi: Zhi } {
  const inner = pos <= 3;
  const t = inner ? lowerTrigram(code) : upperTrigram(code);
  const i = inner ? pos - 1 : pos - 4;
  return inner
    ? { gan: t.innerGan, zhi: t.innerZhi[i] }
    : { gan: t.outerGan, zhi: t.outerZhi[i] };
}

/** 互卦：取本卦二三四爻为下卦、三四五爻为上卦 */
function huCode(code: number): number {
  const b = yaosOfCode(code);
  const lower = (b[1] ? 1 : 0) | (b[2] ? 2 : 0) | (b[3] ? 4 : 0);
  const upper = (b[2] ? 1 : 0) | (b[3] ? 2 : 0) | (b[4] ? 4 : 0);
  return lower | (upper << 3);
}

/** 错卦：六爻全变 */
const cuoCode = (code: number) => ~code & 0b111111;

/** 综卦：六爻倒转 */
function zongCode(code: number): number {
  const b = yaosOfCode(code).reverse();
  return b.reduce((acc, v, i) => acc | ((v ? 1 : 0) << i), 0);
}

/** 是否六冲卦：初四、二五、三六 三组纳支皆相冲 */
function isLiuChongGua(code: number): boolean {
  return [0, 1, 2].every((i) => isChong(naJia(code, i + 1).zhi, naJia(code, i + 4).zhi));
}

/** 是否六合卦：初四、二五、三六 三组纳支皆相合 */
function isLiuHeGua(code: number): boolean {
  return [0, 1, 2].every((i) => isHe(naJia(code, i + 1).zhi, naJia(code, i + 4).zhi));
}

// ---------------------------------------------------------------------------
// 伏神
// ---------------------------------------------------------------------------

/** 卦中所缺六亲，自本宫首卦同爻位取伏神 */
function findFuShen(ben: GuaMeta): Map<number, FuShen> {
  const present = new Set<LiuQin>();
  for (let pos = 1; pos <= 6; pos++) {
    present.add(liuQinOf(ben.gongWuXing, ZHI_WUXING[naJia(ben.code, pos).zhi]));
  }
  const missing = (['父母', '兄弟', '子孙', '妻财', '官鬼'] as LiuQin[]).filter((q) => !present.has(q));
  const out = new Map<number, FuShen>();
  if (missing.length === 0) return out;

  const pureCode = GONG_PURE_CODE[ben.gong];
  for (let pos = 1; pos <= 6; pos++) {
    const { gan, zhi } = naJia(pureCode, pos);
    const wuxing = ZHI_WUXING[zhi];
    const liuqin = liuQinOf(ben.gongWuXing, wuxing);
    if (missing.includes(liuqin) && !out.has(pos)) {
      out.set(pos, { gan, zhi, wuxing, liuqin });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// 主装卦函数
// ---------------------------------------------------------------------------

export function symbolOf(y: YaoInput): YaoSymbol {
  if (y.yang) return y.moving ? '老阳' : '少阳';
  return y.moving ? '老阴' : '少阴';
}

export function buildChart(input: YaoInput[], date: DateGanZhi): Chart {
  if (input.length !== 6) throw new Error('需六爻');

  const benCode = codeOf(input);
  const ben = metaOf(benCode);
  const moving = input.map((y, i) => (y.moving ? i + 1 : 0)).filter(Boolean);

  const bianCode = input.reduce(
    (acc, y, i) => acc | (((y.moving ? !y.yang : y.yang) ? 1 : 0) << i),
    0,
  );
  const bian = moving.length ? metaOf(bianCode) : null;

  const dayGan = date.dayGZ[0] as Gan;
  const dayZhi = date.dayGZ[1] as Zhi;
  const monthZhi = date.monthGZ[1] as Zhi;
  const xunkong = xunKongOf(date.dayGZ);
  const yuepoZhi = chongOf(monthZhi);

  const shenStart = LIU_SHEN.indexOf(LIU_SHEN_START[dayGan]);
  const fushenMap = findFuShen(ben);

  const yaos: YaoDetail[] = input.map((y, i) => {
    const pos = i + 1;
    const { gan, zhi } = naJia(benCode, pos);
    const wuxing = ZHI_WUXING[zhi];

    const shensha: string[] = [];
    if (YI_MA[dayZhi] === zhi) shensha.push('驿马');
    if (TAO_HUA[dayZhi] === zhi) shensha.push('桃花');
    if (TIAN_YI[dayGan].includes(zhi)) shensha.push('贵人');
    if (YANG_REN[dayGan] === zhi) shensha.push('羊刃');

    let changed: ChangedYao | undefined;
    if (y.moving) {
      const c = naJia(bianCode, pos);
      const cw = ZHI_WUXING[c.zhi];
      const notes: string[] = [];
      const rel = relationOf(cw, wuxing);
      if (rel === '生') notes.push('回头生');
      if (rel === '克') notes.push('回头克');
      if (rel === '被生') notes.push('化泄气');
      if (rel === '被克') notes.push('化耗');
      if (JIN_SHEN[zhi] === c.zhi) notes.push('化进神');
      if (JIN_SHEN[c.zhi] === zhi) notes.push('化退神');
      if (c.zhi === zhi) notes.push('爻伏吟');
      if (isChong(c.zhi, zhi)) notes.push('爻反吟');
      const ckong = xunkong.includes(c.zhi);
      if (ckong) notes.push('化空');
      changed = {
        yang: !y.yang,
        gan: c.gan,
        zhi: c.zhi,
        wuxing: cw,
        liuqin: liuQinOf(ben.gongWuXing, cw), // 变爻六亲从本卦宫
        kong: ckong,
        notes,
      };
    }

    return {
      pos,
      yang: y.yang,
      moving: y.moving,
      symbol: symbolOf(y),
      gan,
      zhi,
      wuxing,
      liuqin: liuQinOf(ben.gongWuXing, wuxing),
      liushen: LIU_SHEN[(shenStart + i) % 6],
      isShi: ben.shi === pos,
      isYing: ben.ying === pos,
      kong: xunkong.includes(zhi),
      yuepo: zhi === yuepoZhi,
      richong: isChong(zhi, dayZhi),
      linri: zhi === dayZhi,
      linyue: zhi === monthZhi,
      yueRelation: relationOf(ZHI_WUXING[monthZhi], wuxing),
      riRelation: relationOf(ZHI_WUXING[dayZhi], wuxing),
      shensha,
      changed,
      fushen: fushenMap.get(pos),
      isFeiShen: fushenMap.has(pos),
    };
  });

  const benChong = isLiuChongGua(benCode);
  const benHe = isLiuHeGua(benCode);
  const bianChong = bian ? isLiuChongGua(bianCode) : false;
  const bianHe = bian ? isLiuHeGua(bianCode) : false;

  const guaNotes: string[] = [];
  if (bian) {
    const pairs: [TrigramName, TrigramName][] = [
      [lowerTrigram(benCode).name, lowerTrigram(bianCode).name],
      [upperTrigram(benCode).name, upperTrigram(bianCode).name],
    ];
    pairs.forEach(([a, b], idx) => {
      const where = idx === 0 ? '内卦' : '外卦';
      if (a === b) return;
      const set = new Set([a, b]);
      if (set.has('乾') && set.has('震')) guaNotes.push(`${where}伏吟（${a}变${b}）`);
      if (set.has('巽') && set.has('坤')) guaNotes.push(`${where}反吟（${a}变${b}）`);
    });
    if (benHe && bianChong) guaNotes.push('六合变六冲（合处逢冲）');
    if (benChong && bianHe) guaNotes.push('六冲变六合（冲中逢合）');
  }

  return {
    ben,
    bian,
    hu: metaOf(huCode(benCode)),
    cuo: metaOf(cuoCode(benCode)),
    zong: metaOf(zongCode(benCode)),
    yaos,
    moving,
    xunkong,
    yuepo: yuepoZhi,
    benLiuChong: benChong,
    benLiuHe: benHe,
    bianLiuChong: bianChong,
    bianLiuHe: bianHe,
    guaNotes,
    date,
  };
}

/** 卦名 + 卦宫简称，如「乾为天（乾金）」 */
export function guaLabel(m: GuaMeta): string {
  return `${m.name}（${m.gong}${TRIGRAMS[m.gong].wuxing}）`;
}

// ---------------------------------------------------------------------------
// 用神取用
// ---------------------------------------------------------------------------

/** 某六亲在此卦宫中所属五行 */
export function wuXingOfLiuQin(gong: WuXing, q: LiuQin): WuXing {
  switch (q) {
    case '兄弟': return gong;
    case '子孙': return SHENG[gong];
    case '父母': return SHENG_BY[gong];
    case '妻财': return KE[gong];
    case '官鬼': return KE_BY[gong];
  }
}

export interface YongShenAnalysis {
  yong: { liuqin: LiuQin; wuxing: WuXing };
  /** 元神：生用神者 */
  yuan: { liuqin: LiuQin; wuxing: WuXing };
  /** 忌神：克用神者 */
  ji: { liuqin: LiuQin; wuxing: WuXing };
  /** 泄神：用神所生，耗用神之气 */
  xie: { liuqin: LiuQin; wuxing: WuXing };
  /** 仇神：克元神者 */
  chou: { liuqin: LiuQin; wuxing: WuXing };
  /** 用神所在爻位（可能多现，或落在伏神） */
  positions: number[];
  /** 用神仅见于伏神时的爻位 */
  fuPositions: number[];
  /** 逐条客观提示（不含吉凶断语） */
  notes: string[];
}

/** 取用神并列出元神、忌神、泄神、仇神及其在卦中的落点 */
export function analyzeYongShen(chart: Chart, yong: LiuQin): YongShenAnalysis {
  const gong = chart.ben.gongWuXing;
  const wx = wuXingOfLiuQin(gong, yong);
  const mk = (w: WuXing) => ({ liuqin: liuQinOf(gong, w), wuxing: w });

  const positions = chart.yaos.filter((y) => y.liuqin === yong).map((y) => y.pos);
  const fuPositions = chart.yaos.filter((y) => y.fushen?.liuqin === yong).map((y) => y.pos);

  const notes: string[] = [];
  if (positions.length === 0 && fuPositions.length > 0) {
    notes.push(`卦中不见${yong}，伏于${fuPositions.map((p) => `第${p}爻`).join('、')}之下`);
  } else if (positions.length > 1) {
    notes.push(`${yong}两现，古法「取动不取静、舍静而用动」，或取临世应者`);
  }

  for (const p of positions) {
    const y = chart.yaos[p - 1];
    const tags: string[] = [];
    if (y.isShi) tags.push('临世');
    if (y.isYing) tags.push('临应');
    if (y.moving) tags.push('发动');
    if (y.kong) tags.push('旬空');
    if (y.yuepo) tags.push('月破');
    if (y.linri) tags.push('临日辰');
    if (y.linyue) tags.push('临月建');
    if (y.richong) tags.push('日辰相冲');
    if (y.changed) tags.push(`化${y.changed.zhi}${y.changed.wuxing}${y.changed.notes.join('、') ? `（${y.changed.notes.join('、')}）` : ''}`);
    tags.push(`月建${y.yueRelation}、日辰${y.riRelation}`);
    notes.push(`第${p}爻 ${y.liuqin}${y.zhi}${y.wuxing}：${tags.join('，')}`);
  }

  return {
    yong: { liuqin: yong, wuxing: wx },
    yuan: mk(SHENG_BY[wx]),
    ji: mk(KE_BY[wx]),
    xie: mk(SHENG[wx]),
    chou: mk(KE_BY[SHENG_BY[wx]]),
    positions,
    fuPositions,
    notes,
  };
}
