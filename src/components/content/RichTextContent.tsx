import type { MDXComponents } from 'mdx/types';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { DemoContainer } from '@/demos/DemoContainer';
import { SmartLink } from '@/components/ui/SmartLink';
import { cn, withBase } from '@/lib/utils';

/**
 * Styles for long-form content. Elements are mapped individually (rather than via a
 * typography plugin) so every detail follows the design tokens.
 */
export const mdxComponents: MDXComponents = {
  h2: ({ children, ...props }) => (
    <h2 className="scroll-rule scroll-reveal mt-20 mb-5 font-display text-h2 text-cobalt uppercase first:mt-0" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 className="scroll-reveal mt-12 mb-3 font-display text-h3 text-cobalt uppercase" {...props}>
      {children}
    </h3>
  ),
  h4: ({ children, ...props }) => (
    <h4 className="mt-10 mb-2 text-body font-semibold" {...props}>
      {children}
    </h4>
  ),
  p: (props) => <p className="my-5 text-body" {...props} />,
  a: ({ href = '', ...props }) => <SmartLink href={href} className="link" {...props} />,
  ul: (props) => <ul className="my-5 flex list-disc flex-col gap-2 pl-5 text-body marker:text-cobalt" {...props} />,
  ol: (props) => <ol className="my-5 flex list-decimal flex-col gap-2 pl-5 text-body marker:text-cobalt" {...props} />,
  blockquote: (props) => <blockquote className="my-10 border-l-[3px] border-cobalt pl-6 text-lead" {...props} />,
  hr: () => <hr aria-hidden="true" className="my-16 border-rule" />,
  code: (props: ComponentPropsWithoutRef<'code'>) => (
    <code className="bg-plate px-1 py-0.5 font-mono text-[0.875em] [pre_&]:bg-transparent [pre_&]:p-0" {...props} />
  ),
  // Scrollable regions must be keyboard-focusable so they can be scrolled without a mouse (WCAG 2.1.1).
  pre: (props) => (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <pre className="my-8 overflow-x-auto bg-ink p-6 font-mono text-small leading-relaxed text-paper" tabIndex={0} {...props} />
  ),
  table: (props) => (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <div className="my-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
      <table className="w-full border-collapse text-left text-small" {...props} />
    </div>
  ),
  th: (props) => <th className="border-b border-ink py-3 pr-6 font-semibold" {...props} />,
  td: (props) => <td className="border-b border-rule py-3 pr-6 align-top" {...props} />,
  img: ({ src = '', alt = '' }) => (
    // Plain markdown images keep their intrinsic ratio; use <Figure> for captions or side-by-side images.
    <img src={withBase(src)} alt={alt} loading="lazy" decoding="async" className="my-8 h-auto w-full" />
  ),
  Figure,
  Figures,
  Demo: ({ id, caption }: { id: string; caption?: string }) => <DemoContainer id={id} caption={caption} className="my-12" />,
};

/**
 * Captioned image for MDX. Keeps the image's own proportions unless `ratio` is given.
 *   <Figure src={arm} alt="…" caption="…" />
 *   <Figure src={orbit} alt="…" caption="…" wide />   (breaks out of the text column)
 */
export function Figure({
  src,
  alt,
  caption,
  ratio,
  wide = false,
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  ratio?: string;
  wide?: boolean;
}) {
  return (
    <figure className={cn('scroll-reveal my-12', wide && 'lg:w-[calc(100%+20rem)] lg:max-w-[calc(100vw-2*var(--spacing-gutter))]')}>
      <img
        src={withBase(src)}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn('w-full bg-plate', ratio ? 'object-cover' : 'h-auto')}
        style={ratio ? { aspectRatio: ratio } : undefined}
      />
      {caption && <figcaption className="mt-3 text-small text-muted">{caption}</figcaption>}
    </figure>
  );
}

/**
 * Two or three figures side by side (stacked on phones), e.g. product screens in
 * order, or an early and a later prototype. Each keeps its caption directly below it.
 *   <Figures>
 *     <Figure src={a} alt="…" caption="1. Pick a goal" />
 *     <Figure src={b} alt="…" caption="2. Check in" />
 *   </Figures>
 */
export function Figures({ children }: { children: ReactNode }) {
  return (
    <div className="scroll-reveal my-12 grid gap-6 sm:auto-cols-fr sm:grid-flow-col lg:w-[calc(100%+20rem)] lg:max-w-[calc(100vw-2*var(--spacing-gutter))] [&>figure]:my-0">
      {children}
    </div>
  );
}

/** Wrapper for rendered long-form content: a body column of roughly 65 characters. */
export function RichTextContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('max-w-[65ch]', className)}>{children}</div>;
}
