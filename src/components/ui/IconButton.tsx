import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name — required because the button has no visible text. */
  label: string;
  children: ReactNode;
}

/** Square, 44px touch-target button for icon-only controls. */
export function IconButton({ label, children, className, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-11 items-center justify-center rounded-sm border border-line text-ink transition-colors duration-150 hover:border-line-strong hover:bg-ink hover:text-background',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
