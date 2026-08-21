import json
import random
import uuid
from datetime import datetime, timedelta
from database import SessionLocal, engine, Base
from models import Customer, CheckoutSession, AgentIntervention, PaymentTransaction, FollowUpLog
from agents.orchestrator import AgenticWorkflowOrchestrator

PRODUCTS_CATALOG = [
    {"name": "UltraNoise Wireless ANC Headphones", "price": 4999.0, "category": "Electronics"},
    {"name": "Ergonomic Smartwatch Pro v2", "price": 2999.0, "category": "Wearables"},
    {"name": "Premium Leather Travel Duffle", "price": 3499.0, "category": "Fashion"},
    {"name": "Organic Roast Coffee Beans (1kg)", "price": 850.0, "category": "Gourmet"},
    {"name": "4K Ultra HD Streaming Dongle", "price": 3199.0, "category": "Electronics"},
    {"name": "Minimalist Stainless Water Flask", "price": 699.0, "category": "Lifestyle"},
    {"name": "Mechanical RGB Gaming Keyboard", "price": 4299.0, "category": "Gaming"},
    {"name": "Ceramic Desk Planter Set", "price": 1299.0, "category": "Home & Living"}
]

CUSTOMER_NAMES = [
    ("Aarav Sharma", "aarav.sharma@example.com", "UPI", 4, 12500.0),
    ("Priya Patel", "priya.patel@example.com", "Credit Card", 0, 0.0),
    ("Rohan Mehta", "rohan.mehta@example.com", "UPI", 8, 28400.0),
    ("Ananya Iyer", "ananya.iyer@example.com", "Debit Card", 1, 3200.0),
    ("Vikram Singh", "vikram.singh@example.com", "BNPL", 0, 0.0),
    ("Sneha Reddy", "sneha.reddy@example.com", "UPI", 12, 45000.0),
    ("Kabir Gupta", "kabir.gupta@example.com", "Netbanking", 2, 6700.0),
    ("Dia Deshmukh", "dia.deshmukh@example.com", "Credit Card", 0, 0.0),
    ("Arjun Verma", "arjun.verma@example.com", "UPI", 6, 18900.0),
    ("Neha Kapoor", "neha.kapoor@example.com", "UPI", 0, 0.0),
    ("Siddharth Nair", "siddharth.nair@example.com", "Credit Card", 3, 9800.0),
    ("Tanvi Joshi", "tanvi.joshi@example.com", "UPI", 0, 0.0),
    ("Aditya Malhotra", "aditya.malhotra@example.com", "BNPL", 1, 4200.0),
    ("Riya Sen", "riya.sen@example.com", "UPI", 5, 16300.0),
    ("Karan Bhatia", "karan.bhatia@example.com", "Debit Card", 0, 0.0)
]

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Clear existing data
    db.query(FollowUpLog).delete()
    db.query(PaymentTransaction).delete()
    db.query(AgentIntervention).delete()
    db.query(CheckoutSession).delete()
    db.query(Customer).delete()
    db.commit()

    orchestrator = AgenticWorkflowOrchestrator()
    created_customers = []

    # 1. Create Customers
    for idx, (name, email, pref_pay, prev_purchases, ltv) in enumerate(CUSTOMER_NAMES):
        cid = f"CUST-{1000 + idx}"
        customer = Customer(
            customer_id=cid,
            name=name,
            email=email,
            previous_purchases=prev_purchases,
            lifetime_value=ltv,
            preferred_payment_method=pref_pay
        )
        db.add(customer)
        created_customers.append(customer)
    db.commit()

    # 2. Generate 45 Checkout Sessions over the last 14 days
    now = datetime.utcnow()

    for i in range(45):
        customer = random.choice(created_customers)
        session_id = f"SESS-{8000 + i}"
        days_ago = random.randint(0, 14)
        hours_ago = random.randint(0, 23)
        created_date = now - timedelta(days=days_ago, hours=hours_ago)

        # Select items
        selected_prod = random.sample(PRODUCTS_CATALOG, random.randint(1, 3))
        items = [{"name": p["name"], "price": p["price"], "quantity": random.randint(1, 2), "category": p["category"]} for p in selected_prod]
        cart_value = sum(item["price"] * item["quantity"] for item in items)

        idle_seconds = random.choice([15, 30, 45, 90, 140, 210, 320])
        failed_attempts = random.choice([0, 0, 0, 1, 2])
        device_type = random.choice(["Mobile", "Mobile", "Desktop", "Tablet"])

        customer_dict = {
            "customer_id": customer.customer_id,
            "previous_purchases": customer.previous_purchases,
            "lifetime_value": customer.lifetime_value,
            "preferred_payment_method": customer.preferred_payment_method
        }

        session_dict = {
            "session_id": session_id,
            "cart_value": cart_value,
            "items": items,
            "idle_duration_seconds": idle_seconds,
            "previous_failed_attempts": failed_attempts,
            "device_type": device_type,
            "customer_name": customer.name
        }

        # Run multi-agent engine
        workflow = orchestrator.run_workflow(customer_dict, session_dict)

        pred = workflow["abandonment_prediction"]
        offer = workflow["offer_decision"]
        pay = workflow["payment_action"]

        # Determine outcome distribution
        # High risk: 40% converted post-intervention, 60% abandoned
        # Medium risk: 75% converted post-intervention, 25% abandoned
        # Low risk: 92% completed, 8% abandoned
        r_level = pred["risk_level"]
        roll = random.random()

        if r_level == "Low Risk":
            status = "COMPLETED" if roll < 0.92 else "ABANDONED"
        elif r_level == "Medium Risk":
            status = "COMPLETED" if roll < 0.75 else "INTERVENED"
        else: # High Risk
            status = "COMPLETED" if roll < 0.45 else ("INTERVENED" if roll < 0.75 else "ABANDONED")

        session_obj = CheckoutSession(
            session_id=session_id,
            customer_id=customer.customer_id,
            customer_name=customer.name,
            cart_value=cart_value,
            items_json=json.dumps(items),
            checkout_stage="payment_step",
            idle_duration_seconds=idle_seconds,
            previous_failed_attempts=failed_attempts,
            device_type=device_type,
            risk_score=pred["risk_score"],
            risk_level=pred["risk_level"],
            predicted_reasons_json=json.dumps(pred["primary_factors"]),
            status=status,
            created_at=created_date,
            updated_at=created_date
        )
        db.add(session_obj)

        # Log intervention if offered
        if offer["action_type"] != "NO_OFFER":
            intervention_status = "CONVERTED" if status == "COMPLETED" else "APPLIED"
            intervention = AgentIntervention(
                session_id=session_id,
                risk_level=offer["risk_level"],
                recommended_action=offer["recommended_action"],
                action_type=offer["action_type"],
                offer_code=offer["offer_code"],
                discount_percent=offer["discount_percent"],
                reasoning=offer["reasoning"],
                intervention_status=intervention_status,
                created_at=created_date + timedelta(minutes=2)
            )
            db.add(intervention)

        # Log completed payment transaction
        if status == "COMPLETED":
            disc = round(cart_value * (offer["discount_percent"] / 100.0), 2)
            final_amt = max(cart_value - disc, 0.0)
            trans = PaymentTransaction(
                transaction_id=f"TXN-{uuid.uuid4().hex[:10].upper()}",
                session_id=session_id,
                amount=cart_value,
                discount_applied=disc,
                final_amount=final_amt,
                payment_method=customer.preferred_payment_method,
                status="COMPLETED",
                razorpay_order_id=pay["razorpay_sandbox_order_id"],
                razorpay_payment_id=f"pay_rzp_mock_{uuid.uuid4().hex[:10]}",
                created_at=created_date + timedelta(minutes=5)
            )
            db.add(trans)

        # Log follow-up if abandoned or intervened
        if status in ("ABANDONED", "INTERVENED"):
            followup = FollowUpLog(
                session_id=session_id,
                follow_up_type=workflow["follow_up_recommendation"]["channel"],
                message=workflow["follow_up_recommendation"]["message"],
                resend_link=pay["simulated_payment_url"],
                status="SENT",
                sent_at=created_date + timedelta(minutes=15)
            )
            db.add(followup)

    db.commit()
    db.close()
    print("Database successfully seeded with 45 realistic checkout sessions!")

if __name__ == "__main__":
    seed_database()
