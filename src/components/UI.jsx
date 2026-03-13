import React from 'react';

// ─── Status Bar ───────────────────────────────────────────────────────────────
export function StatusBar() {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  return (
    <div className="status-bar">
      <span>{time}</span>
      <span>●●● 4G ▬</span>
    </div>
  );
}

// ─── Back button ─────────────────────────────────────────────────────────────
export function BackBtn({ onClick, light = true }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 6,
      background: 'none', border: 'none', cursor: 'pointer',
      color: light ? '#a8c8f0' : 'var(--text-secondary)',
      fontSize: 13, fontWeight: 500, fontFamily: 'var(--font-sans)',
      padding: '4px 0', marginBottom: 14,
    }}>
      ← Back
    </button>
  );
}

// ─── Section label ────────────────────────────────────────────────────────────
export function SectionLabel({ children, style }) {
  return (
    <div style={{
      fontSize: 10, fontWeight: 600, letterSpacing: '0.1em',
      textTransform: 'uppercase', color: 'var(--text-secondary)',
      marginBottom: 12, ...style,
    }}>{children}</div>
  );
}

// ─── Wait badge ───────────────────────────────────────────────────────────────
export function WaitBadge({ mins }) {
  const level = mins <= 15 ? 'low' : mins <= 35 ? 'med' : 'hi';
  const colors = {
    low:  { bg: '#e8faf0', border: '#a8dfc0', text: '#1a7a42' },
    med:  { bg: '#fff3e8', border: '#f5d4b0', text: '#b05a10' },
    hi:   { bg: '#fef0ef', border: '#f5c0bc', text: '#b02818' },
  };
  const c = colors[level];
  return (
    <span style={{
      background: c.bg, border: `1px solid ${c.border}`,
      borderRadius: 99, padding: '3px 10px',
      fontSize: 11, fontWeight: 600, color: c.text,
      whiteSpace: 'nowrap',
    }}>
      ⏱ {mins} mins
    </span>
  );
}

// ─── Live dot ─────────────────────────────────────────────────────────────────
export function LiveDot() {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: 'rgba(255,255,255,0.15)', borderRadius: 99,
      padding: '4px 10px',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#6fe87a', display: 'inline-block', animation: 'pulse 1.4s ease-in-out infinite' }} />
      <span style={{ fontSize: 10, color: '#e8f4ff', fontWeight: 600, letterSpacing: '0.05em' }}>LIVE</span>
    </span>
  );
}

// ─── Progress ring ────────────────────────────────────────────────────────────
export function ProgressRing({ pct, size = 100 }) {
  const r = (size / 2) - 8;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e2eaf4" strokeWidth={8} />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none" stroke="#1e5fa8" strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)', textAlign: 'center',
      }}>
        <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--blue-deep)', fontFamily: 'var(--font-mono)' }}>{pct}%</div>
        <div style={{ fontSize: 9, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>to turn</div>
      </div>
    </div>
  );
}

// ─── Bottom nav ───────────────────────────────────────────────────────────────
export function BottomNav({ active = 'home', onNavigate }) {
  const items = [
    { id: 'home', icon: '⊞', label: 'Home' },
    { id: 'explore', icon: '◎', label: 'Explore' },
    { id: 'tokens', icon: '⊡', label: 'Tokens' },
    { id: 'profile', icon: '◉', label: 'Profile' },
  ];
  return (
    <div style={{
      background: 'var(--card)', borderTop: '1px solid var(--border)',
      padding: '10px 0 8px', display: 'flex', flexShrink: 0,
    }}>
      {items.map(item => (
        <div key={item.id}
          onClick={() => onNavigate && onNavigate(item.id)}
          style={{
            flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: 3, cursor: 'pointer', opacity: item.id === active ? 1 : 0.5,
            transition: 'opacity 0.15s',
          }}>
          <div style={{ fontSize: 18 }}>{item.icon}</div>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: '0.04em', color: item.id === active ? 'var(--blue-mid)' : 'var(--text-secondary)' }}>{item.label}</div>
        </div>
      ))}
    </div>
  );
}
