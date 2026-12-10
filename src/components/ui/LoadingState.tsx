import { cn } from '@/lib/utils';

/** Minimal loading indicator: a label and an indeterminate hairline. */
export function LoadingState({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn('flex flex-col gap-3 py-12', className)}>
      <span className="text-small text-muted">{label}…</span>
      <span aria-hidden="true" className="relative block h-px w-40 overflow-hidden bg-rule">
        <span className="absolute inset-y-0 left-0 w-1/3 animate-[loading_1.2s_ease-in-out_infinite] bg-cobalt motion-reduce:animate-none" />
      </span>
    </div>
  );
}
