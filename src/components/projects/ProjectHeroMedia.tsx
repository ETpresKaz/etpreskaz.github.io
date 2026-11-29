import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { DemoContainer } from '@/demos/DemoContainer';
import { resolveHeroMedia } from '@/lib/media';
import { withBase } from '@/lib/utils';
import type { ProjectEntry } from '@/types/content';

export function ProjectHeroMedia({ project }: { project: ProjectEntry }) {
  const kind = resolveHeroMedia(project);

  if (kind === 'demo' && project.demo?.componentId) {
    return <DemoContainer id={project.demo.componentId} />;
  }
  if (kind === 'video' && project.video) {
    const { src, poster, description, captions } = project.video;
    return (
      <figure>
        {/* eslint-disable-next-line jsx-a11y/media-has-caption -- captions track is rendered when provided */}
        <video
          className="aspect-video w-full border border-line bg-dark object-cover"
          src={withBase(src)}
          poster={poster ? withBase(poster) : undefined}
          controls
          playsInline
          preload="metadata"
          aria-label={description}
        >
          {/* Provide a WebVTT file via `video.captions` for any video with speech. */}
          {captions && <track kind="captions" src={withBase(captions)} srcLang="en" label="English" default />}
        </video>
        <figcaption className="sr-only">{description}</figcaption>
      </figure>
    );
  }
  if (kind === 'image' && project.coverImage) {
    return <ResponsiveImage src={project.coverImage} alt={project.coverImageAlt ?? ''} priority className="border border-line" />;
  }
  return null;
}
