/** 六亲、六神、五行的配色，供卦盘着色 */

import type { LiuQin, LiuShen, WuXing } from './constants';

export const LIUQIN_COLOR: Record<LiuQin, string> = {
  父母: 'text-azure',
  兄弟: 'text-paper-dim',
  子孙: 'text-jade',
  妻财: 'text-gold',
  官鬼: 'text-cinnabar',
};

export const LIUSHEN_COLOR: Record<LiuShen, string> = {
  青龙: 'text-jade',
  朱雀: 'text-cinnabar',
  勾陈: 'text-gold-dim',
  螣蛇: 'text-[#9b7fc4]',
  白虎: 'text-paper',
  玄武: 'text-azure',
};

export const WUXING_COLOR: Record<WuXing, string> = {
  金: 'text-gold',
  木: 'text-jade',
  水: 'text-azure',
  火: 'text-cinnabar',
  土: 'text-[#b08d5b]',
};
