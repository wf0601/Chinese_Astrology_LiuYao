/** 爻象：阳爻一长画、阴爻两短画；动爻作金色并标 ○（老阳）× （老阴） */

import type { YaoInput } from '../lib/hexagram';

export function YaoBar({ yao, width = 46 }: { yao?: YaoInput | null; width?: number }) {
  if (!yao) {
    return <div className="h-[7px] rounded-[1px] bg-line/60" style={{ width }} />;
  }
  const color = yao.moving ? 'bg-gold' : 'bg-paper/85';
  if (yao.yang) {
    return <div className={`h-[7px] rounded-[1px] ${color}`} style={{ width }} />;
  }
  return (
    <div className="flex items-center" style={{ width, gap: Math.round(width * 0.2) }}>
      <div className={`h-[7px] flex-1 rounded-[1px] ${color}`} />
      <div className={`h-[7px] flex-1 rounded-[1px] ${color}`} />
    </div>
  );
}

export function YaoMark({ yao }: { yao?: YaoInput | null }) {
  return (
    <span className="inline-block w-3 text-center text-[11px] text-gold">
      {yao?.moving ? (yao.yang ? '○' : '×') : ''}
    </span>
  );
}
