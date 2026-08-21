import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  QrCode, 
  CreditCard, 
  Smartphone, 
  CheckCircle2, 
  Tag, 
  Sparkles,
  Lock
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function RazorpayModal({ sessionData, offerDecision, paymentAction, onClose, onSuccess }) {
  const [selectedMethod, setSelectedMethod] = useState('UPI');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const cartValue = sessionData?.cart_value || paymentAction?.original_amount || 4999;
  const discountAmount = paymentAction?.discount_amount || 0;
  const finalAmount = paymentAction?.final_amount || cartValue;
  const offerCode = offerDecision?.offer_code || paymentAction?.applied_coupon;

  const handleSimulatePayment = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/payments/razorpay/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionData?.session_id || 'SIM-SESSION',
          razorpay_order_id: paymentAction?.razorpay_sandbox_order_id || 'order_rzp_test_123',
          razorpay_payment_id: `pay_rzp_mock_${Math.random().toString(36).substring(2, 9)}`,
          payment_method: selectedMethod,
          amount: cartValue,
          discount_applied: discountAmount
        })
      });

      const data = await response.json();
      setIsProcessing(false);

      if (data.success) {
        setPaymentSuccess(true);
        // Trigger celebratory confetti effect
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        setTimeout(() => {
          onSuccess(data);
        }, 1800);
      }
    } catch (err) {
      console.error(err);
      setIsProcessing(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-box" style={{ padding: 0, overflow: 'hidden' }}>
        
        {/* Razorpay Modal Header */}
        <div style={{
          background: 'linear-gradient(135deg, #0c2340 0%, #112d4e 100%)',
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: '#0284c7',
              color: '#fff',
              fontWeight: 800,
              padding: '0.4rem 0.6rem',
              borderRadius: '8px',
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}>
              <ShieldCheck size={16} /> Razorpay Sandbox
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#fff' }}>OptiCheckout Merchant Store</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Session: {sessionData?.session_id}</div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        {paymentSuccess ? (
          <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'var(--emerald-bg)',
              color: 'var(--emerald)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem'
            }}>
              <CheckCircle2 size={40} />
            </div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem', color: '#34d399' }}>
              Payment Completed Successfully!
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
              ₹{finalAmount.toLocaleString('en-IN')} paid via {selectedMethod}.
            </p>
            <span className="badge-risk badge-risk-low">
              <Sparkles size={14} /> Revenue Recovered by AI
            </span>
          </div>
        ) : (
          <div style={{ padding: '1.5rem' }}>
            
            {/* Applied Discount Coupon Banner */}
            {offerCode && (
              <div style={{
                background: 'rgba(16, 185, 129, 0.15)',
                border: '1px dashed #10b981',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                marginBottom: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Tag size={16} color="#34d399" />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#34d399' }}>
                      Coupon '{offerCode}' Applied!
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      AI Agent applied {offerDecision?.discount_percent || 10}% instant discount
                    </div>
                  </div>
                </div>
                <div style={{ fontWeight: 800, color: '#34d399' }}>
                  -₹{discountAmount.toLocaleString('en-IN')}
                </div>
              </div>
            )}

            {/* Total Amount Summary */}
            <div style={{
              background: 'rgba(15, 23, 42, 0.6)',
              padding: '1rem',
              borderRadius: '12px',
              border: '1px solid var(--border-color)',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Amount Payable</span>
                {discountAmount > 0 && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', textDecoration: 'line-through', marginLeft: '0.5rem' }}>
                    ₹{cartValue.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>
                ₹{finalAmount.toLocaleString('en-IN')}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>
                Select Test Payment Option:
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setSelectedMethod('UPI')}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '10px',
                    border: selectedMethod === 'UPI' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                    background: selectedMethod === 'UPI' ? 'var(--primary-light)' : 'rgba(255, 255, 255, 0.03)',
                    color: 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  <QrCode size={18} color="var(--primary)" />
                  UPI / GPay (QR)
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMethod('Credit Card')}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '10px',
                    border: selectedMethod === 'Credit Card' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                    background: selectedMethod === 'Credit Card' ? 'var(--primary-light)' : 'rgba(255, 255, 255, 0.03)',
                    color: 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.85rem'
                  }}
                >
                  <CreditCard size={18} color="#38bdf8" />
                  Test Credit Card
                </button>
              </div>
            </div>

            {/* Method Content */}
            {selectedMethod === 'UPI' ? (
              <div style={{
                background: 'rgba(0, 0, 0, 0.4)',
                padding: '1rem',
                borderRadius: '12px',
                textAlign: 'center',
                marginBottom: '1.25rem',
                border: '1px solid var(--border-color)'
              }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  background: '#ffffff',
                  margin: '0 auto 0.75rem',
                  padding: '8px',
                  borderRadius: '8px'
                }}>
                  {/* Simulated QR Code SVG pattern */}
                  <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                    <path d="M0,0 h30 v30 h-30 z M40,0 h20 v10 h-20 z M70,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z M80,10 h10 v10 h-10 z M0,40 h10 v20 h-10 z M30,40 h30 v10 h-30 z M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z M40,60 h20 v40 h-20 z M70,70 h30 v10 h-30 z M70,90 h20 v10 h-20 z" fill="#000" />
                  </svg>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Scan QR with GPay / PhonePe / Paytm or VPA: <span style={{ fontFamily: 'var(--font-mono)', color: '#fff' }}>opticheckout@razorpay</span>
                </div>
              </div>
            ) : (
              <div style={{
                background: 'rgba(0, 0, 0, 0.4)',
                padding: '1rem',
                borderRadius: '12px',
                marginBottom: '1.25rem',
                border: '1px solid var(--border-color)',
                fontSize: '0.8rem'
              }}>
                <div style={{ marginBottom: '0.5rem', color: 'var(--text-muted)' }}>
                  Test Card Number: <span style={{ fontFamily: 'var(--font-mono)', color: '#fff', fontWeight: 600 }}>4111 •••• •••• 1111</span>
                </div>
                <div style={{ color: 'var(--text-muted)' }}>
                  Expiry: <span style={{ color: '#fff' }}>12/28</span> • CVV: <span style={{ color: '#fff' }}>123</span>
                </div>
              </div>
            )}

            {/* Action Pay Button */}
            <button
              onClick={handleSimulatePayment}
              disabled={isProcessing}
              className="btn-primary"
              style={{
                width: '100%',
                padding: '0.85rem',
                justifyContent: 'center',
                fontSize: '1rem',
                background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)'
              }}
            >
              <Lock size={18} />
              {isProcessing ? 'Processing Test Payment...' : `Simulate Pay ₹${finalAmount.toLocaleString('en-IN')}`}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
