import { cn } from '@/lib/utils';

const GLYPHS = { ne: '↗', se: '↘', e: '→', w: '←', n: '↑' } as const;

export type ArrowDirection = keyof typeof GLYPHS;

/** Decorative arrow glyph. Nudges in its direction when a parent `.group` is hovered. */
export function Arrow({ direction = 'e', className }: { direction?: ArrowDirection; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('arrow', `arrow-${direction}`, className)}>
      {GLYPHS[direction]}
    </span>
  );
}
