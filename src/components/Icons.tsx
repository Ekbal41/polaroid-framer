import type { SVGProps } from 'react';

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number | string;
  strokeWidth?: number;
};

function Base({ size = 24, strokeWidth = 2, children, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export const AlertCircle = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5" />
    <path d="M12 16.5h.01" />
  </Base>
);

export const ArrowUpRight = (props: IconProps) => (
  <Base {...props}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </Base>
);

export const Camera = (props: IconProps) => (
  <Base {...props}>
    <path d="M3 8.5h3.5L8.5 6h7l2 2.5H21v10.5H3z" />
    <circle cx="12" cy="13.5" r="3.4" />
  </Base>
);

export const CalendarDays = (props: IconProps) => (
  <Base {...props}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M8 3v4M16 3v4M3.5 10h17" />
    <path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
  </Base>
);

export const Download = (props: IconProps) => (
  <Base {...props}>
    <path d="M12 3.5v11" />
    <path d="m7.5 10 4.5 4.5 4.5-4.5" />
    <path d="M4 20h16" />
  </Base>
);

export const ImagePlus = (props: IconProps) => (
  <Base {...props}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="8.5" cy="9" r="1.4" />
    <path d="m4 17 4.5-4.5 3.5 3 2-2L20 18" />
    <path d="M14 8v5M11.5 10.5h5" />
  </Base>
);

export const LoaderCircle = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="9" opacity="0.22" />
    <path d="M21 12a9 9 0 0 0-6.4-8.6" />
  </Base>
);

export const LockKeyhole = (props: IconProps) => (
  <Base {...props}>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    <path d="M12 14v3" />
  </Base>
);

export const RefreshCw = (props: IconProps) => (
  <Base {...props}>
    <path d="M20 11a8 8 0 0 0-13.7-5.6L4 8" />
    <path d="M4 4v4h4" />
    <path d="M4 13a8 8 0 0 0 13.7 5.6L20 16" />
    <path d="M20 20v-4h-4" />
  </Base>
);

export const RotateCcw = (props: IconProps) => (
  <Base {...props}>
    <path d="M3.5 11.5a8.5 8.5 0 1 1 2.6 6.1" />
    <path d="M3.5 5v6.5H10" />
  </Base>
);

export const ScanLine = (props: IconProps) => (
  <Base {...props}>
    <path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5" />
    <path d="M4 12h16" />
  </Base>
);

export const Share2 = (props: IconProps) => (
  <Base {...props}>
    <circle cx="18" cy="5.5" r="2.2" />
    <circle cx="6" cy="12" r="2.2" />
    <circle cx="18" cy="18.5" r="2.2" />
    <path d="m8.1 10.9 7.8-4.3M8.1 13.1l7.8 4.3" />
  </Base>
);

export const Sparkles = (props: IconProps) => (
  <Base {...props}>
    <path d="m12 3 1.8 4.6L18.5 9.5l-4.7 1.9L12 16l-1.8-4.6L5.5 9.5l4.7-1.9L12 3Z" />
    <path d="m18.5 15.5.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
  </Base>
);

export const Moon = (props: IconProps) => (
  <Base {...props}>
    <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 1 0 10.5 10.5Z" />
  </Base>
);

export const Sun = (props: IconProps) => (
  <Base {...props}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6" />
  </Base>
);

export const WifiOff = (props: IconProps) => (
  <Base {...props}>
    <path d="m2 2 20 20" />
    <path d="M8.6 16.5a5 5 0 0 1 6.8 0" />
    <path d="M5.2 13a10 10 0 0 1 3.1-1.8M18.8 13a10 10 0 0 0-3.1-1.8" />
    <path d="M2.2 9.2A15 15 0 0 1 7 6.3M21.8 9.2a15 15 0 0 0-4.8-2.9" />
    <path d="M12 20h.01" />
  </Base>
);

export const X = (props: IconProps) => (
  <Base {...props}>
    <path d="M6 6 18 18M18 6 6 18" />
  </Base>
);
