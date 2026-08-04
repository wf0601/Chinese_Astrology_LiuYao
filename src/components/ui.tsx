/** 通用小部件：卡片、分段选择、按钮、标记、键值行、底部标签栏 */

import type { ReactNode } from 'react';

export function Section({
  title,
  right,
  children,
  className,
}: {
  title?: ReactNode;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`card p-3 ${className ?? ''}`}>
      {(title !== undefined || right !== undefined) && (
        <header className="mb-2.5 flex items-center justify-between gap-2">
          <h2 className="text-[13px] tracking-[0.2em] text-gold-dim">{title}</h2>
          <div className="flex items-center gap-1.5">{right}</div>
        </header>
      )}
      {children}
    </section>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div className={`flex rounded-lg border border-line bg-ink-3 p-0.5 ${className ?? ''}`}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-md px-1.5 py-1.5 text-[13px] whitespace-nowrap transition ${
            value === o.value ? 'bg-gold-dim/25 text-gold' : 'text-paper-dim active:text-paper'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  variant = 'ghost',
  disabled,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'ghost' | 'quiet';
  disabled?: boolean;
  className?: string;
}) {
  const style =
    variant === 'primary'
      ? 'border-gold-dim bg-gold-dim/25 text-gold'
      : variant === 'ghost'
        ? 'border-line bg-ink-3 text-paper'
        : 'border-transparent text-paper-dim';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-lg border px-3 py-1.5 text-[13px] transition active:scale-[0.97] disabled:opacity-40 ${style} ${className ?? ''}`}
    >
      {children}
    </button>
  );
}

export type Tone = 'gold' | 'red' | 'blue' | 'jade' | 'dim';

const TONE: Record<Tone, string> = {
  gold: 'border-gold-dim/60 text-gold',
  red: 'border-cinnabar/60 text-cinnabar',
  blue: 'border-azure/60 text-azure',
  jade: 'border-jade/60 text-jade',
  dim: 'border-line text-paper-dim',
};

/** 单字或短词标记，如「空」「破」「六冲」 */
export function Mark({
  children,
  tone = 'dim',
  title,
}: {
  children: ReactNode;
  tone?: Tone;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={`inline-flex shrink-0 items-center rounded border px-[3px] py-px text-[10px] leading-[1.3] ${TONE[tone]}`}
    >
      {children}
    </span>
  );
}

export function KV({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex gap-2 py-[3px] text-[13px] leading-relaxed">
      <span className="w-16 shrink-0 text-paper-dim">{k}</span>
      <span className="min-w-0 flex-1">{v}</span>
    </div>
  );
}

export function TabBar<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ink-2/95 backdrop-blur">
      <div
        className="mx-auto flex max-w-md"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => onChange(t.value)}
            className={`flex-1 py-3 text-[14px] tracking-[0.15em] transition ${
              value === t.value ? 'text-gold' : 'text-paper-dim'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
