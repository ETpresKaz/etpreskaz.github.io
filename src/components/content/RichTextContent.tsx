import type { MDXComponents } from 'mdx/types';
import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type MouseEvent, type ReactNode } from 'react';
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
 *   <Figure src={diagram} alt="…" caption="…" zoomable />   (click to open full screen)
 */
export function Figure({
  src,
  alt,
  caption,
  ratio,
  wide = false,
  zoomable = false,
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  ratio?: string;
  wide?: boolean;
  zoomable?: boolean;
}) {
  const image = (
    <img
      src={withBase(src)}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn('w-full bg-plate', ratio ? 'object-cover' : 'h-auto')}
      style={ratio ? { aspectRatio: ratio } : undefined}
    />
  );
  return (
    <figure className={cn('scroll-reveal my-12', wide && 'lg:w-[calc(100%+20rem)] lg:max-w-[calc(100vw-2*var(--spacing-gutter))]')}>
      {zoomable ? <Zoomable src={src} alt={alt}>{image}</Zoomable> : image}
      {caption && (
        <figcaption className="mt-3 text-small text-muted">
          {caption}
          {zoomable && ' Click the image to enlarge it.'}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Wraps an image in a button that opens it in a full-screen dialog. In the dialog the
 * image first fits the screen width; clicking it shows it at full size, centred on the
 * point clicked, and the dialog scrolls to pan. Esc, the close button or clicking
 * outside the image closes it.
 */
function Zoomable({ src, alt, children }: { src: string; alt: string; children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [full, setFull] = useState(false);

  const open = () => {
    setFull(false);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  // Clicking the dark area around the image closes the dialog (Esc and the Close
  // button do the same from the keyboard).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClick = (e: globalThis.MouseEvent) => {
      if (e.target instanceof HTMLElement && e.target.dataset.backdrop !== undefined) dialog.close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, []);

  const toggleZoom = (e: MouseEvent<HTMLButtonElement>) => {
    const img = e.currentTarget.querySelector('img');
    if (!img) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (full) {
      setFull(false);
      return;
    }
    // Remember where the click landed (as a fraction of the image), then scroll so the
    // same point sits under the pointer once the image is at full size.
    const rect = img.getBoundingClientRect();
    const fx = e.detail === 0 ? 0.5 : (e.clientX - rect.left) / rect.width;
    const fy = e.detail === 0 ? 0.5 : (e.clientY - rect.top) / rect.height;
    // Keyboard presses report (0, 0): zoom into the centre instead.
    const keyboard = e.detail === 0;
    const px = keyboard ? window.innerWidth / 2 : e.clientX;
    const py = keyboard ? window.innerHeight / 2 : e.clientY;
    setFull(true);
    requestAnimationFrame(() => {
      dialog.scrollLeft = fx * img.offsetWidth - px;
      dialog.scrollTop = fy * img.offsetHeight - py + img.offsetTop;
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={`Enlarge image: ${alt}`}
        className="block w-full cursor-zoom-in"
      >
        {children}
      </button>
      <dialog
        ref={dialogRef}
        aria-label="Enlarged image"
        data-backdrop
        className="m-0 size-full max-h-none max-w-none overflow-auto bg-ink p-0 backdrop:bg-ink"
      >
        <button
          type="button"
          onClick={close}
          className="fixed top-4 right-4 z-10 cursor-pointer border border-paper bg-ink px-4 py-2 text-small font-medium text-paper hover:border-cobalt hover:bg-cobalt"
        >
          Close
        </button>
        <div
          data-backdrop
          className={cn('min-h-full min-w-full', full ? 'w-max p-0' : 'flex items-center p-4 sm:p-12')}
        >
          <button
            type="button"
            onClick={toggleZoom}
            aria-pressed={full}
            aria-label="Show at full size"
            className={cn('block', full ? 'cursor-zoom-out' : 'mx-auto w-full cursor-zoom-in')}
          >
            <img src={withBase(src)} alt={alt} className={cn('block h-auto', full ? 'max-w-none' : 'w-full')} />
          </button>
        </div>
      </dialog>
    </>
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
