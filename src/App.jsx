import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { QueueProvider } from './context/QueueContext';
import HomeScreen from './screens/HomeScreen';
import DetailScreen from './screens/DetailScreen';
import TrackingScreen from './screens/TrackingScreen';
import AdminPanel from './admin/AdminPanel';
import './index.css';

// ─── User app (phone shell) ──────────────────────────────────────────────────
function UserApp() {
  const [view, setView] = useState('home'); // 'home' | 'detail' | 'tracking'
  const [selectedInst, setSelectedInst] = useState(null);

  function handleSelectInst(inst) {
    setSelectedInst(inst);
    setView('detail');
  }

  function handleBooked() {
    setView('tracking');
  }

  function handleBackFromDetail() {
    setView('home');
    setSelectedInst(null);
  }

  function handleBackFromTracking() {
    setView(selectedInst ? 'detail' : 'home');
  }

  function handleGoTracking() {
    setView('tracking');
  }

  function handleCancelled() {
    setView('home');
    setSelectedInst(null);
  }

  return (
    <div className="phone-shell">
      <div className="phone-frame">
        {view === 'home' && (
          <HomeScreen
            onSelectInst={handleSelectInst}
            onGoTracking={handleGoTracking}
          />
        )}
        {view === 'detail' && selectedInst && (
          <DetailScreen
            institution={selectedInst}
            onBack={handleBackFromDetail}
            onBooked={handleBooked}
          />
        )}
        {view === 'tracking' && (
          <TrackingScreen
            onBack={handleBackFromTracking}
            onCancelled={handleCancelled}
          />
        )}
      </div>

      {/* Admin link hint */}
      <a
        href="/admin"
        style={{
          position: 'fixed', bottom: 24, right: 24,
          background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.13)',
          borderRadius: 10, padding: '8px 14px',
          color: '#6b82a8', fontSize: 12, textDecoration: 'none',
          fontFamily: 'DM Sans, sans-serif', backdropFilter: 'blur(8px)',
          transition: 'all 0.15s',
        }}
        onMouseEnter={e => e.currentTarget.style.color = '#a8c8f0'}
        onMouseLeave={e => e.currentTarget.style.color = '#6b82a8'}
      >
        ⚙️ Admin Panel
      </a>
    </div>
  );
}

// ─── Root with router + context ──────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <QueueProvider>
        <Routes>
          <Route path="/" element={<UserApp />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </QueueProvider>
    </BrowserRouter>
  );
}
