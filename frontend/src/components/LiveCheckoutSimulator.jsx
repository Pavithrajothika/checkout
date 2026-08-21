import React, { useState } from 'react';
import { 
  Play, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Trash2, 
  Sliders, 
  Sparkles, 
  ShieldAlert, 
  Gift, 
  CreditCard, 
  Clock, 
  RefreshCw,
  Zap
} from 'lucide-react';
import AgentWorkflowVisualizer from './AgentWorkflowVisualizer';
import RazorpayModal from './RazorpayModal';

const CATALOG = [
  { id: 1, name: "UltraNoise Wireless ANC Headphones", price: 4999, category: "Electronics" },
  { id: 2, name: "Ergonomic Smartwatch Pro v2", price: 2999, category: "Wearables" },
  { id: 3, name: "Premium Leather Travel Duffle", price: 3499, category: "Fashion" },
  { id: 4, name: "Organic Roast Coffee Beans (1kg)", price: 850, category: "Gourmet" },
  { id: 5, name: "Mechanical RGB Gaming Keyboard", price: 4299, category: "Gaming" },
  { id: 6, name: "Minimalist Stainless Water Flask", price: 699, category: "Lifestyle" }
];

export default function LiveCheckoutSimulator({ onWorkflowCompleted }) {
  // Cart state
  const [cart, setCart] = useState([
    { ...CATALOG[0], quantity: 1 }
  ]);

  // Simulation controls
  const [customerName, setCustomerName] = useState("Demo Visitor");
  const [previousPurchases, setPreviousPurchases] = useState(0);
  const [preferredPayment, setPreferredPayment] = useState("UPI");
  const [idleSeconds, setIdleSeconds] = useState(140);
  const [failedAttempts, setFailedAttempts] = useState(1);
  const [deviceType, setDeviceType] = useState("Mobile");

  // Flow & Modal state
  const [isExecuting, setIsExecuting] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [workflowOutput, setWorkflowOutput] = useState(null);
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);

  const cartValue = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const runSimulator = async () => {
    setIsExecuting(true);
    setWorkflowOutput(null);
    setActiveStep(1);

    const payload = {
      customer_name: customerName,
      previous_purchases: previousPurchases,
      preferred_payment_method: preferredPayment,
      items: cart.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        category: item.category
      })),
      idle_duration_seconds: idleSeconds,
      previous_failed_attempts: failedAttempts,
      device_type: deviceType
    };

    try {
      // Step-by-step visual animation ticker
      const timer = setInterval(() => {
        setActiveStep((s) => (s < 5 ? s + 1 : s));
      }, 350);

      const res = await fetch('/api/simulator/run-flow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      clearInterval(timer);
      setActiveStep(6);
      setWorkflowOutput(data);
      setIsExecuting(false);

      if (onWorkflowCompleted) onWorkflowCompleted();
    } catch (err) {
      console.error(err);
      setIsExecuting(false);
    }
  };

  return (
    <div>
      {/* Simulator Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
        border: '1px solid var(--border-color-glow)',
        borderRadius: '20px',
        padding: '1.5rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Zap color="var(--primary)" /> Pitch Demonstration Mode: Live Agentic Checkout Simulator
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Simulate customer behavior, hesitation parameters, and gateway errors in real time. Watch all 6 AI agents analyze, decide, and recover cart conversion live!
          </p>
        </div>

        <button
          onClick={runSimulator}
          disabled={isExecuting || cart.length === 0}
          className="btn-primary"
          style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}
        >
          <Play size={18} />
          {isExecuting ? 'Agents Analyzing...' : 'Run 6-Agent AI Workflow'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '1.5rem' }}>
        
        {/* Left Column: Product Catalog & Cart & Simulation Sliders */}
        <div>
          
          {/* E-Commerce Product Catalog */}
          <div className="card-box">
            <div className="card-title-row">
              <div className="card-heading">
                <ShoppingCart size={18} color="var(--primary)" />
                Store Catalog (Add Items to Cart)
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              {CATALOG.map((prod) => (
                <div
                  key={prod.id}
                  style={{
                    background: 'rgba(15, 23, 42, 0.6)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    padding: '0.75rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justify: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', textTransform: 'uppercase', fontWeight: 600 }}>
                      {prod.category}
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, margin: '0.2rem 0 0.5rem' }}>
                      {prod.name}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontWeight: 800, color: 'var(--emerald)' }}>
                      ₹{prod.price.toLocaleString('en-IN')}
                    </div>
                    <button
                      onClick={() => addToCart(prod)}
                      className="btn-secondary"
                      style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Cart Summary */}
          <div className="card-box">
            <div className="card-title-row">
              <div className="card-heading">
                <ShoppingCart size={18} color="var(--emerald)" />
                Active Checkout Cart (Total: ₹{cartValue.toLocaleString('en-IN')})
              </div>
            </div>

            {cart.length === 0 ? (
              <div style={{ color: 'var(--text-subtle)', textAlign: 'center', padding: '1rem' }}>
                Cart is empty. Add products above.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {cart.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'rgba(0, 0, 0, 0.2)',
                      padding: '0.6rem 0.8rem',
                      borderRadius: '8px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{item.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>
                        ₹{item.price.toLocaleString('en-IN')} each
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                        style={{ background: 'transparent', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '4px', cursor: 'pointer', padding: '0.2rem' }}
                      >
                        <Minus size={12} />
                      </button>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, 1)}
                        style={{ background: 'transparent', border: '1px solid var(--border-color)', color: '#fff', borderRadius: '4px', cursor: 'pointer', padding: '0.2rem' }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Behavioral Simulation Sliders & Friction Parameters */}
          <div className="card-box">
            <div className="card-title-row">
              <div className="card-heading">
                <Sliders size={18} color="var(--amber)" />
                Customer Friction & Behavior Parameters
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem' }}>
              <div>
                <label style={{ color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>
                  Shopper Name:
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'rgba(15, 23, 42, 0.8)',
                    border: '1px solid var(--border-color)',
                    color: '#fff',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px'
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Checkout Idle Hesitation Time:</span>
                  <span style={{ color: idleSeconds > 120 ? 'var(--rose)' : 'var(--emerald)', fontWeight: 800 }}>
                    {idleSeconds} seconds
                  </span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="300"
                  value={idleSeconds}
                  onChange={(e) => setIdleSeconds(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--primary)' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>
                    Past Purchases:
                  </label>
                  <select
                    value={previousPurchases}
                    onChange={(e) => setPreviousPurchases(Number(e.target.value))}
                    style={{
                      width: '100%',
                      background: 'rgba(15, 23, 42, 0.8)',
                      border: '1px solid var(--border-color)',
                      color: '#fff',
                      padding: '0.5rem',
                      borderRadius: '8px'
                    }}
                  >
                    <option value={0}>0 (First-time Buyer)</option>
                    <option value={2}>2 (Returning Customer)</option>
                    <option value={8}>8 (VIP Loyal Customer)</option>
                  </select>
                </div>

                <div>
                  <label style={{ color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.3rem' }}>
                    Failed Payment Attempts:
                  </label>
                  <select
                    value={failedAttempts}
                    onChange={(e) => setFailedAttempts(Number(e.target.value))}
                    style={{
                      width: '100%',
                      background: 'rgba(15, 23, 42, 0.8)',
                      border: '1px solid var(--border-color)',
                      color: '#fff',
                      padding: '0.5rem',
                      borderRadius: '8px'
                    }}
                  >
                    <option value={0}>0 (No Errors)</option>
                    <option value={1}>1 Failed Attempt</option>
                    <option value={2}>2 Failed Gateway Attempts</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column: Workflow Visualization & Live Agent Decision Output */}
        <div>
          {workflowOutput ? (
            <div>
              {/* Agent Workflow Graph */}
              <AgentWorkflowVisualizer workflowData={workflowOutput} activeStep={activeStep} />

              {/* Action Decision Card */}
              <div className="card-box" style={{ border: '1px solid var(--border-color-glow)', background: 'linear-gradient(135deg, #111827 0%, rgba(16, 185, 129, 0.08) 100%)' }}>
                <div className="card-title-row">
                  <div className="card-heading">
                    <Gift size={20} color="var(--emerald)" />
                    Recommended AI Intervention & Offer Action
                  </div>
                  <span className={`badge-risk ${workflowOutput.abandonment_prediction?.risk_level === 'High Risk' ? 'badge-risk-high' : 'badge-risk-medium'}`}>
                    {workflowOutput.abandonment_prediction?.risk_level} ({workflowOutput.abandonment_prediction?.risk_score}%)
                  </span>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#34d399', marginBottom: '0.4rem' }}>
                    {workflowOutput.offer_decision?.recommended_action}
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', background: 'rgba(0, 0, 0, 0.3)', padding: '0.75rem', borderRadius: '8px' }}>
                    <strong>AI Rationale:</strong> {workflowOutput.offer_decision?.reasoning}
                  </p>
                </div>

                {/* Simulated Payment Trigger Button */}
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <button
                    onClick={() => setShowRazorpayModal(true)}
                    className="btn-primary"
                    style={{ flex: 1, padding: '0.75rem', justifyContent: 'center', background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)' }}
                  >
                    <CreditCard size={18} />
                    Simulate Razorpay Payment Flow
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="card-box" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <Sparkles size={48} color="var(--primary)" style={{ margin: '0 auto 1rem', opacity: 0.8 }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                Ready to Run Multi-Agent Decision Workflow
              </h3>
              <p style={{ color: 'var(--text-subtle)', fontSize: '0.875rem', maxWidth: '400px', margin: '0 auto 1.5rem' }}>
                Adjust cart products and friction sliders on the left, then click <strong>"Run 6-Agent AI Workflow"</strong> to evaluate risk and generate recovery offers.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Razorpay Test Payment Modal */}
      {showRazorpayModal && workflowOutput && (
        <RazorpayModal
          sessionData={workflowOutput}
          offerDecision={workflowOutput.offer_decision}
          paymentAction={workflowOutput.payment_action}
          onClose={() => setShowRazorpayModal(false)}
          onSuccess={() => {
            setShowRazorpayModal(false);
            if (onWorkflowCompleted) onWorkflowCompleted();
          }}
        />
      )}
    </div>
  );
}
