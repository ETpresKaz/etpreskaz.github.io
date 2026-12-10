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
  className?: string;
}

/**
 * A project's lead media, flat and square-cornered: a short clip (playable in place)
 * or a photo. Video wins when both exist.
 */
export function ProjectMedia({ project, aspectRatio, preferThumbnail, priority, pendingLabel, className }: ProjectMediaProps) {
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
  if (image) {
    return (
      <div className={frame} style={style}>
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
