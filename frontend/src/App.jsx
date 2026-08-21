import React, { useState, useEffect } from 'react';
import HeaderNav from './components/HeaderNav';
import DashboardView from './components/DashboardView';
import LiveCheckoutSimulator from './components/LiveCheckoutSimulator';
import SessionListView from './components/SessionListView';
import CustomerDetailView from './components/CustomerDetailView';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedSessionId, setSelectedSessionId] = useState(null);

  // Analytics & Sessions State
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [recentHighRisk, setRecentHighRisk] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  const fetchAllData = async () => {
    try {
      const [statsRes, chartsRes, sessionsRes] = await Promise.all([
        fetch('/api/dashboard/stats'),
        fetch('/api/dashboard/charts'),
        fetch('/api/sessions')
      ]);

      const statsData = await statsRes.json();
      const chartsData = await chartsRes.json();
      const sessionsData = await sessionsRes.json();

      setStats(statsData);
      setCharts(chartsData);
      setSessions(sessionsData);

      // Filter recent high risk
      const highRisk = sessionsData.filter((s) => s.risk_level === 'High Risk');
      setRecentHighRisk(highRisk.slice(0, 6));

      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleResetSeed = async () => {
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      showToast(data.message || 'Database successfully re-seeded!');
      fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleViewDetail = (sessionId) => {
    setSelectedSessionId(sessionId);
    setActiveTab('detail');
  };

  const handleRunWorkflow = async (sessionId) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/run-workflow`, { method: 'POST' });
      const data = await res.json();
      showToast(`AI Workflow executed for session ${sessionId}`);
      fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendFollowup = async (sessionId) => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/followup`, { method: 'POST' });
      const data = await res.json();
      showToast(`Follow-up sent for session ${sessionId}`);
      fetchAllData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Header Navigation */}
      <HeaderNav
        activeTab={activeTab === 'detail' ? 'sessions' : activeTab}
        setActiveTab={(tab) => {
          setSelectedSessionId(null);
          setActiveTab(tab);
        }}
        onResetSeed={handleResetSeed}
      />

      {/* Global Notification Banner */}
      {notification && (
        <div style={{
          background: 'var(--primary)',
          color: '#ffffff',
          padding: '0.6rem 1rem',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: '0.85rem',
          boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)'
        }}>
          ✨ {notification}
        </div>
      )}

      {/* Main Container */}
      <main className="container" style={{ flex: 1 }}>
        {activeTab === 'dashboard' && (
          <DashboardView
            stats={stats}
            charts={charts}
            recentHighRisk={recentHighRisk}
            onViewDetail={handleViewDetail}
            onRunWorkflow={handleRunWorkflow}
          />
        )}

        {activeTab === 'simulator' && (
          <LiveCheckoutSimulator
            onWorkflowCompleted={fetchAllData}
          />
        )}

        {activeTab === 'sessions' && (
          <SessionListView
            sessions={sessions}
            onViewDetail={handleViewDetail}
            onRunWorkflow={handleRunWorkflow}
            onSendFollowup={handleSendFollowup}
          />
        )}

        {activeTab === 'detail' && selectedSessionId && (
          <CustomerDetailView
            sessionId={selectedSessionId}
            onBack={() => setActiveTab('sessions')}
            onRunWorkflow={handleRunWorkflow}
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        textAlign: 'center',
        padding: '1.5rem',
        borderTop: '1px solid var(--border-color)',
        color: 'var(--text-subtle)',
        fontSize: '0.8rem'
      }}>
        OptiCheckout AI • Agentic Checkout Optimization Engine • Built with FastAPI, React, SQLite & Razorpay Sandbox
      </footer>
    </div>
  );
}
