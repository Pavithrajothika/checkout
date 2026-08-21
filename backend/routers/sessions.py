import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import CheckoutSession, Customer, AgentIntervention, PaymentTransaction, FollowUpLog
from agents.orchestrator import AgenticWorkflowOrchestrator

router = APIRouter(prefix="/api/sessions", tags=["Checkout Sessions"])
orchestrator = AgenticWorkflowOrchestrator()

@router.get("")
def get_checkout_sessions(
    search: Optional[str] = None,
    risk_level: Optional[str] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(CheckoutSession).order_by(CheckoutSession.created_at.desc())

    if risk_level:
        query = query.filter(CheckoutSession.risk_level == risk_level)
    if status:
        query = query.filter(CheckoutSession.status == status)
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (CheckoutSession.session_id.like(search_pattern)) |
            (CheckoutSession.customer_name.like(search_pattern))
        )

    sessions = query.limit(100).all()

    result = []
    for s in sessions:
        items = s.get_items()
        reasons = s.get_reasons()
        customer = s.customer
        latest_intv = s.interventions[-1] if s.interventions else None

        result.append({
            "id": s.id,
            "session_id": s.session_id,
            "customer_id": s.customer_id,
            "customer_name": s.customer_name,
            "cart_value": s.cart_value,
            "item_count": len(items),
            "items": items,
            "risk_score": s.risk_score,
            "risk_level": s.risk_level,
            "predicted_reasons": reasons,
            "status": s.status,
            "idle_duration_seconds": s.idle_duration_seconds,
            "previous_failed_attempts": s.previous_failed_attempts,
            "device_type": s.device_type,
            "created_at": s.created_at.isoformat() if s.created_at else None,
            "preferred_payment_method": customer.preferred_payment_method if customer else "UPI",
            "previous_purchases": customer.previous_purchases if customer else 0,
            "recommended_action": latest_intv.recommended_action if latest_intv else "None"
        })

    return result


@router.get("/{session_id}")
def get_session_detail(session_id: str, db: Session = Depends(get_db)):
    session = db.query(CheckoutSession).filter(CheckoutSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Checkout session not found")

    customer = session.customer
    customer_dict = {
        "customer_id": customer.customer_id if customer else "CUST-MOCK",
        "name": customer.name if customer else session.customer_name,
        "email": customer.email if customer else "customer@example.com",
        "previous_purchases": customer.previous_purchases if customer else 0,
        "lifetime_value": customer.lifetime_value if customer else 0.0,
        "preferred_payment_method": customer.preferred_payment_method if customer else "UPI"
    }

    session_dict = {
        "session_id": session.session_id,
        "cart_value": session.cart_value,
        "items": session.get_items(),
        "idle_duration_seconds": session.idle_duration_seconds,
        "previous_failed_attempts": session.previous_failed_attempts,
        "device_type": session.device_type,
        "customer_name": session.customer_name
    }

    # Run workflow to obtain full agent step details
    workflow_output = orchestrator.run_workflow(customer_dict, session_dict, db)

    interventions_log = [
        {
            "id": i.id,
            "risk_level": i.risk_level,
            "recommended_action": i.recommended_action,
            "action_type": i.action_type,
            "offer_code": i.offer_code,
            "discount_percent": i.discount_percent,
            "reasoning": i.reasoning,
            "status": i.intervention_status,
            "created_at": i.created_at.isoformat() if i.created_at else None
        }
        for i in session.interventions
    ]

    followups_log = [
        {
            "id": f.id,
            "follow_up_type": f.follow_up_type,
            "message": f.message,
            "resend_link": f.resend_link,
            "status": f.status,
            "sent_at": f.sent_at.isoformat() if f.sent_at else None
        }
        for f in session.followups
    ]

    return {
        "session": {
            "session_id": session.session_id,
            "customer_id": session.customer_id,
            "customer_name": session.customer_name,
            "cart_value": session.cart_value,
            "items": session.get_items(),
            "checkout_stage": session.checkout_stage,
            "idle_duration_seconds": session.idle_duration_seconds,
            "previous_failed_attempts": session.previous_failed_attempts,
            "device_type": session.device_type,
            "risk_score": session.risk_score,
            "risk_level": session.risk_level,
            "predicted_reasons": session.get_reasons(),
            "status": session.status,
            "created_at": session.created_at.isoformat() if session.created_at else None
        },
        "customer": customer_dict,
        "workflow_output": workflow_output,
        "interventions_history": interventions_log,
        "followups_history": followups_log
    }


@router.post("/{session_id}/run-workflow")
def trigger_agent_workflow(session_id: str, db: Session = Depends(get_db)):
    session = db.query(CheckoutSession).filter(CheckoutSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    customer = session.customer
    customer_dict = {
        "customer_id": customer.customer_id if customer else "CUST-MOCK",
        "previous_purchases": customer.previous_purchases if customer else 0,
        "lifetime_value": customer.lifetime_value if customer else 0.0,
        "preferred_payment_method": customer.preferred_payment_method if customer else "UPI"
    }

    session_dict = {
        "session_id": session.session_id,
        "cart_value": session.cart_value,
        "items": session.get_items(),
        "idle_duration_seconds": session.idle_duration_seconds,
        "previous_failed_attempts": session.previous_failed_attempts,
        "device_type": session.device_type,
        "customer_name": session.customer_name
    }

    res = orchestrator.run_workflow(customer_dict, session_dict, db)

    # Update session in DB
    pred = res["abandonment_prediction"]
    session.risk_score = pred["risk_score"]
    session.risk_level = pred["risk_level"]
    session.set_reasons(pred["primary_factors"])
    if session.status == "ACTIVE":
        session.status = "INTERVENED"

    # Persist new intervention record
    dec = res["offer_decision"]
    if dec["action_type"] != "NO_OFFER":
        intv = AgentIntervention(
            session_id=session.session_id,
            risk_level=dec["risk_level"],
            recommended_action=dec["recommended_action"],
            action_type=dec["action_type"],
            offer_code=dec["offer_code"],
            discount_percent=dec["discount_percent"],
            reasoning=dec["reasoning"],
            intervention_status="APPLIED"
        )
        db.add(intv)

    db.commit()

    return res


@router.post("/{session_id}/followup")
def trigger_followup(session_id: str, db: Session = Depends(get_db)):
    session = db.query(CheckoutSession).filter(CheckoutSession.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    customer = session.customer
    customer_dict = {"customer_id": customer.customer_id if customer else "CUST-MOCK"}
    session_dict = {
        "session_id": session.session_id,
        "cart_value": session.cart_value,
        "items": session.get_items(),
        "customer_name": session.customer_name
    }

    res = orchestrator.run_workflow(customer_dict, session_dict, db)
    fu = res["follow_up_recommendation"]

    followup_log = FollowUpLog(
        session_id=session.session_id,
        follow_up_type=fu["channel"],
        message=fu["message"],
        resend_link=fu["resend_link"],
        status="SENT"
    )
    db.add(followup_log)
    session.status = "FOLLOW_UP_SENT"
    db.commit()

    return {"message": "Follow-up successfully sent", "followup": fu}
