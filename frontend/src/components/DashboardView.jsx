import React from 'react';
import { 
  Users, 
  ShoppingCart, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  ShieldAlert, 
  CheckCircle2, 
  Sparkles,
  ArrowUpRight,
  Eye,
  Play
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';

export default function DashboardView({ stats, charts, recentHighRisk, onViewDetail, onRunWorkflow }) {
  if (!stats) return <div style={{ color: 'var(--text-muted)', padding: '2rem' }}>Loading Dashboard Analytics...</div>;

  return (
    <div>
      {/* Page Header */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
            Store Conversion & Revenue Recovery Dashboard
          </h1>
          <p style={{ color: 'var(--text-subtle)', fontSize: '0.875rem' }}>
            Real-time multi-agent AI metrics analyzing checkout friction, predicted risk, and recovered cart revenue.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <div style={{
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            padding: '0.5rem 1rem',
            borderRadius: '10px',
            fontSize: '0.8rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}>
            <Sparkles size={16} />
            6 AI Agents Active
          </div>
        </div>
      </div>

      {/* 8 Primary KPI Cards Grid */}
      <div className="metrics-grid">
        {/* Card 1: Total Customers */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Customers</span>
            <div className="stat-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
              <Users size={18} />
            </div>
          </div>
          <div className="stat-value">{stats.total_customers}</div>
          <div className="stat-subtext">Active store shopper profiles</div>
        </div>

        {/* Card 2: Total Orders / Sessions */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Checkout Sessions</span>
            <div className="stat-icon-wrapper" style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
              <ShoppingCart size={18} />
            </div>
          </div>
          <div className="stat-value">{stats.total_checkout_sessions}</div>
          <div className="stat-subtext">
            <span style={{ color: 'var(--emerald)' }}>{stats.completed_payments} Completed</span>
          </div>
        </div>

        {/* Card 3: Abandonment Rate */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Abandonment Rate</span>
            <div className="stat-icon-wrapper" style={{ background: 'var(--rose-bg)', color: 'var(--rose)' }}>
              <AlertTriangle size={18} />
            </div>
          </div>
          <div className="stat-value" style={{ color: stats.abandonment_rate > 50 ? 'var(--rose)' : 'var(--amber)' }}>
            {stats.abandonment_rate}%
          </div>
          <div className="stat-subtext">{stats.abandoned_checkouts} uncompleted sessions</div>
        </div>

        {/* Card 4: Payment Conversion Rate */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Payment Conversion</span>
            <div className="stat-icon-wrapper" style={{ background: 'var(--emerald-bg)', color: 'var(--emerald)' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--emerald)' }}>
            {stats.conversion_rate}%
          </div>
          <div className="stat-subtext">
            <span style={{ color: 'var(--emerald)', display: 'inline-flex', alignItems: 'center' }}>
              <ArrowUpRight size={12} /> +12.4% vs benchmark
            </span>
          </div>
        </div>

        {/* Card 5: Total Store Revenue */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Total Revenue</span>
            <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
              <DollarSign size={18} />
            </div>
          </div>
          <div className="stat-value">₹{stats.total_revenue?.toLocaleString('en-IN')}</div>
          <div className="stat-subtext">Completed payment volume</div>
        </div>

        {/* Card 6: Revenue at Risk */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">Revenue at Risk</span>
            <div className="stat-icon-wrapper" style={{ background: 'var(--rose-bg)', color: 'var(--rose)' }}>
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className="stat-value" style={{ color: 'var(--rose)' }}>
            ₹{stats.potential_revenue_at_risk?.toLocaleString('en-IN')}
          </div>
          <div className="stat-subtext">From high & medium risk carts</div>
        </div>

        {/* Card 7: Revenue Recovered */}
        <div className="stat-card" style={{ border: '1px solid var(--border-color-glow)', background: 'linear-gradient(135deg, #111827 0%, rgba(99, 102, 241, 0.1) 100%)' }}>
          <div className="stat-header">
            <span className="stat-title" style={{ color: '#a5b4fc' }}>Revenue Recovered</span>
            <div className="stat-icon-wrapper" style={{ background: 'var(--primary)', color: '#fff' }}>
              <Sparkles size={18} />
            </div>
          </div>
          <div className="stat-value" style={{ color: '#a5b4fc' }}>
            ₹{stats.revenue_recovered?.toLocaleString('en-IN')}
          </div>
          <div className="stat-subtext" style={{ color: '#c7d2fe' }}>Saved via AI offer interventions</div>
        </div>

        {/* Card 8: AI Intervention Success Rate */}
        <div className="stat-card">
          <div className="stat-header">
            <span className="stat-title">AI Success Rate</span>
            <div className="stat-icon-wrapper" style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}>
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="stat-value" style={{ color: '#c084fc' }}>
            {stats.ai_intervention_success_rate}%
          </div>
          <div className="stat-subtext">{stats.successful_interventions} successful recoveries</div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Chart 1: Conversion & Revenue Recovered Trend */}
        <div className="card-box">
          <div className="card-title-row">
            <div className="card-heading">
              <TrendingUp size={18} color="var(--primary)" />
              Checkout Conversion & Revenue Recovery Trend
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            {charts?.conversion_trend && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={charts.conversion_trend}>
                  <defs>
                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorAbandoned" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#1e293b', borderColor: '#334155', borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area type="monotone" dataKey="Completed" stroke="#10b981" fillOpacity={1} fill="url(#colorCompleted)" />
                  <Area type="monotone" dataKey="Abandoned" stroke="#f43f5e" fillOpacity={1} fill="url(#colorAbandoned)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Customer Risk Distribution */}
        <div className="card-box">
          <div className="card-title-row">
            <div className="card-heading">
              <ShieldAlert size={18} color="var(--amber)" />
              Customer Abandonment Risk Distribution
            </div>
          </div>
          <div style={{ width: '100%', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {charts?.risk_distribution && (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.risk_distribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {charts.risk_distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', borderColor: '#334155', borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 3: Abandoned vs Completed by Payment Method */}
        <div className="card-box">
          <div className="card-title-row">
            <div className="card-heading">
              <ShoppingCart size={18} color="var(--cyan)" />
              Payments Performance by Preferred Method
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            {charts?.payment_method_breakdown && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.payment_method_breakdown}>
                  <XAxis dataKey="method" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ background: '#1e293b', borderColor: '#334155', borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="completed" name="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="abandoned" name="Abandoned" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 4: AI Offer Action Conversion Performance */}
        <div className="card-box">
          <div className="card-title-row">
            <div className="card-heading">
              <Sparkles size={18} color="#c084fc" />
              AI Offer Action Conversion Rates (%)
            </div>
          </div>
          <div style={{ width: '100%', height: 260 }}>
            {charts?.intervention_performance && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.intervention_performance} layout="vertical">
                  <XAxis type="number" stroke="#64748b" fontSize={11} domain={[0, 100]} />
                  <YAxis dataKey="action" type="category" stroke="#64748b" fontSize={10} width={130} />
                  <Tooltip contentStyle={{ background: '#1e293b', borderColor: '#334155', borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="success_rate" name="Conversion Success %" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

      </div>

      {/* High-Risk Sessions Requiring Attention Table */}
      <div className="card-box">
        <div className="card-title-row">
          <div className="card-heading">
            <AlertTriangle size={18} color="var(--rose)" />
            High-Risk Checkout Sessions (Action Required)
          </div>
        </div>

        <div className="custom-table-wrapper">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Session ID</th>
                <th>Customer</th>
                <th>Cart Total</th>
                <th>Risk Score</th>
                <th>Risk Level</th>
                <th>Predicted Friction</th>
                <th>Recommended Action</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentHighRisk && recentHighRisk.length > 0 ? (
                recentHighRisk.map((s) => (
                  <tr key={s.session_id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--primary)' }}>
                      {s.session_id}
                    </td>
                    <td>
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.customer_name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                          {s.previous_purchases} past purchases • {s.preferred_payment_method}
                        </div>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700 }}>₹{s.cart_value?.toLocaleString('en-IN')}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{
                          fontWeight: 800,
                          color: s.risk_score > 70 ? 'var(--rose)' : 'var(--amber)'
                        }}>
                          {s.risk_score}%
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge-risk ${s.risk_level === 'High Risk' ? 'badge-risk-high' : 'badge-risk-medium'}`}>
                        {s.risk_level}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: '240px' }}>
                      {s.predicted_reasons && s.predicted_reasons[0]}
                    </td>
                    <td style={{ fontWeight: 600, color: '#a5b4fc', fontSize: '0.8rem' }}>
                      {s.recommended_action}
                    </td>
                    <td>
                      <span className={`badge-status badge-status-${s.status.toLowerCase()}`}>
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button
                          onClick={() => onViewDetail(s.session_id)}
                          className="btn-secondary"
                          style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                          title="View Customer Detail Page"
                        >
                          <Eye size={14} /> Detail
                        </button>
                        <button
                          onClick={() => onRunWorkflow(s.session_id)}
                          className="btn-primary"
                          style={{ padding: '0.35rem 0.6rem', fontSize: '0.75rem' }}
                          title="Run 6-Agent AI Workflow"
                        >
                          <Play size={14} /> Run AI
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-subtle)', padding: '2rem' }}>
                    No pending high-risk sessions found.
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
