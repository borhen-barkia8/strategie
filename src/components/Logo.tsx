import { useId } from 'react';

interface LogoMarkProps {
  className?: string;
}

/**
 * PulseTech mark: a rounded tile carrying an ECG pulse line.
 * Decorative — always rendered alongside a text wordmark or given
 * an external accessible label by the caller.
 */
export function LogoMark({ className = 'h-8 w-8' }: LogoMarkProps) {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
      <path
        d="M6.5 16.5h4.3l2.2-6.2 3.3 12.2 2.5-9 1.9 3h5.4"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="32"
          y2="32"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

interface LogoProps {
  /** `dark` wordmark for light surfaces, `light` for dark surfaces. */
  tone?: 'dark' | 'light';
  markClassName?: string;
  wordmarkClassName?: string;
  className?: string;
}

/**
 * Full PulseTech lockup: pulse mark + wordmark.
 * The surrounding link/button is responsible for the accessible name.
 */
export function Logo({
  tone = 'dark',
  markClassName = 'h-8 w-8',
  wordmarkClassName = 'text-[1.35rem]',
  className = '',
}: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className={markClassName} />
      <span
        className={[
          'font-display font-bold leading-none tracking-[-0.03em] whitespace-nowrap',
          tone === 'light' ? 'text-white' : 'text-[#0F1115]',
          wordmarkClassName,
        ].join(' ')}
      >
        PulseTech
      </span>
    </span>
  );
}
