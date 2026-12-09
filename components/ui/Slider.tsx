'use client';

import * as RadixSlider from '@radix-ui/react-slider';
import { cn } from '@/lib/cn';

export interface SliderProps {
  value: number[];
  max: number;
  step?: number;
  disabled?: boolean;
  onValueChange?: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  'aria-label': string;
  className?: string;
}

export function Slider({
  value,
  max,
  step = 0.5,
  disabled,
  onValueChange,
  onValueCommit,
  'aria-label': ariaLabel,
  className,
}: SliderProps) {
  return (
    <RadixSlider.Root
      value={value}
      max={Math.max(max, 1)}
      step={step}
      disabled={disabled}
      onValueChange={onValueChange}
      onValueCommit={onValueCommit}
      aria-label={ariaLabel}
      className={cn(
        'relative flex h-[44px] w-full touch-none select-none items-center cursor-pointer',
        className,
      )}
    >
      <RadixSlider.Track className="relative h-[8px] w-full grow overflow-hidden rounded-full border-[2px] border-[var(--ink)] bg-[var(--card)]">
        <RadixSlider.Range className="absolute h-full bg-[var(--ink)]" />
      </RadixSlider.Track>
      <RadixSlider.Thumb className="block h-[22px] w-[22px] rounded-[4px] border-[2.5px] border-[var(--ink)] bg-[var(--now)] shadow-[2px_2px_0_var(--ink)] focus-visible:outline-[3px] focus-visible:outline-[var(--action)] focus-visible:outline-offset-2" />
    </RadixSlider.Root>
  );
}
