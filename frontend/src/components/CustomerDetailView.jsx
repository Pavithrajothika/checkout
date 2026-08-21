import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  UserCheck, 
  ShoppingCart, 
  CreditCard, 
  ShieldAlert, 
  Gift, 
  Play, 
  Send, 
  CheckCircle2, 
  Clock,
  Sparkles,
  Tag
} from 'lucide-react';
import AgentWorkflowVisualizer from './AgentWorkflowVisualizer';
import RazorpayModal from './RazorpayModal';

export default function CustomerDetailView({ sessionId, onBack, onRunWorkflow }) {
  const [detailData, setDetailData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [followupStatus, setFollowupStatus] = useState(null);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}`);
      const data = await res.json();
      setDetailData(data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sessionId) fetchDetail();
  }, [sessionId]);

  const handleTriggerFollowup = async () => {
    try {
      const res = await fetch(`/api/sessions/${sessionId}/followup`, { method: 'POST' });
      const data = await res.json();
      setFollowupStatus(data.message || 'Follow-up successfully sent!');
      fetchDetail();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)', padding: '3rem', textAlign: 'center' }}>Loading Customer Profile & Agent Audit Logs...</div>;
  }

  if (!detailData) {
    return <div style={{ color: 'var(--rose)', padding: '3rem' }}>Customer session not found.</div>;
  }

  const { session, customer, workflow_output, interventions_history, followups_history } = detailData;

  const riskLevel = session.risk_level || "Low Risk";
  const riskScore = session.risk_score || 0;
  const recommendedAction = workflow_output?.offer_decision?.recommended_action || "Standard Nudge";
  const aiExplanation = workflow_output?.offer_decision?.reasoning || "Analyzed shopping parameters and risk metrics.";

  return (
    <div>
      {/* Top Back Navigation Bar */}
      <div style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={onBack} className="btn-secondary" style={{ padding: '0.45rem 0.85rem' }}>
          <ArrowLeft size={16} /> Back to Sessions List
        </button>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => {
              onRunWorkflow(sessionId);
              fetchDetail();
            }}
            className="btn-primary"
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
          >
            <Play size={14} /> Re-run AI Workflow
          </button>

          <button
            onClick={handleTriggerFollowup}
            className="btn-secondary"
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem', color: 'var(--emerald)' }}
          >
            <Send size={14} /> Trigger Follow-up Action
          </button>
        </div>
      </div>

      {followupStatus && (
        <div style={{
          background: 'var(--emerald-bg)',
          color: 'var(--emerald)',
          padding: '0.75rem 1rem',
          borderRadius: '10px',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          marginBottom: '1.25rem',
          fontSize: '0.85rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <CheckCircle2 size={16} /> {followupStatus}
        </div>
      )}

      {/* Primary Customer Detail Header Card */}
      <div className="card-box" style={{ background: 'linear-gradient(135deg, #111827 0%, rgba(99, 102, 241, 0.1) 100%)', border: '1px solid var(--border-color-glow)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.4rem' }}>
              <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{customer.name}</h1>
              <span className={`badge-risk ${riskLevel === 'High Risk' ? 'badge-risk-high' : (riskLevel === 'Medium Risk' ? 'badge-risk-medium' : 'badge-risk-low')}`}>
                {riskLevel} ({riskScore}%)
              </span>
              <span className={`badge-status badge-status-${session.status.toLowerCase()}`}>
                Payment: {session.status}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem', flexWrap: 'wrap' }}>
              <div>Customer ID: <strong style={{ color: '#fff' }}>{customer.customer_id}</strong></div>
              <div>Email: <strong style={{ color: '#fff' }}>{customer.email}</strong></div>
              <div>Past Purchases: <strong style={{ color: '#fff' }}>{customer.previous_purchases} orders</strong></div>
              <div>Preferred Payment: <strong style={{ color: 'var(--primary)' }}>{customer.preferred_payment_method}</strong></div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600 }}>Cart Total Value</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--emerald)' }}>
              ₹{session.cart_value?.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Session: <span style={{ fontFamily: 'var(--font-mono)' }}>{session.session_id}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout for AI Insights & Cart Items */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
        
        {/* Left Card: AI Decision & Explanation */}
        <div className="card-box">
          <div className="card-title-row">
            <div className="card-heading">
              <Sparkles size={18} color="var(--primary)" />
              Agentic AI Decision & Rationale
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Risk Factors */}
            <div style={{ background: 'rgba(0, 0, 0, 0.3)', padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                Predicted Friction Causes:
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-main)', fontSize: '0.85rem' }}>
                {session.predicted_reasons && session.predicted_reasons.map((r, idx) => (
                  <li key={idx} style={{ marginBottom: '0.2rem' }}>{r}</li>
                ))}
              </ul>
            </div>

            {/* Recommended Action */}
            <div style={{ background: 'rgba(99, 102, 241, 0.12)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color-glow)' }}>
              <div style={{ fontSize: '0.8rem', color: '#a5b4fc', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.3rem' }}>
                Recommended Offer / Action:
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff', marginBottom: '0.4rem' }}>
                {recommendedAction}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <strong>AI Explanation:</strong> {aiExplanation}
              </div>
            </div>

            {/* Payment Trigger */}
            <button
              onClick={() => setShowRazorpayModal(true)}
              className="btn-primary"
              style={{ width: '100%', padding: '0.75rem', justifyContent: 'center', background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)' }}
            >
              <CreditCard size={18} />
              Simulate Razorpay Payment Recovery
            </button>
          </div>
        </div>

        {/* Right Card: Products in Cart */}
        <div className="card-box">
          <div className="card-title-row">
            <div className="card-heading">
              <ShoppingCart size={18} color="var(--emerald)" />
              Checkout Cart Items
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {session.items && session.items.map((item, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(15, 23, 42, 0.6)',
                  padding: '0.75rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{item.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                    Qty: {item.quantity} • Category: {item.category || 'General'}
                  </div>
                </div>
                <div style={{ fontWeight: 800, color: 'var(--emerald)' }}>
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 6-Agent Closed-Loop Workflow Output */}
      {workflow_output && (
        <AgentWorkflowVisualizer workflowData={workflow_output} activeStep={6} />
      )}

      {/* Razorpay Test Payment Modal */}
      {showRazorpayModal && workflow_output && (
        <RazorpayModal
          sessionData={session}
          offerDecision={workflow_output.offer_decision}
          paymentAction={workflow_output.payment_action}
          onClose={() => setShowRazorpayModal(false)}
          onSuccess={() => {
            setShowRazorpayModal(false);
            fetchDetail();
          }}
        />
      )}
    </div>
  );
}
