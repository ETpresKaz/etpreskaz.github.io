import { cn } from '@/lib/utils';

export interface DividerProps {
  /** Optional mono label set into the rule. */
  label?: string;
  strong?: boolean;
  /** Animate the rule drawing in from the left (above-the-fold use only). */
  draw?: boolean;
  className?: string;
}

/** Thin horizontal rule. */
export function Divider({ label, strong, draw, className }: DividerProps) {
  const line = cn(
    'h-px origin-left',
    strong ? 'bg-line-strong' : 'bg-line',
    draw && 'animate-draw',
  );
  if (!label) return <hr className={cn('w-full shrink-0 border-0', line, className)} />;
  return (
    <div role="separator" aria-label={label} className={cn('flex items-center gap-4', className)}>
      <span className="label shrink-0">{label}</span>
      <span aria-hidden="true" className={cn('flex-1', line)} />
    </div>
  );
}
