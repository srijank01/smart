import React, { useState } from 'react';
import { INSTITUTIONS } from '../data';
import { useQueue } from '../context/QueueContext';
import { StatusBar, SectionLabel, WaitBadge, BottomNav } from '../components/UI';

export default function HomeScreen({ onSelectInst, onGoTracking }) {
  const [activeFilter, setActiveFilter] = useState(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const { queueState, bookedToken } = useQueue();

  const filters = [
    { id: 'health', icon: '🏥', label: 'Healthcare' },
    { id: 'bank',   icon: '🏦', label: 'Banking' },
    { id: 'govt',   icon: '🏛️', label: 'Government' },
  ];

  const visible = INSTITUTIONS.filter(i => !activeFilter || i.category === activeFilter);

  // For each institution, compute average wait across its depts
  function avgWait(inst) {
    const waits = inst.departments.map(dept => {
      const ds = queueState[dept.id];
      if (!ds) return 0;
      return (ds.nextToken - ds.currentServing - 1) * ds.waitPerPerson;
    });
    const avg = waits.reduce((a, b) => a + b, 0) / waits.length;
    return Math.max(0, Math.round(avg));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <StatusBar />

      {/* Header */}
      <div style={{
        background: 'linear-gradient(160deg, #0d1f3c 0%, #1e5fa8 100%)',
        padding: '16px 20px 24px', flexShrink: 0,
      }}>
        <div style={{ color: '#a8c8f0', fontSize: 12, marginBottom: 2 }}>Good morning, Priya 👋</div>
        <div style={{ color: '#fff', fontSize: 21, fontWeight: 600, letterSpacing: '-0.02em', marginBottom: 14, lineHeight: 1.25 }}>
          Skip the queue,<br />not the service.
        </div>

        {/* Search */}
        <div
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          style={{
            background: searchFocused ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.12)',
            border: `1px solid ${searchFocused ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.2)'}`,
            borderRadius: 12, padding: '10px 14px',
            display: 'flex', alignItems: 'center', gap: 8,
            transition: 'all 0.2s', cursor: 'text',
          }}>
          <span style={{ fontSize: 14, opacity: 0.7 }}>🔍</span>
          <input
            placeholder="Search hospitals, banks, offices…"
            style={{
              background: 'none', border: 'none', outline: 'none',
              color: '#fff', fontSize: 13, flex: 1, fontFamily: 'var(--font-sans)',
            }}
          />
        </div>

        {/* Active token pill */}
        {bookedToken && (
          <div
            onClick={onGoTracking}
            style={{
              marginTop: 12, background: 'rgba(110,232,122,0.18)',
              border: '1px solid rgba(110,232,122,0.35)',
              borderRadius: 10, padding: '8px 12px',
              display: 'flex', alignItems: 'center', gap: 8,
              cursor: 'pointer', animation: 'slideUp 0.3s ease',
            }}>
            <span style={{ fontSize: 12 }}>🎫</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: '#6fe87a', fontSize: 11, fontWeight: 600 }}>Active Token</div>
              <div style={{ color: '#fff', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
                {bookedToken.tokenStr} · {bookedToken.instName}
              </div>
            </div>
            <span style={{ color: '#6fe87a', fontSize: 12 }}>Track →</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', background: 'var(--surface)' }}>
        <SectionLabel>Quick filters</SectionLabel>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(activeFilter === f.id ? null : f.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: activeFilter === f.id ? 'var(--blue-deep)' : '#fff',
                border: `1px solid ${activeFilter === f.id ? 'var(--blue-deep)' : 'var(--border)'}`,
                borderRadius: 99, padding: '7px 14px',
                fontSize: 12, fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-sans)',
                color: activeFilter === f.id ? '#fff' : 'var(--blue-deep)',
                transition: 'all 0.15s',
              }}>
              <span style={{ fontSize: 13 }}>{f.icon}</span>
              {f.label}
            </button>
          ))}
        </div>

        <SectionLabel>Nearby in Kathmandu</SectionLabel>

        {visible.map(inst => {
          const wait = avgWait(inst);
          return (
            <div
              key={inst.id}
              onClick={() => onSelectInst(inst)}
              style={{
                background: 'var(--card)', borderRadius: 16, border: '1px solid var(--border)',
                padding: '14px 16px', marginBottom: 10, cursor: 'pointer',
                transition: 'all 0.18s', boxShadow: 'var(--shadow-card)',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lift)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = 'var(--shadow-card)'; }}
            >
              <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                  background: inst.category === 'health' ? '#e8f4ff' : inst.category === 'bank' ? '#e8faf0' : '#fef3e8',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                }}>{inst.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.3 }}>{inst.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>{inst.address}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 500 }}>📍 {inst.distance}</span>
                <WaitBadge mins={wait} />
              </div>
            </div>
          );
        })}
      </div>

      <BottomNav active="home" />
    </div>
  );
}
