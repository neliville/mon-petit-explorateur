import { ArrowLeft, House, Compass, RotateCcw, Gem } from 'lucide-preact';
import { STATES } from '../../engines/masteryEngine.js';
import { back } from '../../app/router.js';

export function Button({ variant = 'default', size, block, class: cls = '', children, ...rest }) {
  const classes = ['btn', variant !== 'default' && `btn--${variant}`, size && `btn--${size}`, block && 'btn--block', cls].filter(Boolean).join(' ');
  return (
    <button type="button" class={classes} {...rest}>
      {children}
    </button>
  );
}

export function IconButton({ label, children, ...rest }) {
  return (
    <button type="button" class="icon-btn" aria-label={label} title={label} {...rest}>
      {children}
    </button>
  );
}

/** Mascotte originale « Pip la boussole ». */
export function MascotFace({ size = 72, mood = 'happy' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M22 34 Q50 2 78 34 Z" fill="#2DAA85" />
      <rect x="18" y="32" width="64" height="8" rx="4" fill="#237A57" />
      <circle cx="50" cy="60" r="34" fill="#FFC857" />
      <circle cx="50" cy="60" r="27" fill="#FFF8E6" />
      <circle cx="39" cy="56" r="5" fill="#25324A" />
      <circle cx="61" cy="56" r="5" fill="#25324A" />
      <circle cx="40.5" cy="54.5" r="1.6" fill="#fff" />
      <circle cx="62.5" cy="54.5" r="1.6" fill="#fff" />
      {mood === 'happy' && <path d="M40 68 Q50 78 60 68" stroke="#25324A" stroke-width="4" fill="none" stroke-linecap="round" />}
      {mood === 'think' && <path d="M42 71 L58 69" stroke="#25324A" stroke-width="4" stroke-linecap="round" />}
      {mood === 'wow' && <circle cx="50" cy="71" r="5" fill="#25324A" />}
      <circle cx="31" cy="66" r="4" fill="#F28B82" opacity="0.6" />
      <circle cx="69" cy="66" r="4" fill="#F28B82" opacity="0.6" />
    </svg>
  );
}

export function Mascot({ children, mood }) {
  return (
    <div class="mascot">
      <MascotFace mood={mood} />
      <div class="mascot__bubble" role="status">{children}</div>
    </div>
  );
}

export function Avatar({ profile, size }) {
  return (
    <span class={`avatar ${size === 'lg' ? 'avatar--lg' : ''}`} style={{ background: profile?.avatarColor ?? '#6759D1' }} aria-hidden="true">
      {profile?.avatar ?? '🦊'}
    </span>
  );
}

export function StatePill({ state = 'NOT_ASSESSED', child = false }) {
  const s = STATES[state] ?? STATES.NOT_ASSESSED;
  const icons = { NOT_ASSESSED: '○', NEEDS_PRACTICE: '◔', DEVELOPING: '◑', ACQUIRED: '●', MASTERED: '★' };
  return (
    <span class={`pill pill--${s.code}`}>
      <span aria-hidden="true">{icons[s.code]}</span>
      {child ? s.childLabel : s.label}
    </span>
  );
}

export function ProgressBar({ value, max = 100, color, label }) {
  const pct = max ? Math.round((100 * value) / max) : 0;
  return (
    <div class="progress" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label} style={{ '--bar': color }}>
      <span style={{ width: `${Math.min(100, pct)}%` }} />
    </div>
  );
}

export function PageHeader({ title, fallback = '/', right }) {
  return (
    <div class="topbar">
      <div class="topbar__title">
        <IconButton label="Retour" onClick={() => back(fallback)}>
          <ArrowLeft size={26} />
        </IconButton>
        <h1 style={{ fontSize: '24px' }}>{title}</h1>
      </div>
      {right}
    </div>
  );
}

const NAV = [
  { href: '#/', label: 'Accueil', icon: House, match: (p) => p === '/' },
  { href: '#/explorer', label: 'Explorer', icon: Compass, match: (p) => p.startsWith('/explorer') || p.startsWith('/competence') },
  { href: '#/reviser', label: 'Réviser', icon: RotateCcw, match: (p) => p.startsWith('/reviser') },
  { href: '#/tresors', label: 'Mes trésors', icon: Gem, match: (p) => p.startsWith('/tresors') },
];

export function BottomNav({ path }) {
  return (
    <nav class="bottom-nav" aria-label="Navigation principale">
      {NAV.map(({ href, label, icon: Icon, match }) => (
        <a key={href} href={href} aria-current={match(path) ? 'page' : undefined}>
          <span class="bottom-nav__icon"><Icon size={26} strokeWidth={2.4} /></span>
          {label}
        </a>
      ))}
    </nav>
  );
}

export function WorldIcon({ name, size = 26 }) {
  const map = { trees: '🌳', palmtree: '🏝️', globe: '🪐', languages: '🗺️', handshake: '🤝', palette: '🎨', trophy: '🏅' };
  return <span style={{ fontSize: `${size}px` }} aria-hidden="true">{map[name] ?? '⭐'}</span>;
}
