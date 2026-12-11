import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { cn, withBase } from '@/lib/utils';
import type { ProjectEntry } from '@/types/content';

export interface ProjectMediaProps {
  project: ProjectEntry;
  /**
   * Fixed crop for the frame (e.g. '3 / 2'). Omit to keep the media's own proportions,
   * so a wide screenshot stays wide and a portrait photo stays tall.
   */
  aspectRatio?: string;
  /** Prefer the smaller index thumbnail over the cover. */
  preferThumbnail?: boolean;
  /** Above the fold: load eagerly. */
  priority?: boolean;
  /**
   * Text for an empty frame when the project has no media yet. Without it, a project
   * with no media renders nothing.
   */
  pendingLabel?: string;
  /**
   * When the project has a `summary`, hovering over the image (or tapping it on a
   * phone) fades the image out to show the summary on cobalt underneath.
   */
  revealSummary?: boolean;
  className?: string;
}

/**
 * A project's lead media, flat and square-cornered: a short clip (playable in place)
 * or a photo. Video wins when both exist.
 */
export function ProjectMedia({
  project,
  aspectRatio,
  preferThumbnail,
  priority,
  pendingLabel,
  revealSummary,
  className,
}: ProjectMediaProps) {
  const frame = cn('relative w-full overflow-hidden bg-plate', className);
  const style = aspectRatio ? { aspectRatio } : undefined;
  const fill = aspectRatio ? 'absolute inset-0 size-full object-cover' : 'h-auto w-full';
  const position = project.coverImagePosition ? { objectPosition: project.coverImagePosition } : undefined;

  if (project.video) {
    const { src, poster, description, captions } = project.video;
    return (
      <figure className={frame} style={style}>
        <video
          className={fill}
          style={position}
          src={withBase(src)}
          poster={poster ? withBase(poster) : undefined}
          controls
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={description}
        >
          {captions && <track kind="captions" src={withBase(captions)} srcLang="en" label="English" default />}
        </video>
      </figure>
    );
  }

  const image = preferThumbnail ? (project.thumbnail ?? project.coverImage) : (project.coverImage ?? project.thumbnail);
  if (image && revealSummary && project.summary) {
    return (
      <SummaryReveal summary={project.summary} className={cn(!priority && 'scroll-settle', className)} style={style}>
        <img
          src={withBase(image)}
          alt={project.coverImageAlt ?? ''}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={aspectRatio ? fill : 'block h-auto w-full'}
          style={position}
        />
      </SummaryReveal>
    );
  }

  if (image) {
    return (
      <div className={cn(frame, !priority && 'scroll-settle')} style={style}>
        <img
          src={withBase(image)}
          alt={project.coverImageAlt ?? ''}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className={fill}
          style={position}
        />
      </div>
    );
  }

  if (!pendingLabel) return null;
  return (
    <div className={cn(frame, 'flex items-end')} style={style ?? { aspectRatio: '3 / 2' }}>
      <p className="p-5 text-meta text-muted md:p-6">{pendingLabel}</p>
    </div>
  );
}

/**
 * The image sits over a cobalt panel holding the summary. Hovering fades the image
 * out; tapping toggles it, for touch screens. The image keeps the frame's size, so the
 * summary scrolls inside it if it runs long.
 */
function SummaryReveal({
  summary,
  className,
  style,
  children,
}: {
  summary: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const [revealed, setRevealed] = useState(false);
  const id = useId();

  return (
    <div className={cn('group relative w-full overflow-hidden bg-cobalt text-paper', className)} style={style}>
      <div id={id} className="absolute inset-0 flex flex-col justify-end-safe overflow-y-auto p-5 sm:p-8">
        <p className="max-w-[48ch] text-small sm:text-body xl:text-lead">{summary}</p>
      </div>
      <button
        type="button"
        onClick={() => setRevealed((r) => !r)}
        aria-expanded={revealed}
        aria-controls={id}
        className={cn(
          'block w-full cursor-default transition-opacity duration-300 focus-visible:outline-offset-[-4px] focus-visible:outline-paper',
          style ? 'absolute inset-0 h-full' : 'relative',
          'group-hover:pointer-events-none group-hover:opacity-0',
          revealed && 'pointer-events-none opacity-0',
        )}
      >
        {children}
        <span className="sr-only">{revealed ? 'Show image' : 'Show project summary'}</span>
      </button>
    </div>
  );
}
