import type { MDXComponents } from 'mdx/types';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { DemoContainer } from '@/demos/DemoContainer';
import { ResponsiveImage } from '@/components/ui/ResponsiveImage';
import { SmartLink } from '@/components/ui/SmartLink';
import { cn, withBase } from '@/lib/utils';

/**
 * Styles for long-form content. Elements are mapped individually (rather than via a
 * typography plugin) so every detail follows the design tokens.
 */
export const mdxComponents: MDXComponents = {
  h2: ({ children, ...props }) => (
    <h2 className="mt-20 mb-6 scroll-mt-24 text-h2 first:mt-0" {...props}>
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3 className="mt-12 mb-4 text-h3" {...props}>
      {children}
    </h3>
  ),
  h4: ({ children, ...props }) => (
    <h4 className="mt-10 mb-3 font-mono text-meta uppercase text-ink-muted" {...props}>
      {children}
    </h4>
  ),
  p: (props) => <p className="my-6 text-body-lg text-ink" {...props} />,
  a: ({ href = '', ...props }) => (
    <SmartLink href={href} className="link-underline text-accent-ink underline decoration-line underline-offset-4 hover:decoration-accent" {...props} />
  ),
  ul: (props) => <ul className="my-6 flex flex-col gap-2 text-body-lg [&>li]:relative [&>li]:pl-6 [&>li]:before:absolute [&>li]:before:left-0 [&>li]:before:text-accent [&>li]:before:content-['—']" {...props} />,
  ol: (props) => <ol className="my-6 flex list-decimal flex-col gap-2 pl-6 text-body-lg marker:font-mono marker:text-small marker:text-ink-muted" {...props} />,
  blockquote: (props) => <blockquote className="my-10 border-l-2 border-accent pl-6 font-display text-lead" {...props} />,
  hr: () => <hr className="my-16 border-line" />,
  code: (props: ComponentPropsWithoutRef<'code'>) => (
    <code className="rounded-sm bg-surface px-1.5 py-0.5 font-mono text-[0.875em] [pre_&]:bg-transparent [pre_&]:p-0" {...props} />
  ),
  // Scrollable regions must be keyboard-focusable so they can be scrolled without a mouse (WCAG 2.1.1).
  pre: (props) => (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <pre className="theme-dark my-8 overflow-x-auto rounded-md border border-line p-5 font-mono text-small leading-relaxed" tabIndex={0} {...props} />
  ),
  table: (props) => (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <div className="my-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
      <table className="w-full border-collapse text-left text-small" {...props} />
    </div>
  ),
  th: (props) => <th className="border-b border-line-strong py-3 pr-6 font-mono text-micro font-normal uppercase text-ink-muted" {...props} />,
  td: (props) => <td className="border-b border-line py-3 pr-6 align-top" {...props} />,
  img: ({ src = '', alt = '' }) => (
    // Plain markdown images keep their intrinsic ratio; use <Figure> for captions or fixed ratios.
    <img src={withBase(src)} alt={alt} loading="lazy" decoding="async" className="my-8 h-auto w-full border border-line" />
  ),
  Figure,
  Demo: ({ id, caption }: { id: string; caption?: string }) => <DemoContainer id={id} caption={caption} className="my-12" />,
};

/** Captioned image for MDX: <Figure src={diagram} alt="…" caption="…" ratio="4 / 3" wide /> */
export function Figure({
  src,
  alt,
  caption,
  ratio = '16 / 9',
  wide = false,
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  ratio?: string;
  wide?: boolean;
}) {
  return (
    <figure className={cn('my-12', wide && 'lg:-mx-[12%]')}>
      <ResponsiveImage src={src} alt={alt} aspectRatio={ratio} fit="contain" className="border border-line" />
      {caption && <figcaption className="mt-3 text-small text-ink-muted">{caption}</figcaption>}
    </figure>
  );
}

/** Wrapper for rendered long-form content. */
export function RichTextContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('max-w-reading', className)}>{children}</div>;
}
