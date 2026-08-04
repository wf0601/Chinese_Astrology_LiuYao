/**
 * 六爻基础数据表：天干、地支、五行、八卦纳甲、六十四卦。
 * 全部为静态常量，无任何网络依赖。
 */

export const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
export const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

export type Gan = (typeof GAN)[number];
export type Zhi = (typeof ZHI)[number];
export type WuXing = '金' | '木' | '水' | '火' | '土';
export type LiuQin = '兄弟' | '子孙' | '父母' | '妻财' | '官鬼';

/** 地支对应五行 */
export const ZHI_WUXING: Record<Zhi, WuXing> = {
  子: '水', 丑: '土', 寅: '木', 卯: '木', 辰: '土', 巳: '火',
  午: '火', 未: '土', 申: '金', 酉: '金', 戌: '土', 亥: '水',
};

/** 天干对应五行 */
export const GAN_WUXING: Record<Gan, WuXing> = {
  甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
  己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水',
};

/** 地支对应生肖 */
export const ZHI_SHENGXIAO: Record<Zhi, string> = {
  子: '鼠', 丑: '牛', 寅: '虎', 卯: '兔', 辰: '龙', 巳: '蛇',
  午: '马', 未: '羊', 申: '猴', 酉: '鸡', 戌: '狗', 亥: '猪',
};

/** 五行相生：键生值 */
export const SHENG: Record<WuXing, WuXing> = { 金: '水', 水: '木', 木: '火', 火: '土', 土: '金' };
/** 五行相克：键克值 */
export const KE: Record<WuXing, WuXing> = { 金: '木', 木: '土', 土: '水', 水: '火', 火: '金' };
/** 生我者：键为被生，值为生者 */
export const SHENG_BY: Record<WuXing, WuXing> = { 水: '金', 木: '水', 火: '木', 土: '火', 金: '土' };
/** 克我者：键为被克，值为克者 */
export const KE_BY: Record<WuXing, WuXing> = { 木: '金', 土: '木', 水: '土', 火: '水', 金: '火' };

/** 六神（六兽），自初爻起排 */
export const LIU_SHEN = ['青龙', '朱雀', '勾陈', '螣蛇', '白虎', '玄武'] as const;
export type LiuShen = (typeof LIU_SHEN)[number];

/** 六神起爻：按日干决定初爻所值之神 */
export const LIU_SHEN_START: Record<Gan, LiuShen> = {
  甲: '青龙', 乙: '青龙',
  丙: '朱雀', 丁: '朱雀',
  戊: '勾陈',
  己: '螣蛇',
  庚: '白虎', 辛: '白虎',
  壬: '玄武', 癸: '玄武',
};

export const YAO_NAMES = ['初爻', '二爻', '三爻', '四爻', '五爻', '六爻'] as const;

// ---------------------------------------------------------------------------
// 八卦
// ---------------------------------------------------------------------------

export type TrigramName = '乾' | '兑' | '离' | '震' | '巽' | '坎' | '艮' | '坤';

export interface Trigram {
  name: TrigramName;
  /** 三爻二进制，初爻为最低位（bit0=初爻，bit1=二爻，bit2=三爻） */
  code: number;
  symbol: string;
  /** 卦象所属自然物，用于组卦名（天泽履的「天」「泽」） */
  nature: string;
  wuxing: WuXing;
  /** 纳甲：内卦（初二三爻）所纳天干 */
  innerGan: Gan;
  /** 纳甲：外卦（四五六爻）所纳天干 */
  outerGan: Gan;
  /** 纳支：作内卦时初、二、三爻之地支 */
  innerZhi: [Zhi, Zhi, Zhi];
  /** 纳支：作外卦时四、五、六爻之地支 */
  outerZhi: [Zhi, Zhi, Zhi];
}

/**
 * 京房纳甲：乾内甲外壬、坤内乙外癸，其余六卦内外同干。
 * 阳卦（乾坎艮震）地支顺行隔位，阴卦（巽离坤兑）地支逆行隔位。
 */
export const TRIGRAMS: Record<TrigramName, Trigram> = {
  乾: { name: '乾', code: 0b111, symbol: '☰', nature: '天', wuxing: '金', innerGan: '甲', outerGan: '壬', innerZhi: ['子', '寅', '辰'], outerZhi: ['午', '申', '戌'] },
  兑: { name: '兑', code: 0b011, symbol: '☱', nature: '泽', wuxing: '金', innerGan: '丁', outerGan: '丁', innerZhi: ['巳', '未', '酉'], outerZhi: ['亥', '丑', '卯'] },
  离: { name: '离', code: 0b101, symbol: '☲', nature: '火', wuxing: '火', innerGan: '己', outerGan: '己', innerZhi: ['卯', '丑', '亥'], outerZhi: ['酉', '未', '巳'] },
  震: { name: '震', code: 0b001, symbol: '☳', nature: '雷', wuxing: '木', innerGan: '庚', outerGan: '庚', innerZhi: ['子', '寅', '辰'], outerZhi: ['午', '申', '戌'] },
  巽: { name: '巽', code: 0b110, symbol: '☴', nature: '风', wuxing: '木', innerGan: '辛', outerGan: '辛', innerZhi: ['丑', '亥', '酉'], outerZhi: ['未', '巳', '卯'] },
  坎: { name: '坎', code: 0b010, symbol: '☵', nature: '水', wuxing: '水', innerGan: '戊', outerGan: '戊', innerZhi: ['寅', '辰', '午'], outerZhi: ['申', '戌', '子'] },
  艮: { name: '艮', code: 0b100, symbol: '☶', nature: '山', wuxing: '土', innerGan: '丙', outerGan: '丙', innerZhi: ['辰', '午', '申'], outerZhi: ['戌', '子', '寅'] },
  坤: { name: '坤', code: 0b000, symbol: '☷', nature: '地', wuxing: '土', innerGan: '乙', outerGan: '癸', innerZhi: ['未', '巳', '卯'], outerZhi: ['丑', '亥', '酉'] },
};

/** code -> 卦名 */
export const TRIGRAM_BY_CODE: Record<number, Trigram> = Object.fromEntries(
  Object.values(TRIGRAMS).map((t) => [t.code, t]),
);

// ---------------------------------------------------------------------------
// 六十四卦卦名：GUA_NAMES[下卦][上卦] = [卦名, 周易序号]
// ---------------------------------------------------------------------------

export const GUA_NAMES: Record<TrigramName, Record<TrigramName, [string, number]>> = {
  乾: { 乾: ['乾为天', 1], 兑: ['泽天夬', 43], 离: ['火天大有', 14], 震: ['雷天大壮', 34], 巽: ['风天小畜', 9], 坎: ['水天需', 5], 艮: ['山天大畜', 26], 坤: ['地天泰', 11] },
  兑: { 乾: ['天泽履', 10], 兑: ['兑为泽', 58], 离: ['火泽睽', 38], 震: ['雷泽归妹', 54], 巽: ['风泽中孚', 61], 坎: ['水泽节', 60], 艮: ['山泽损', 41], 坤: ['地泽临', 19] },
  离: { 乾: ['天火同人', 13], 兑: ['泽火革', 49], 离: ['离为火', 30], 震: ['雷火丰', 55], 巽: ['风火家人', 37], 坎: ['水火既济', 63], 艮: ['山火贲', 22], 坤: ['地火明夷', 36] },
  震: { 乾: ['天雷无妄', 25], 兑: ['泽雷随', 17], 离: ['火雷噬嗑', 21], 震: ['震为雷', 51], 巽: ['风雷益', 42], 坎: ['水雷屯', 3], 艮: ['山雷颐', 27], 坤: ['地雷复', 24] },
  巽: { 乾: ['天风姤', 44], 兑: ['泽风大过', 28], 离: ['火风鼎', 50], 震: ['雷风恒', 32], 巽: ['巽为风', 57], 坎: ['水风井', 48], 艮: ['山风蛊', 18], 坤: ['地风升', 46] },
  坎: { 乾: ['天水讼', 6], 兑: ['泽水困', 47], 离: ['火水未济', 64], 震: ['雷水解', 40], 巽: ['风水涣', 59], 坎: ['坎为水', 29], 艮: ['山水蒙', 4], 坤: ['地水师', 7] },
  艮: { 乾: ['天山遯', 33], 兑: ['泽山咸', 31], 离: ['火山旅', 56], 震: ['雷山小过', 62], 巽: ['风山渐', 53], 坎: ['水山蹇', 39], 艮: ['艮为山', 52], 坤: ['地山谦', 15] },
  坤: { 乾: ['天地否', 12], 兑: ['泽地萃', 45], 离: ['火地晋', 35], 震: ['雷地豫', 16], 巽: ['风地观', 20], 坎: ['水地比', 8], 艮: ['山地剥', 23], 坤: ['坤为地', 2] },
};

// ---------------------------------------------------------------------------
// 京房八宫六十四卦：定卦宫、世爻
// ---------------------------------------------------------------------------

/** 八宫卦变次序名称 */
export const GONG_ORDER = ['本宫卦', '一世卦', '二世卦', '三世卦', '四世卦', '五世卦', '游魂卦', '归魂卦'] as const;
/** 各次序对应世爻位（1..6） */
const SHI_POS = [6, 1, 2, 3, 4, 5, 4, 3] as const;
/** 八宫排列顺序（乾坎艮震巽离坤兑） */
export const EIGHT_GONG: TrigramName[] = ['乾', '坎', '艮', '震', '巽', '离', '坤', '兑'];

export interface GuaMeta {
  /** 六爻二进制，初爻为 bit0 */
  code: number;
  name: string;
  /** 周易通行本卦序 */
  index: number;
  lower: TrigramName;
  upper: TrigramName;
  /** 所属卦宫 */
  gong: TrigramName;
  /** 卦宫五行 */
  gongWuXing: WuXing;
  /** 世爻位 1..6 */
  shi: number;
  /** 应爻位 1..6 */
  ying: number;
  /** 卦变次序，如「游魂卦」 */
  order: (typeof GONG_ORDER)[number];
}

function trigramOf(code: number, upper: boolean): Trigram {
  return TRIGRAM_BY_CODE[upper ? (code >> 3) & 0b111 : code & 0b111];
}

function flip(code: number, bit: number): number {
  return code ^ (1 << bit);
}

/**
 * 生成八宫六十四卦。
 * 自本宫纯卦起，依次变初、二、三、四、五爻得一至五世卦；
 * 五世卦再变回四爻为游魂卦；游魂卦内卦复原为归魂卦。
 */
function buildGuaTable(): Map<number, GuaMeta> {
  const table = new Map<number, GuaMeta>();
  for (const gongName of EIGHT_GONG) {
    const t = TRIGRAMS[gongName];
    const pure = t.code | (t.code << 3);
    const seq: number[] = [pure];
    let cur = pure;
    for (let bit = 0; bit < 5; bit++) {
      cur = flip(cur, bit);
      seq.push(cur);
    }
    const youhun = flip(seq[5], 3); // 游魂：五世卦复变四爻
    seq.push(youhun);
    seq.push((youhun & 0b111000) | t.code); // 归魂：内卦复还本宫

    seq.forEach((code, i) => {
      const lower = trigramOf(code, false).name;
      const upper = trigramOf(code, true).name;
      const [name, index] = GUA_NAMES[lower][upper];
      const shi = SHI_POS[i];
      table.set(code, {
        code,
        name,
        index,
        lower,
        upper,
        gong: gongName,
        gongWuXing: t.wuxing,
        shi,
        ying: shi > 3 ? shi - 3 : shi + 3,
        order: GONG_ORDER[i],
      });
    });
  }
  return table;
}

export const GUA_TABLE = buildGuaTable();

/** 各宫首卦（八纯卦）之六爻码，用于取伏神 */
export const GONG_PURE_CODE: Record<TrigramName, number> = Object.fromEntries(
  EIGHT_GONG.map((g) => [g, TRIGRAMS[g].code | (TRIGRAMS[g].code << 3)]),
) as Record<TrigramName, number>;

// ---------------------------------------------------------------------------
// 神煞
// ---------------------------------------------------------------------------

/** 驿马：申子辰马在寅，寅午戌马在申，巳酉丑马在亥，亥卯未马在巳 */
export const YI_MA: Record<Zhi, Zhi> = {
  申: '寅', 子: '寅', 辰: '寅',
  寅: '申', 午: '申', 戌: '申',
  巳: '亥', 酉: '亥', 丑: '亥',
  亥: '巳', 卯: '巳', 未: '巳',
};

/** 桃花（咸池）：申子辰在酉，寅午戌在卯，巳酉丑在午，亥卯未在子 */
export const TAO_HUA: Record<Zhi, Zhi> = {
  申: '酉', 子: '酉', 辰: '酉',
  寅: '卯', 午: '卯', 戌: '卯',
  巳: '午', 酉: '午', 丑: '午',
  亥: '子', 卯: '子', 未: '子',
};

/** 天乙贵人：甲戊兼牛羊，乙己鼠猴乡，丙丁猪鸡位，壬癸兔蛇藏，庚辛逢马虎 */
export const TIAN_YI: Record<Gan, [Zhi, Zhi]> = {
  甲: ['丑', '未'], 戊: ['丑', '未'],
  乙: ['子', '申'], 己: ['子', '申'],
  丙: ['亥', '酉'], 丁: ['亥', '酉'],
  壬: ['卯', '巳'], 癸: ['卯', '巳'],
  庚: ['午', '寅'], 辛: ['午', '寅'],
};

/** 羊刃 */
export const YANG_REN: Record<Gan, Zhi> = {
  甲: '卯', 乙: '辰', 丙: '午', 丁: '未', 戊: '午',
  己: '未', 庚: '酉', 辛: '戌', 壬: '子', 癸: '丑',
};

/** 用神速查：所占之事对应六亲 */
export const YONG_SHEN_HINTS: { topic: string; liuqin: LiuQin; note: string }[] = [
  { topic: '财运 · 求财', liuqin: '妻财', note: '妻财为用，亦看兄弟劫财' },
  { topic: '事业 · 官运', liuqin: '官鬼', note: '官鬼为用，父母为文书印信' },
  { topic: '婚恋（女占男）', liuqin: '官鬼', note: '官鬼为夫、为男方' },
  { topic: '婚恋（男占女）', liuqin: '妻财', note: '妻财为妻、为女方' },
  { topic: '学业 · 考试', liuqin: '父母', note: '父母为文书，官鬼为功名' },
  { topic: '疾病 · 用药', liuqin: '子孙', note: '子孙为医药，官鬼为病症' },
  { topic: '房产 · 车辆', liuqin: '父母', note: '父母为屋宅舟车' },
  { topic: '子女 · 晚辈', liuqin: '子孙', note: '子孙为儿女、六畜' },
  { topic: '兄弟 · 朋辈', liuqin: '兄弟', note: '兄弟为同辈、同事' },
  { topic: '出行 · 走失', liuqin: '兄弟', note: '看驿马，兄弟为同行之人' },
];
