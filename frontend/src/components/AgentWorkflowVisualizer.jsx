import React from 'react';
import { 
  UserCheck, 
  AlertOctagon, 
  Gift, 
  CreditCard, 
  Send, 
  BarChart3, 
  CheckCircle2, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function AgentWorkflowVisualizer({ workflowData, activeStep = 6 }) {
  if (!workflowData) return null;

  const agents = [
    {
      step: 1,
      name: "Customer Analysis Agent",
      icon: <UserCheck size={18} />,
      color: "#818cf8",
      data: workflowData.customer_analysis,
      summary: workflowData.customer_analysis?.summary,
      details: [
        `Segment: ${workflowData.customer_analysis?.buyer_segment}`,
        `Tier: ${workflowData.customer_analysis?.value_tier}`,
        `Prefers: ${workflowData.customer_analysis?.preferred_payment_method}`
      ]
    },
    {
      step: 2,
      name: "Abandonment Prediction Agent",
      icon: <AlertOctagon size={18} />,
      color: workflowData.abandonment_prediction?.risk_level === 'High Risk' ? '#f43f5e' : (workflowData.abandonment_prediction?.risk_level === 'Medium Risk' ? '#f59e0b' : '#10b981'),
      data: workflowData.abandonment_prediction,
      summary: `Risk Score: ${workflowData.abandonment_prediction?.risk_score}% (${workflowData.abandonment_prediction?.risk_level})`,
      details: workflowData.abandonment_prediction?.primary_factors || []
    },
    {
      step: 3,
      name: "Offer Decision Agent",
      icon: <Gift size={18} />,
      color: "#c084fc",
      data: workflowData.offer_decision,
      summary: workflowData.offer_decision?.recommended_action,
      details: [
        `Action: ${workflowData.offer_decision?.action_type}`,
        `Code: ${workflowData.offer_decision?.offer_code || 'None'}`,
        `Rationale: ${workflowData.offer_decision?.reasoning}`
      ]
    },
    {
      step: 4,
      name: "Payment Action Agent",
      icon: <CreditCard size={18} />,
      color: "#38bdf8",
      data: workflowData.payment_action,
      summary: `Payable: ₹${workflowData.payment_action?.final_amount?.toLocaleString('en-IN')}`,
      details: [
        `Order ID: ${workflowData.payment_action?.razorpay_sandbox_order_id}`,
        `Discount: ₹${workflowData.payment_action?.discount_amount}`
      ]
    },
    {
      step: 5,
      name: "Follow-up Agent",
      icon: <Send size={18} />,
      color: "#34d399",
      data: workflowData.follow_up_recommendation,
      summary: workflowData.follow_up_recommendation?.recommended_action,
      details: [
        `Channel: ${workflowData.follow_up_recommendation?.channel}`,
        `Schedule: ${workflowData.follow_up_recommendation?.trigger_schedule}`
      ]
    },
    {
      step: 6,
      name: "Growth Analytics Agent",
      icon: <BarChart3 size={18} />,
      color: "#fbbf24",
      data: workflowData.growth_analytics,
      summary: `Conversion: ${workflowData.growth_analytics?.conversion_rate || 62.5}%`,
      details: [
        `Success Rate: ${workflowData.growth_analytics?.ai_intervention_success_rate || 68.4}%`,
        `Recovered: ₹${workflowData.growth_analytics?.revenue_recovered?.toLocaleString('en-IN') || 0}`
      ]
    }
  ];

  return (
    <div className="card-box" style={{ background: 'rgba(15, 23, 42, 0.95)', border: '1px solid var(--border-color-glow)' }}>
      <div className="card-title-row">
        <div className="card-heading">
          <Sparkles size={20} color="var(--primary)" />
          Agentic AI Decision Pipeline (Closed-Loop Workflow)
        </div>
        <span className="badge-risk badge-risk-low">6 Agents Synchronized</span>
      </div>

      <div className="workflow-grid">
        {agents.map((agent) => {
          const isCompleted = activeStep >= agent.step;
          const isActive = activeStep === agent.step;

          return (
            <div
              key={agent.step}
              className={`agent-node-card ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}
            >
              <div className="agent-node-header">
                <div 
                  className="agent-number-badge"
                  style={{ background: isCompleted ? agent.color : '#334155' }}
                >
                  {agent.step}
                </div>
                <div style={{ flex: 1 }}>
                  <div className="agent-node-title" style={{ color: agent.color }}>
                    {agent.name}
                  </div>
                </div>
                {isCompleted && <CheckCircle2 size={16} color={agent.color} />}
              </div>

              <div className="agent-node-body">
                <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.4rem' }}>
                  {agent.summary}
                </div>
                {agent.details && (
                  <ul style={{ paddingLeft: '1rem', margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {agent.details.map((detail, idx) => (
                      <li key={idx} style={{ marginBottom: '0.2rem' }}>{detail}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
