'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'ghost' | 'icon';
export type ButtonSize = 'md' | 'lg' | 'play';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shadow?: 'sm' | 'md' | 'lg' | 'none';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border-[2.5px] border-[var(--ink)] bg-[var(--now)] text-[#121212] font-bold shadow-[var(--shadow-md)]',
  secondary:
    'border-[2.5px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] font-bold shadow-[var(--shadow-sm)]',
  destructive:
    'border-[2.5px] border-[var(--ink)] bg-[var(--danger)] text-[#121212] font-extrabold shadow-[var(--shadow-md)]',
  ghost:
    'border-[2px] border-transparent bg-transparent text-[var(--ink)] font-semibold shadow-none',
  icon:
    'border-[2px] border-[var(--ink)] bg-[var(--card)] text-[var(--ink)] shadow-[var(--shadow-sm)] rounded-full',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[44px] min-w-[44px] px-4 py-2 text-[15px] rounded-[12px]',
  lg: 'min-h-[52px] min-w-[44px] px-5 py-3 text-[16px] rounded-[12px]',
  play: 'w-[72px] h-[72px] min-h-[72px] min-w-[72px] p-0 rounded-full shadow-[var(--shadow-lg)]',
};

const SHADOW_OVERRIDE: Record<NonNullable<ButtonProps['shadow']>, string> = {
  sm: 'shadow-[var(--shadow-sm)]',
  md: 'shadow-[var(--shadow-md)]',
  lg: 'shadow-[var(--shadow-lg)]',
  none: 'shadow-none',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', shadow, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'nb-press inline-flex items-center justify-center gap-2 whitespace-nowrap select-none cursor-pointer',
          'focus-visible:outline-[3px] focus-visible:outline-[var(--action)] focus-visible:outline-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          variant === 'icon' && 'rounded-full px-0',
          shadow && SHADOW_OVERRIDE[shadow],
          className,
        )}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';
