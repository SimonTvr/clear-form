// 16 px icons from the design system (1.5 px stroke). Colour follows `currentColor`.
const PATHS: Record<string, React.ReactNode> = {
  check: <path d="M3.5 8.5L6.5 11.5L12.5 4.5" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />,
  question: (
    <>
      <path d="M6 6.2C6 5 6.9 4.2 8 4.2C9.1 4.2 10 5 10 6C10 7.4 8 7.6 8 9.2" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="8" cy="11.9" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  dot: <circle cx="8" cy="8" r="3.5" fill="currentColor" stroke="none" />,
  pencil: <path d="M10.5 3.5L12.5 5.5L6 12H4V10L10.5 3.5Z" strokeWidth="1.5" strokeLinejoin="round" />,
  empty: <circle cx="8" cy="8" r="4.5" strokeWidth="1.5" strokeDasharray="2 2" />,
  mic: (
    <>
      <rect x="5.75" y="2" width="4.5" height="7.5" rx="2.25" strokeWidth="1.5" />
      <path d="M3.5 7.5C3.5 10 5.5 12 8 12C10.5 12 12.5 10 12.5 7.5M8 12V14" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  send: <path d="M8 13V3M8 3L4 7M8 3L12 7" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />,
  lock: (
    <>
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" strokeWidth="1.5" />
      <path d="M5.5 7V5.5C5.5 4.1 6.6 3 8 3C9.4 3 10.5 4.1 10.5 5.5V7" strokeWidth="1.5" />
    </>
  ),
  alert: (
    <>
      <path d="M8 2.5L14 13H2L8 2.5Z" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 6.5V9" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="11" r="0.8" fill="currentColor" stroke="none" />
    </>
  ),
};

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true" focusable="false">
      {PATHS[name]}
    </svg>
  );
}
