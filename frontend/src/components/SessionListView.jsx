import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Eye, 
  Play, 
  Send, 
  ShoppingCart, 
  User, 
  Clock, 
  AlertTriangle,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export default function SessionListView({ sessions, onViewDetail, onRunWorkflow, onSendFollowup }) {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredSessions = sessions.filter((s) => {
    const matchesSearch =
      s.session_id.toLowerCase().includes(search.toLowerCase()) ||
      s.customer_name.toLowerCase().includes(search.toLowerCase());

    const matchesRisk = riskFilter === 'ALL' || s.risk_level === riskFilter;
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;

    return matchesSearch && matchesRisk && matchesStatus;
  });

  return (
    <div>
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            Checkout Sessions & Customer Tracking
          </h1>
          <p style={{ color: 'var(--text-subtle)', fontSize: '0.875rem' }}>
            Monitor active sessions, evaluate agent interventions, and track individual customer conversion flows.
          </p>
        </div>

        {/* Search Input */}
        <div style={{ position: 'relative', width: '280px' }}>
          <Search size={16} color="var(--text-subtle)" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search customer or session ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: '100%',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              color: '#fff',
              padding: '0.55rem 0.75rem 0.55rem 2.2rem',
              borderRadius: '10px',
              fontSize: '0.85rem'
            }}
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.25rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', padding: '0 0.5rem', fontWeight: 600 }}>Risk:</span>
          {['ALL', 'Low Risk', 'Medium Risk', 'High Risk'].map((r) => (
            <button
              key={r}
              onClick={() => setRiskFilter(r)}
              style={{
                background: riskFilter === r ? 'var(--primary)' : 'transparent',
                color: riskFilter === r ? '#fff' : 'var(--text-muted)',
                border: 'none',
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {r}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'rgba(15, 23, 42, 0.6)', padding: '0.25rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', padding: '0 0.5rem', fontWeight: 600 }}>Status:</span>
          {['ALL', 'ACTIVE', 'INTERVENED', 'COMPLETED', 'ABANDONED', 'FOLLOW_UP_SENT'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              style={{
                background: statusFilter === st ? 'var(--primary)' : 'transparent',
                color: statusFilter === st ? '#fff' : 'var(--text-muted)',
                border: 'none',
                padding: '0.35rem 0.65rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Main Sessions Table */}
      <div className="card-box">
        <div className="custom-table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Session ID</th>
                <th>Customer Profile</th>
                <th>Cart Total</th>
                <th>Payment Method</th>
                <th>Risk Score</th>
                <th>Risk Level</th>
                <th>Recommended Action</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions && filteredSessions.length > 0 ? (
                filteredSessions.map((s) => (
                  <tr key={s.session_id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--primary)' }}>
                      {s.session_id}
                    </td>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{s.customer_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                          {s.previous_purchases} orders • ID: {s.customer_id}
                        </div>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>₹{s.cart_value?.toLocaleString('en-IN')}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {s.preferred_payment_method}
                    </td>
                    <td>
                      <div style={{ fontWeight: 800, color: s.risk_score > 70 ? 'var(--rose)' : (s.risk_score > 35 ? 'var(--amber)' : 'var(--emerald)') }}>
                        {s.risk_score}%
                      </div>
                    </td>
                    <td>
                      <span className={`badge-risk ${s.risk_level === 'High Risk' ? 'badge-risk-high' : (s.risk_level === 'Medium Risk' ? 'badge-risk-medium' : 'badge-risk-low')}`}>
                        {s.risk_level}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', fontWeight: 600, color: '#a5b4fc', maxWidth: '200px' }}>
                      {s.recommended_action}
                    </td>
                    <td>
                      <span className={`badge-status badge-status-${s.status.toLowerCase()}`}>
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button
                          onClick={() => onViewDetail(s.session_id)}
                          className="btn-secondary"
                          style={{ padding: '0.35rem 0.55rem', fontSize: '0.75rem' }}
                          title="View Customer Detail Page"
                        >
                          <Eye size={13} />
                        </button>

                        <button
                          onClick={() => onRunWorkflow(s.session_id)}
                          className="btn-primary"
                          style={{ padding: '0.35rem 0.55rem', fontSize: '0.75rem' }}
                          title="Run 6-Agent AI Workflow"
                        >
                          <Play size={13} />
                        </button>

                        <button
                          onClick={() => onSendFollowup(s.session_id)}
                          className="btn-secondary"
                          style={{ padding: '0.35rem 0.55rem', fontSize: '0.75rem', color: 'var(--emerald)' }}
                          title="Send Follow-up Reminder"
                        >
                          <Send size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: '2.5rem' }}>
                    No sessions match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
