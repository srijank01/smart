import React, { useState } from 'react';
import { INSTITUTIONS } from '../data';
import { useQueue } from '../context/QueueContext';
import { formatToken } from '../data';

export default function AdminPanel() {
  const { queueState, serveNext, resetDept, bookedToken } = useQueue();
  const [lastAction, setLastAction] = useState(null);
  const [activeInstId, setActiveInstId] = useState(INSTITUTIONS[0].id);

  function handleServeNext(deptId, deptName, prefix) {
    serveNext(deptId);
    setLastAction({ type: 'serve', deptName, token: formatToken(prefix, queueState[deptId]?.currentServing + 1), ts: Date.now() });
  }

  function handleReset(deptId, deptName) {
    const ds = queueState[deptId];
    if (!ds) return;
    const start = Math.floor(ds.nextToken * 0.5);
    resetDept(deptId, start);
    setLastAction({ type: 'reset', deptName, ts: Date.now() });
  }

  const activeInst = INSTITUTIONS.find(i => i.id === activeInstId);

  return (
    <div className="admin-shell">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <div style={{
            background: 'linear-gradient(135deg, #1a3a6b, #1e5fa8)',
            borderRadius: 12, padding: '10px 14px',
            fontSize: 22,
          }}>⚙️</div>
          <div>
            <div style={{ color: '#fff', fontSize: 24, fontWeight: 600, fontFamily: 'DM Sans, sans-serif', letterSpacing: '-0.02em' }}>SmartQueue Admin</div>
            <div style={{ color: '#6b82a8', fontSize: 13, fontFamily: 'DM Sans, sans-serif' }}>Queue control panel · Changes sync live to all tabs</div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <a href="/" style={{
              background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 10, padding: '8px 16px', color: '#a8c8f0',
              fontSize: 13, textDecoration: 'none', fontFamily: 'DM Sans, sans-serif',
            }}>← User View</a>
          </div>
        </div>

        {/* How-to banner */}
        <div style={{
          background: 'rgba(30,95,168,0.15)', border: '1px solid rgba(30,95,168,0.3)',
          borderRadius: 12, padding: '12px 16px', marginTop: 12,
          display: 'flex', alignItems: 'flex-start', gap: 10,
        }}>
          <span style={{ fontSize: 16 }}>💡</span>
          <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 13, color: '#a8c8f0', lineHeight: 1.6 }}>
            <strong style={{ color: '#e8f4ff' }}>Demo instructions:</strong> Open the User View in another tab and book a token.
            Then return here and click <strong style={{ color: '#4499e8' }}>Serve Next →</strong> to advance the queue.
            The user's Live Tracking screen will update in real-time via localStorage sync (no refresh needed).
          </div>
        </div>
      </div>

      {/* Last action toast */}
      {lastAction && (
        <div key={lastAction.ts} style={{
          background: lastAction.type === 'serve' ? 'rgba(11,163,116,0.15)' : 'rgba(224,123,26,0.15)',
          border: `1px solid ${lastAction.type === 'serve' ? 'rgba(11,163,116,0.35)' : 'rgba(224,123,26,0.35)'}`,
          borderRadius: 10, padding: '10px 16px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 8,
          fontFamily: 'DM Sans, sans-serif', fontSize: 13,
          animation: 'slideUp 0.3s ease',
        }}>
          <span>{lastAction.type === 'serve' ? '✅' : '🔄'}</span>
          <span style={{ color: '#e8f4ff' }}>
            {lastAction.type === 'serve'
              ? `Served ${lastAction.token} in ${lastAction.deptName}`
              : `Reset ${lastAction.deptName} queue`}
          </span>
          <span style={{ marginLeft: 'auto', color: '#6b82a8', fontSize: 11 }}>
            {new Date(lastAction.ts).toLocaleTimeString()}
          </span>
        </div>
      )}

      {/* Booked token status */}
      {bookedToken && (
        <div style={{
          background: 'rgba(68,153,232,0.12)', border: '1px solid rgba(68,153,232,0.3)',
          borderRadius: 12, padding: '14px 16px', marginBottom: 20,
          fontFamily: 'DM Sans, sans-serif',
        }}>
          <div style={{ color: '#4499e8', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', marginBottom: 6 }}>ACTIVE USER TOKEN (this browser)</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 24, color: '#e8f4ff', fontWeight: 500 }}>{bookedToken.tokenStr}</span>
              <span style={{ color: '#6b82a8', fontSize: 13, marginLeft: 10 }}>{bookedToken.deptName} · {bookedToken.instName}</span>
            </div>
            {queueState[bookedToken.deptId] && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#4499e8', fontSize: 12, fontWeight: 600 }}>
                  {Math.max(0, bookedToken.tokenNumber - queueState[bookedToken.deptId].currentServing - 1)} ahead
                </div>
                <div style={{ color: '#6b82a8', fontSize: 11 }}>
                  Now serving: {formatToken(bookedToken.prefix, queueState[bookedToken.deptId].currentServing)}
                </div>
              </div>
            )}
          </div>
          {bookedToken.deptId && (
            <button
              onClick={() => handleServeNext(bookedToken.deptId, bookedToken.deptName, bookedToken.prefix)}
              style={{
                marginTop: 10, background: 'linear-gradient(135deg, #0ba374, #09956a)',
                border: 'none', borderRadius: 10, padding: '10px 20px',
                color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif', width: '100%',
                letterSpacing: '0.02em',
              }}>
              ▶ Serve Next in User's Department
            </button>
          )}
        </div>
      )}

      {/* Institution tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {INSTITUTIONS.map(inst => (
          <button
            key={inst.id}
            onClick={() => setActiveInstId(inst.id)}
            style={{
              background: activeInstId === inst.id ? 'rgba(30,95,168,0.35)' : 'rgba(255,255,255,0.05)',
              border: `1px solid ${activeInstId === inst.id ? 'rgba(30,95,168,0.6)' : 'rgba(255,255,255,0.1)'}`,
              borderRadius: 10, padding: '8px 14px', cursor: 'pointer',
              color: activeInstId === inst.id ? '#e8f4ff' : '#6b82a8',
              fontSize: 13, fontFamily: 'DM Sans, sans-serif',
              transition: 'all 0.15s',
            }}>
            {inst.icon} {inst.shortName}
          </button>
        ))}
      </div>

      {/* Department control grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14 }}>
        {activeInst.departments.map(dept => {
          const ds = queueState[dept.id];
          if (!ds) return null;
          const remaining = ds.nextToken - ds.currentServing - 1;
          return (
            <div
              key={dept.id}
              style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 16, padding: '20px',
              }}>
              {/* Dept header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <span style={{ fontSize: 22 }}>{dept.icon}</span>
                <div>
                  <div style={{ color: '#e8f4ff', fontSize: 15, fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }}>{dept.name}</div>
                  <div style={{ color: '#6b82a8', fontSize: 11, fontFamily: 'DM Sans, sans-serif' }}>{activeInst.name}</div>
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16 }}>
                {[
                  { label: 'Now Serving', val: formatToken(dept.prefix, ds.currentServing), color: '#4499e8' },
                  { label: 'Next Token', val: formatToken(dept.prefix, ds.nextToken), color: '#e8f4ff' },
                  { label: 'In Queue', val: remaining, color: remaining > 10 ? '#e07b1a' : '#0ba374' },
                ].map(s => (
                  <div key={s.label} style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: '10px 8px', textAlign: 'center' }}>
                    <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 16, fontWeight: 500, color: s.color }}>{s.val}</div>
                    <div style={{ fontSize: 9, color: '#6b82a8', fontFamily: 'DM Sans, sans-serif', marginTop: 2, letterSpacing: '0.05em' }}>{s.label.toUpperCase()}</div>
                  </div>
                ))}
              </div>

              {/* Progress bar */}
              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 99, height: 4, marginBottom: 14, overflow: 'hidden' }}>
                <div style={{
                  height: '100%', background: 'linear-gradient(90deg, #1e5fa8, #4499e8)',
                  borderRadius: 99, width: `${Math.min(100, (ds.currentServing / Math.max(1, ds.nextToken)) * 100)}%`,
                  transition: 'width 0.5s ease',
                }} />
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={() => handleServeNext(dept.id, dept.name, dept.prefix)}
                  style={{
                    flex: 1, background: 'linear-gradient(135deg, #1e5fa8, #4499e8)',
                    border: 'none', borderRadius: 10, padding: '11px',
                    color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                    fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s',
                    letterSpacing: '0.02em',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
                  onMouseLeave={e => e.currentTarget.style.transform = ''}>
                  ▶ Serve Next
                </button>
                <button
                  onClick={() => handleReset(dept.id, dept.name)}
                  style={{
                    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 10, padding: '11px 14px',
                    color: '#6b82a8', fontSize: 12, cursor: 'pointer',
                    fontFamily: 'DM Sans, sans-serif', transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = '#a8c8f0'}
                  onMouseLeave={e => e.currentTarget.style.color = '#6b82a8'}>
                  ↺ Reset
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
        <div style={{ color: '#6b82a8', fontSize: 12, fontFamily: 'DM Sans, sans-serif' }}>
          SmartQueue Admin · All changes persist in localStorage and broadcast to open tabs via storage events
        </div>
      </div>
    </div>
  );
}
