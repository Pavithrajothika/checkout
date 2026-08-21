import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
from models import Customer, CheckoutSession
from agents.orchestrator import AgenticWorkflowOrchestrator

router = APIRouter(prefix="/api/simulator", tags=["Live Simulator"])
orchestrator = AgenticWorkflowOrchestrator()

class CartItem(BaseModel):
    name: str
    price: float
    quantity: int = 1
    category: Optional[str] = "General"

class SimulateCheckoutRequest(BaseModel):
    customer_name: str = "Demo Shopper"
    previous_purchases: int = 0
    preferred_payment_method: str = "UPI"
    items: List[CartItem]
    idle_duration_seconds: int = 45
    previous_failed_attempts: int = 0
    device_type: str = "Mobile"

@router.post("/run-flow")
def run_simulation(req: SimulateCheckoutRequest, db: Session = Depends(get_db)):
    session_id = f"SIM-{uuid.uuid4().hex[:6].upper()}"
    customer_id = f"CUST-SIM-{uuid.uuid4().hex[:4].upper()}"

    cart_items = [item.dict() for item in req.items]
    cart_value = sum(item["price"] * item["quantity"] for item in cart_items)

    customer_dict = {
        "customer_id": customer_id,
        "name": req.customer_name,
        "previous_purchases": req.previous_purchases,
        "lifetime_value": req.previous_purchases * 2500.0,
        "preferred_payment_method": req.preferred_payment_method
    }

    session_dict = {
        "session_id": session_id,
        "customer_name": req.customer_name,
        "cart_value": cart_value,
        "items": cart_items,
        "idle_duration_seconds": req.idle_duration_seconds,
        "previous_failed_attempts": req.previous_failed_attempts,
        "device_type": req.device_type
    }

    # Execute 6-agent workflow
    result = orchestrator.run_workflow(customer_dict, session_dict, db)

    # Persist in DB so it shows up on dashboard
    existing_cust = db.query(Customer).filter(Customer.email == f"{req.customer_name.lower().replace(' ', '.')}@example.com").first()
    if not existing_cust:
        existing_cust = Customer(
            customer_id=customer_id,
            name=req.customer_name,
            email=f"{req.customer_name.lower().replace(' ', '.')}@example.com",
            previous_purchases=req.previous_purchases,
            preferred_payment_method=req.preferred_payment_method
        )
        db.add(existing_cust)
        db.commit()

    pred = result["abandonment_prediction"]
    session_obj = CheckoutSession(
        session_id=session_id,
        customer_id=existing_cust.customer_id,
        customer_name=req.customer_name,
        cart_value=cart_value,
        items_json=str(cart_items).replace("'", '"'),
        idle_duration_seconds=req.idle_duration_seconds,
        previous_failed_attempts=req.previous_failed_attempts,
        device_type=req.device_type,
        risk_score=pred["risk_score"],
        risk_level=pred["risk_level"],
        predicted_reasons_json=str(pred["primary_factors"]).replace("'", '"'),
        status="INTERVENED"
    )
    db.add(session_obj)
    db.commit()

    return result
