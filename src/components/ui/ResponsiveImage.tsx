import { cn, withBase } from '@/lib/utils';

export interface ResponsiveImageProps {
  src: string;
  alt: string;
  /** CSS aspect ratio of the frame — reserves space to prevent layout shift. Default '16 / 9'. */
  aspectRatio?: string;
  /** Optional `srcset` for multiple resolutions. */
  srcSet?: string;
  sizes?: string;
  /** Above-the-fold images: load eagerly with high priority. */
  priority?: boolean;
  fit?: 'cover' | 'contain';
  className?: string;
  imgClassName?: string;
}

/** Image in a fixed-ratio frame. Lazy-loads by default; never shifts layout. */
export function ResponsiveImage({
  src,
  alt,
  aspectRatio = '16 / 9',
  srcSet,
  sizes = '(min-width: 80rem) 80rem, 100vw',
  priority = false,
  fit = 'cover',
  className,
  imgClassName,
}: ResponsiveImageProps) {
  return (
    <div className={cn('relative overflow-hidden bg-surface', className)} style={{ aspectRatio }}>
      <img
        src={withBase(src)}
        srcSet={srcSet}
        sizes={srcSet ? sizes : undefined}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className={cn('absolute inset-0 size-full', fit === 'cover' ? 'object-cover' : 'object-contain', imgClassName)}
      />
    </div>
  );
}
