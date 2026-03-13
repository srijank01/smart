import React, { useEffect, useRef, useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { StatusBar, BackBtn, LiveDot, ProgressRing, BottomNav } from '../components/UI';
import { formatToken } from '../data';

export default function TrackingScreen({ onBack, onCancelled }) {
  const { getLiveTrackingInfo, cancelToken, queueState } = useQueue();
  const [flash, setFlash] = useState(false);
  const prevServing = useRef(null);

  const info = getLiveTrackingInfo();

  // Flash when currentServing changes
  useEffect(() => {
    if (!info) return;
    const curr = info.deptState?.currentServing;
    if (prevServing.current !== null && prevServing.current !== curr) {
      setFlash(true);
      setTimeout(() => setFlash(false), 1000);
    }
    prevServing.current = curr;
  }, [info?.deptState?.currentServing]);

  function handleCancel() {
    if (window.confirm('Cancel your token? Your spot will be lost.')) {
      cancelToken();
      onCancelled();
    }
  }

  if (!info) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <StatusBar />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface)' }}>
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: 32 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎫</div>
            <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 6 }}>No active token</div>
            <div style={{ fontSize: 13 }}>Book a queue token first.</div>
            <button
              onClick={onBack}
              style={{
                marginTop: 20, background: 'var(--blue-mid)', color: '#fff',
                border: 'none', borderRadius: 12, padding: '12px 24px',
                fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)',
              }}>
              Browse Services
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { tokenStr, instName, deptName, deptState, position, waitMins, isServed, isNearby, pct, currentServingStr, prevServingStr, prefix } = info;

  // Build queue timeline dots (show 5: 2 behind serving, serving, you, 1 ahead if exists)
  const cs = deptState.currentServing;
  const myNum = info.tokenNumber;
  const dots = [];
  for (let i = cs - 1; i <= Math.min(myNum + 1, myNum); i++) {
    if (i < 1) continue;
    let state = 'done';
    if (i === cs) state = 'serving';
    else if (i > cs && i < myNum) state = 'pending';
    else if (i === myNum) state = 'mine';
    dots.push({ num: i, state, label: formatToken(prefix, i) });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <StatusBar />

      {/* Header */}
      <div style={{
        background: 'linear-gradient(160deg, #0d1f3c 0%, #1e5fa8 100%)',
        padding: '12px 20px 20px', flexShrink: 0,
      }}>
        <BackBtn onClick={onBack} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div style={{ color: '#a8c8f0', fontSize: 12, marginBottom: 3 }}>{instName}</div>
            <div style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>{deptName}</div>
          </div>
          <LiveDot />
        </div>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 14, background: 'var(--surface)', display: 'flex', flexDirection: 'column', gap: 10 }}>

        {/* Notification banner */}
        {isServed ? (
          <div style={{
            background: '#0ba374', borderRadius: 14, padding: '12px 14px',
            display: 'flex', alignItems: 'center', gap: 10,
            animation: 'popIn 0.3s ease',
          }}>
            <span style={{ fontSize: 20 }}>🎉</span>
            <div>
              <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>It's your turn!</div>
              <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11, marginTop: 1 }}>Please proceed to the counter now.</div>
            </div>
          </div>
        ) : isNearby ? (
          <div style={{
            background: 'var(--blue-mid)', borderRadius: 14, padding: '12px 14px',
            display: 'flex', alignItems: 'center', gap: 10,
            boxShadow: '0 0 0 0 rgba(30,95,168,0.4)',
            animation: 'slideUp 0.3s ease',
          }}>
            <span style={{ fontSize: 20 }}>🔔</span>
            <div>
              <div style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>You are {position} {position === 1 ? 'person' : 'people'} away!</div>
              <div style={{ color: '#a8c8f0', fontSize: 11, marginTop: 1 }}>Please head to the branch now.</div>
            </div>
          </div>
        ) : (
          <div style={{
            background: 'var(--card)', borderRadius: 14, padding: '12px 14px',
            display: 'flex', alignItems: 'center', gap: 10,
            border: '1px solid var(--border)',
          }}>
            <span style={{ fontSize: 18 }}>📱</span>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Stay updated</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 1 }}>We'll alert you when you're 4 away.</div>
            </div>
          </div>
        )}

        {/* Token card */}
        <div style={{
          background: 'var(--card)', borderRadius: 20, border: '1px solid var(--border)',
          padding: '20px 16px', textAlign: 'center',
          boxShadow: flash ? '0 0 0 3px rgba(30,95,168,0.3)' : 'var(--shadow-card)',
          transition: 'box-shadow 0.4s ease',
        }}>
          <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: 6 }}>Your token</div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 54, fontWeight: 500, color: 'var(--blue-deep)', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: 4 }}>{tokenStr}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 18 }}>{deptName} · {instName}</div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
            <ProgressRing pct={pct} size={96} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 3 }}>Position</div>
              <div style={{ fontSize: 32, fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', lineHeight: 1 }}>
                {isServed ? '🎯' : `#${position}`}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>
                {isServed ? 'Your turn!' : `ahead of you`}
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{
            background: flash ? '#e8f2fd' : 'var(--card)', flex: 1,
            borderRadius: 14, border: '1px solid var(--border)',
            padding: '14px', textAlign: 'center',
            transition: 'background 0.5s ease',
          }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 600, color: 'var(--blue-mid)' }}>{currentServingStr}</div>
            <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: 3 }}>Now serving</div>
          </div>
          <div style={{ background: 'var(--card)', flex: 1, borderRadius: 14, border: '1px solid var(--border)', padding: '14px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 22, fontWeight: 600, color: '#0ba374' }}>{prevServingStr}</div>
            <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: 3 }}>Just finished</div>
          </div>
        </div>

        {/* Wait card */}
        <div style={{ background: 'var(--card)', borderRadius: 14, border: '1px solid var(--border)', padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Estimated wait</div>
            <div>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 600, color: 'var(--text-primary)' }}>{isServed ? '0' : waitMins}</span>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', marginLeft: 3 }}>mins</span>
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ background: '#e2eaf4', borderRadius: 99, height: 8, overflow: 'hidden', marginBottom: 10 }}>
            <div style={{
              height: '100%', background: 'linear-gradient(90deg, var(--blue-mid), var(--blue-light))',
              borderRadius: 99, width: `${pct}%`, transition: 'width 1s ease',
            }} />
          </div>

          {/* Dot timeline */}
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
            {dots.slice(-5).map(dot => (
              <div key={dot.num} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                <div style={{
                  width: dot.state === 'mine' ? 12 : 8,
                  height: dot.state === 'mine' ? 12 : 8,
                  borderRadius: '50%',
                  background: dot.state === 'serving' ? '#4499e8' : dot.state === 'mine' ? 'var(--blue-deep)' : dot.state === 'done' ? 'var(--blue-mid)' : '#c8d8ea',
                  boxShadow: dot.state === 'serving' ? '0 0 0 3px rgba(68,153,232,0.3)' : dot.state === 'mine' ? '0 0 0 3px rgba(13,31,60,0.2)' : 'none',
                  transition: 'all 0.4s ease',
                  animation: dot.state === 'serving' ? 'pulse 1.5s ease-in-out infinite' : 'none',
                }} />
                <div style={{ fontSize: 9, fontFamily: 'var(--font-mono)', color: dot.state === 'mine' ? 'var(--blue-mid)' : 'var(--text-secondary)', fontWeight: dot.state === 'mine' ? 600 : 400 }}>{dot.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Cancel */}
        <button
          onClick={handleCancel}
          style={{
            background: '#fff', border: '1.5px solid #f0c0b8', borderRadius: 12,
            padding: 14, fontSize: 13, fontWeight: 600, color: '#c03020',
            cursor: 'pointer', fontFamily: 'var(--font-sans)', width: '100%',
            transition: 'all 0.15s', marginBottom: 4,
          }}
          onMouseEnter={e => e.target.style.background = '#fef0ef'}
          onMouseLeave={e => e.target.style.background = '#fff'}
        >
          ✕ Cancel Token
        </button>
      </div>

      <BottomNav active="tokens" />
    </div>
  );
}
