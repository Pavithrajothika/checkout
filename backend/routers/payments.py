import uuid
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
from models import CheckoutSession, PaymentTransaction, AgentIntervention

router = APIRouter(prefix="/api/payments/razorpay", tags=["Razorpay Sandbox"])

class CreateOrderRequest(BaseModel):
    session_id: str
    amount: float
    offer_code: str = None
    discount_amount: float = 0.0

class PaymentCallbackRequest(BaseModel):
    session_id: str
    razorpay_order_id: str
    razorpay_payment_id: str
    payment_method: str = "UPI"
    amount: float
    discount_applied: float = 0.0

@router.post("/create-order")
def create_razorpay_sandbox_order(req: CreateOrderRequest, db: Session = Depends(get_db)):
    session = db.query(CheckoutSession).filter(CheckoutSession.session_id == req.session_id).first()
    
    razorpay_order_id = f"order_rzp_sandbox_{uuid.uuid4().hex[:12]}"
    final_amount = max(req.amount - req.discount_amount, 0.0)

    return {
        "status": "CREATED",
        "razorpay_order_id": razorpay_order_id,
        "currency": "INR",
        "amount_in_paisa": int(final_amount * 100),
        "original_amount": req.amount,
        "discount_applied": req.discount_amount,
        "final_amount": final_amount,
        "offer_code": req.offer_code,
        "key_id": "rzp_test_OptiCheckoutSandboxKey99",
        "store_name": "OptiCheckout Merchant Store"
    }

@router.post("/verify")
def verify_payment_callback(req: PaymentCallbackRequest, db: Session = Depends(get_db)):
    session = db.query(CheckoutSession).filter(CheckoutSession.session_id == req.session_id).first()
    
    if session:
        session.status = "COMPLETED"
        session.updated_at = datetime.utcnow()

        # Update interventions status to CONVERTED
        for intv in session.interventions:
            intv.intervention_status = "CONVERTED"

        # Record payment transaction
        final_amt = max(req.amount - req.discount_applied, 0.0)
        txn = PaymentTransaction(
            transaction_id=f"TXN-{uuid.uuid4().hex[:10].upper()}",
            session_id=req.session_id,
            amount=req.amount,
            discount_applied=req.discount_applied,
            final_amount=final_amt,
            payment_method=req.payment_method,
            status="COMPLETED",
            razorpay_order_id=req.razorpay_order_id,
            razorpay_payment_id=req.razorpay_payment_id or f"pay_rzp_mock_{uuid.uuid4().hex[:8]}"
        )
        db.add(txn)
        db.commit()

    return {
        "success": True,
        "message": "Payment verified successfully in Razorpay Sandbox mode!",
        "session_id": req.session_id,
        "payment_status": "COMPLETED",
        "transaction_id": f"TXN-{uuid.uuid4().hex[:10].upper()}",
        "amount_paid": req.amount - req.discount_applied,
        "recovered_revenue": req.amount - req.discount_applied
    }
