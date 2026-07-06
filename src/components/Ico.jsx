// Tiny inline SVG icon set — keeps bundle small, no external deps
const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export const Ico = {
  dashboard: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <rect x="3" y="3" width="7" height="9" rx="1" {...stroke} />
      <rect x="14" y="3" width="7" height="5" rx="1" {...stroke} />
      <rect x="14" y="12" width="7" height="9" rx="1" {...stroke} />
      <rect x="3" y="16" width="7" height="5" rx="1" {...stroke} />
    </svg>
  ),
  car: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M5 17h14M5 17l1.5-5.5A2 2 0 0 1 8.5 10h7a2 2 0 0 1 2 1.5L19 17M5 17v2M19 17v2M7 13h10" {...stroke} />
      <circle cx="8" cy="17" r="1.5" {...stroke} />
      <circle cx="16" cy="17" r="1.5" {...stroke} />
    </svg>
  ),
  users: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <circle cx="9" cy="9" r="3" {...stroke} />
      <path d="M3 19a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 19a5 5 0 0 0-3-4.6" {...stroke} />
    </svg>
  ),
  wrench: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.4-2.4 2.3-2.3Z" {...stroke} />
    </svg>
  ),
  calendar: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <rect x="3" y="5" width="18" height="16" rx="2" {...stroke} />
      <path d="M3 9h18M8 3v4M16 3v4" {...stroke} />
    </svg>
  ),
  package: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M3 7l9-4 9 4-9 4-9-4Z" {...stroke} />
      <path d="M3 7v10l9 4 9-4V7M12 11v10" {...stroke} />
    </svg>
  ),
  receipt: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M5 3h14v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5V3Z" {...stroke} />
      <path d="M8 8h8M8 12h8M8 16h5" {...stroke} />
    </svg>
  ),
  settings: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <circle cx="12" cy="12" r="3" {...stroke} />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" {...stroke} />
    </svg>
  ),
  plus: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M12 5v14M5 12h14" {...stroke} strokeWidth={2} />
    </svg>
  ),
  search: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <circle cx="11" cy="11" r="7" {...stroke} />
      <path d="m20 20-3.5-3.5" {...stroke} />
    </svg>
  ),
  download: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" {...stroke} />
    </svg>
  ),
  upload: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M12 21V9m0 0 4 4m-4-4-4 4M4 7V4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v3" {...stroke} />
    </svg>
  ),
  edit: (p) => (
    <svg viewBox="0 0 24 24" width={14} height={14} {...p}>
      <path d="M4 20h4l11-11-4-4L4 16v4Z" {...stroke} />
      <path d="m14 5 4 4" {...stroke} />
    </svg>
  ),
  trash: (p) => (
    <svg viewBox="0 0 24 24" width={14} height={14} {...p}>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" {...stroke} />
    </svg>
  ),
  close: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M6 6l12 12M18 6 6 18" {...stroke} strokeWidth={2} />
    </svg>
  ),
  check: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="m5 12 5 5L20 7" {...stroke} strokeWidth={2} />
    </svg>
  ),
  arrowUp: (p) => (
    <svg viewBox="0 0 24 24" width={12} height={12} {...p}>
      <path d="M12 19V5M5 12l7-7 7 7" {...stroke} strokeWidth={2} />
    </svg>
  ),
  arrowDown: (p) => (
    <svg viewBox="0 0 24 24" width={12} height={12} {...p}>
      <path d="M12 5v14M5 12l7 7 7-7" {...stroke} strokeWidth={2} />
    </svg>
  ),
  euro: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M18 6a8 8 0 1 0 0 12M5 10h8M5 14h8" {...stroke} />
    </svg>
  ),
  lock: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <rect x="4" y="11" width="16" height="10" rx="2" {...stroke} />
      <path d="M8 11V7a4 4 0 1 1 8 0v4" {...stroke} />
    </svg>
  ),
  eye: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" {...stroke} />
      <circle cx="12" cy="12" r="3" {...stroke} />
    </svg>
  ),
  eyeOff: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M3 3l18 18M9.9 5.1A11 11 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-2.2 3M6.5 6.5C3.5 8.5 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1M9.9 9.9a3 3 0 0 0 4.2 4.2" {...stroke} />
    </svg>
  ),
  sun: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <circle cx="12" cy="12" r="4" {...stroke} />
      <path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" {...stroke} />
    </svg>
  ),
  moon: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" {...stroke} />
    </svg>
  ),
  logOut: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" {...stroke} />
    </svg>
  ),
  arrowRight: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M5 12h14m0 0-6-6m6 6-6 6" {...stroke} strokeWidth={2} />
    </svg>
  ),
  bar: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M3 3v18h18M8 17V9M12 17V6M16 17v-4" {...stroke} />
    </svg>
  ),
  bell: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21a2 2 0 0 0 4 0" {...stroke} />
    </svg>
  ),
  fileText: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z" {...stroke} />
      <path d="M14 3v6h6M8 13h8M8 17h5" {...stroke} />
    </svg>
  ),
  clipboard: (p) => (
    <svg viewBox="0 0 24 24" width={16} height={16} {...p}>
      <rect x="8" y="2" width="8" height="4" rx="1" {...stroke} />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" {...stroke} />
      <path d="M9 12h6M9 16h4" {...stroke} />
    </svg>
  ),
}
