import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Arrow, type ArrowDirection } from './Arrow';
import { SmartLink } from './SmartLink';

type Variant = 'primary' | 'secondary';
type Size = 'md' | 'lg';

const base =
  'group inline-flex min-h-11 items-center justify-between gap-6 rounded-sm font-sans font-medium uppercase tracking-[0.08em] transition-colors duration-150 select-none';

const variants: Record<Variant, string> = {
  primary: 'bg-accent-ink text-on-accent hover:bg-ink hover:text-background',
  secondary: 'border border-line-strong text-ink hover:bg-ink hover:text-background',
};

const sizes: Record<Size, string> = {
  md: 'px-5 py-3 text-[0.8125rem]',
  lg: 'px-6 py-4 text-small',
};

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  arrow?: ArrowDirection | false;
  className?: string;
}

type LinkButtonProps = CommonProps & { href: string; download?: boolean | string };
type NativeButtonProps = CommonProps & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

/** Primary call-to-action. Renders a link when `href` is given, otherwise a <button>. */
export function Button(props: LinkButtonProps | NativeButtonProps) {
  const { children, variant = 'primary', size = 'md', arrow = 'e', className } = props;
  const classes = cn(base, variants[variant], sizes[size], className);
  const content = (
    <>
      <span>{children}</span>
      {arrow && <Arrow direction={arrow} />}
    </>
  );

  if (props.href !== undefined) {
    const { href, download } = props as LinkButtonProps;
    return (
      <SmartLink href={href} className={classes} download={download}>
        {content}
      </SmartLink>
    );
  }

  const { variant: _v, size: _s, arrow: _a, className: _c, children: _ch, href: _h, ...buttonProps } = props as NativeButtonProps;
  return (
    <button type="button" className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
