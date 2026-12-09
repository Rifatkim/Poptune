'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { X } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: ReactNode;
  onClear?: () => void;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, leftIcon, onClear, className, id, value, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hasValue = typeof value === 'string' ? value.length > 0 : Boolean(value);

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[14px] font-bold tracking-tight text-[var(--ink)]"
          >
            {label}
          </label>
        )}
        <div
          className={cn(
            'relative flex min-h-[48px] w-full items-center rounded-[12px] border-[2.5px] bg-[var(--card)] shadow-[var(--shadow-sm)] transition-colors',
            error ? 'border-[var(--danger)]' : 'border-[var(--ink)]',
            'focus-within:ring-[2.5px] focus-within:ring-[var(--action)] focus-within:ring-offset-2 focus-within:ring-offset-[var(--paper)]',
          )}
        >
          {leftIcon && (
            <span className="pointer-events-none flex items-center pl-3.5 text-[var(--ink)]" aria-hidden="true">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            value={value}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className={cn(
              'h-full w-full appearance-none bg-transparent px-3.5 py-2.5 text-[16px] font-medium text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus-visible:outline-none',
              leftIcon && 'pl-2.5',
              onClear && hasValue && 'pr-12',
              className,
            )}
            {...props}
          />
          {onClear && hasValue && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Hapus"
              className="absolute right-1 flex h-[44px] w-[44px] items-center justify-center rounded-full text-[var(--ink)] cursor-pointer"
            >
              <X size={18} weight="bold" aria-hidden="true" />
            </button>
          )}
        </div>
        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-[13px] font-bold text-[var(--danger)]"
          >
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = 'Input';
