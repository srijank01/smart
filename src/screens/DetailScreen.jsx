import React, { useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { StatusBar, BackBtn, SectionLabel, WaitBadge, BottomNav } from '../components/UI';
import { formatToken } from '../data';

export default function DetailScreen({ institution, onBack, onBooked }) {
  const { queueState, bookToken } = useQueue();
  const [booking, setBooking] = useState(null); // { deptId } when in progress
  const [confirmed, setConfirmed] = useState(null); // token obj after booking

  function handleBook(dept) {
    setBooking(dept.id);
    setTimeout(() => {
      const token = bookToken(institution, dept);
      setBooking(null);
      setConfirmed(token);
    }, 600);
  }

  function getDeptWait(dept) {
    const ds = queueState[dept.id];
    if (!ds) return 0;
    return Math.max(0, (ds.nextToken - ds.currentServing - 1) * ds.waitPerPerson);
  }

  function getDeptServing(dept) {
    const ds = queueState[dept.id];
    if (!ds) return '—';
    return formatToken(dept.prefix, ds.currentServing);
  }

  if (confirmed) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <StatusBar />
        <div style={{
          flex: 1, background: 'var(--surface)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', padding: 24,
        }}>
          <div style={{
            background: 'var(--card)', borderRadius: 24, padding: '32px 24px',
            textAlign: 'center', width: '100%', animation: 'popIn 0.3s cubic-bezier(0.25,0.46,0.45,0.94)',
            boxShadow: 'var(--shadow-lift)',
          }}>
            <div style={{ fontSize: 52, marginBottom: 12 }}>✅</div>
            <div style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>Token Confirmed!</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 20 }}>
              Your spot is reserved at<br /><strong style={{ color: 'var(--text-primary)' }}>{confirmed.instName}</strong>
            </div>
            <div style={{
              fontFamily: 'var(--font-mono)', fontSize: 48, fontWeight: 500,
              color: 'var(--blue-mid)', background: 'var(--blue-pale)', borderRadius: 14,
              padding: '10px', marginBottom: 8,
            }}>{confirmed.tokenStr}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 24 }}>
              Dept: <strong style={{ color: 'var(--text-primary)' }}>{confirmed.deptName}</strong>
            </div>
            <button
              onClick={() => onBooked(confirmed)}
              style={{
                background: 'var(--blue-mid)', color: '#fff', border: 'none',
                borderRadius: 14, padding: '14px', width: '100%',
                fontSize: 15, fontWeight: 600, cursor: 'pointer',
                fontFamily: 'var(--font-sans)', transition: 'background 0.15s',
              }}>
              View Live Queue →
            </button>
            <button
              onClick={onBack}
              style={{
                background: 'none', color: 'var(--text-secondary)', border: 'none',
                padding: '12px', width: '100%', fontSize: 13, cursor: 'pointer',
                fontFamily: 'var(--font-sans)', marginTop: 4,
              }}>
              Back to details
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <StatusBar />

      {/* Header */}
      <div style={{
        background: 'linear-gradient(160deg, #0d1f3c 0%, #1e5fa8 100%)',
        padding: '12px 20px 22px', flexShrink: 0,
      }}>
        <BackBtn onClick={onBack} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14, flexShrink: 0,
            background: 'rgba(255,255,255,0.18)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: 22,
          }}>{institution.icon}</div>
          <div>
            <div style={{ color: '#fff', fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em' }}>{institution.name}</div>
            <div style={{ color: '#a8c8f0', fontSize: 12, marginTop: 2 }}>{institution.address}</div>
          </div>
        </div>
      </div>

      {/* Dept list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 16, background: 'var(--surface)', animation: 'screenIn 0.3s ease' }}>
        <SectionLabel>Select a department</SectionLabel>

        {institution.departments.map(dept => {
          const wait = getDeptWait(dept);
          const serving = getDeptServing(dept);
          const isLoading = booking === dept.id;
          return (
            <div
              key={dept.id}
              style={{
                background: 'var(--card)', borderRadius: 14, border: '1px solid var(--border)',
                padding: '14px 16px', marginBottom: 10,
                display: 'flex', alignItems: 'center', gap: 12,
                boxShadow: 'var(--shadow-card)',
              }}>
              <div style={{ fontSize: 22, width: 36, flexShrink: 0 }}>{dept.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{dept.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 2 }}>
                  Now serving: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--blue-mid)' }}>{serving}</span>
                  &nbsp;·&nbsp;Wait ~{wait} mins
                </div>
              </div>
              <button
                onClick={() => handleBook(dept)}
                disabled={isLoading}
                style={{
                  background: isLoading ? '#c8d8ea' : 'var(--blue-mid)',
                  color: '#fff', border: 'none', borderRadius: 10,
                  padding: '8px 14px', fontSize: 12, fontWeight: 600,
                  cursor: isLoading ? 'default' : 'pointer', fontFamily: 'var(--font-sans)',
                  transition: 'all 0.15s', whiteSpace: 'nowrap',
                  minWidth: 74,
                }}>
                {isLoading ? '…' : 'Book →'}
              </button>
            </div>
          );
        })}
      </div>

      <BottomNav onBack={onBack} />
    </div>
  );
}
