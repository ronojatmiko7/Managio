// Duotone icons: stroke in currentColor, fill in primary tint (spec: Visual identity)
const tint = 'var(--primary-tint-2)';
const base = { width: 22, height: 22, viewBox: '0 0 24 24', 'aria-hidden': true, fill: 'none' };

export const Logo = ({ size = 32 }) => (
  <img src="/logo.png" width={size} height={size} alt="" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }} />
);

export const Back = () => (
  <svg {...base} width={20} height={20}><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Close = () => (
  <svg {...base} width={18} height={18}><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
);
export const Chevron = ({ color = 'currentColor' }) => (
  <svg {...base} width={20} height={20}><path d="M9 6l6 6-6 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const ChevronDown = () => (
  <svg {...base} width={20} height={20}><path d="M6 9l6 6 6-6" stroke="var(--primary-pressed)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Plus = ({ color = 'currentColor' }) => (
  <svg {...base} width={20} height={20}><path d="M12 5v14M5 12h14" stroke={color} strokeWidth="2.2" strokeLinecap="round" /></svg>
);
export const Play = () => (
  <svg {...base} width={18} height={18}><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
);
export const Lock = () => (
  <svg {...base} width={20} height={20} style={{ flexShrink: 0 }}>
    <rect x="5" y="10" width="14" height="10" rx="2.5" fill={tint} stroke="var(--primary-pressed)" strokeWidth="1.8" />
    <path d="M8 10V7.5a4 4 0 018 0V10" stroke="var(--primary-pressed)" strokeWidth="1.8" />
  </svg>
);
export const Check = ({ color = 'var(--on-primary)', size = 16 }) => (
  <svg {...base} width={size} height={size}><path d="M5 12.5l4.5 4.5L19 7.5" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const CheckCircle = ({ fill = 'var(--primary-tint)', stroke = 'var(--primary-pressed)' }) => (
  <svg {...base} style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="9" fill={fill} />
    <path d="M8 12.5l2.5 2.5L16 9.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Bell = () => (
  <svg {...base}><path d="M6 16V11a6 6 0 0112 0v5l2 2H4z" fill={tint} stroke="var(--primary-pressed)" strokeWidth="1.6" strokeLinejoin="round" /><path d="M10 20a2 2 0 004 0" stroke="var(--primary-pressed)" strokeWidth="1.6" /></svg>
);
export const Building = () => (
  <svg {...base}><path d="M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10l9-6 9 6z" fill={tint} stroke="var(--primary-pressed)" strokeWidth="1.6" strokeLinejoin="round" /></svg>
);
export const Chat = () => (
  <svg {...base}><path d="M4 6h12a2 2 0 012 2v6a2 2 0 01-2 2H9l-4 3v-3H4a2 2 0 01-2-2V8a2 2 0 012-2z" fill={tint} stroke="var(--primary-pressed)" strokeWidth="1.6" strokeLinejoin="round" /></svg>
);
export const Doc = () => (
  <svg {...base}><path d="M5 4h10l4 4v12H5z" fill={tint} stroke="var(--primary-pressed)" strokeWidth="1.6" strokeLinejoin="round" /><path d="M8 12h8M8 16h5" stroke="var(--primary-pressed)" strokeWidth="1.6" strokeLinecap="round" /></svg>
);
export const Warning = () => (
  <svg {...base}><path d="M12 3l9 16H3z" fill="var(--problem-tint)" stroke="var(--problem-text)" strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 10v4M12 17h.01" stroke="var(--problem-text)" strokeWidth="1.8" strokeLinecap="round" /></svg>
);
export const Calendar = () => (
  <svg {...base}><rect x="4" y="5" width="16" height="15" rx="3" fill="var(--good-tint)" stroke="var(--good-text)" strokeWidth="1.6" /><path d="M4 10h16M9 3v4M15 3v4" stroke="var(--good-text)" strokeWidth="1.6" strokeLinecap="round" /></svg>
);
export const TeamIcon = () => (
  <svg {...base} width={24} height={24}>
    <circle cx="9" cy="8.5" r="3.5" fill={tint} stroke="currentColor" strokeWidth="1.7" />
    <path d="M3 19a6 6 0 0112 0" fill={tint} stroke="currentColor" strokeWidth="1.7" />
    <circle cx="17" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="1.7" />
    <path d="M16 14a5 5 0 016 5" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);
export const BookIcon = () => (
  <svg {...base} width={24} height={24}>
    <path d="M4 5h6a2 2 0 012 2v12a2 2 0 00-2-2H4z" fill={tint} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M20 5h-6a2 2 0 00-2 2v12a2 2 0 012-2h6z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
  </svg>
);
export const ChartIcon = () => (
  <svg {...base} width={24} height={24}>
    <rect x="4" y="12" width="4" height="8" rx="1.5" fill={tint} stroke="currentColor" strokeWidth="1.7" />
    <rect x="10" y="8" width="4" height="12" rx="1.5" fill={tint} stroke="currentColor" strokeWidth="1.7" />
    <rect x="16" y="4" width="4" height="16" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);
export const Circle = () => (
  <svg {...base} width={20} height={20} style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="8.5" stroke="var(--placeholder-line)" strokeWidth="1.6" /></svg>
);
export const TrendDown = () => (
  <svg {...base}><path d="M3 7l6 6 4-4 8 8" stroke="var(--problem-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><path d="M15 17h6v-6" stroke="var(--problem-text)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Star = () => (
  <svg {...base}><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="var(--good-tint)" stroke="var(--good-text)" strokeWidth="1.6" strokeLinejoin="round" /></svg>
);

export const Lifebuoy = ({ size = 22 }) => (
  <svg {...base} width={size} height={size}>
    <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2" />
    <circle cx="12" cy="12" r="3.8" stroke="currentColor" strokeWidth="2" />
    <path d="M5.3 5.3l3.9 3.9M14.8 9.2l3.9-3.9M14.8 14.8l3.9 3.9M9.2 14.8l-3.9 3.9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
