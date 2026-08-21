import React from 'react';
import { 
  Zap, 
  LayoutDashboard, 
  PlayCircle, 
  Users, 
  TrendingUp, 
  RotateCcw,
  ShieldCheck
} from 'lucide-react';

export default function HeaderNav({ activeTab, setActiveTab, onResetSeed }) {
  return (
    <header className="app-header">
      <div className="brand-title">
        <div style={{
          background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
        }}>
          <Zap size={22} color="#ffffff" />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>OptiCheckout AI</span>
            <span className="brand-badge">Agentic Engine</span>
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', fontWeight: 500 }}>
            AI-Powered Checkout Optimization & Payment Conversion Assistant
          </p>
        </div>
      </div>

      <nav className="nav-tabs">
        <button
          className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={16} />
          Executive Dashboard
        </button>

        <button
          className={`nav-btn ${activeTab === 'simulator' ? 'active' : ''}`}
          onClick={() => setActiveTab('simulator')}
        >
          <PlayCircle size={16} />
          Live Checkout Simulator
        </button>

        <button
          className={`nav-btn ${activeTab === 'sessions' ? 'active' : ''}`}
          onClick={() => setActiveTab('sessions')}
        >
          <Users size={16} />
          Checkout Sessions
        </button>
      </nav>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          fontSize: '0.75rem',
          color: 'var(--emerald)',
          background: 'var(--emerald-bg)',
          padding: '0.35rem 0.75rem',
          borderRadius: '8px',
          border: '1px solid rgba(16, 185, 129, 0.2)',
          fontWeight: 600
        }}>
          <ShieldCheck size={14} />
          Razorpay Sandbox Ready
        </div>

        <button 
          onClick={onResetSeed}
          className="btn-secondary"
          title="Reset and re-seed database with 45 realistic sessions"
          style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
        >
          <RotateCcw size={14} />
          Re-seed Demo Data
        </button>
      </div>
    </header>
  );
}
