import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from database import Base

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(String, unique=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    previous_purchases = Column(Integer, default=0)
    lifetime_value = Column(Float, default=0.0)
    preferred_payment_method = Column(String, default="UPI")  # UPI, Credit Card, Debit Card, BNPL, Netbanking, COD
    created_at = Column(DateTime, default=datetime.utcnow)

    sessions = relationship("CheckoutSession", back_populates="customer")


class CheckoutSession(Base):
    __tablename__ = "checkout_sessions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, unique=True, index=True)
    customer_id = Column(String, ForeignKey("customers.customer_id"), nullable=False)
    customer_name = Column(String, nullable=False)
    cart_value = Column(Float, nullable=False)
    items_json = Column(Text, default="[]")  # JSON string of cart items
    checkout_stage = Column(String, default="payment_step")  # cart_review, shipping_info, payment_step, order_review
    idle_duration_seconds = Column(Integer, default=0)
    previous_failed_attempts = Column(Integer, default=0)
    device_type = Column(String, default="Mobile")  # Mobile, Desktop, Tablet
    
    # AI Analysis & Risk Output
    risk_score = Column(Float, default=0.0)  # 0.0 to 100.0
    risk_level = Column(String, default="Low Risk")  # Low Risk, Medium Risk, High Risk
    predicted_reasons_json = Column(Text, default="[]")
    
    # Status: ACTIVE, ABANDONED, INTERVENED, COMPLETED, FOLLOW_UP_SENT
    status = Column(String, default="ACTIVE")
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    customer = relationship("Customer", back_populates="sessions")
    interventions = relationship("AgentIntervention", back_populates="session", cascade="all, delete-orphan")
    transactions = relationship("PaymentTransaction", back_populates="session", cascade="all, delete-orphan")
    followups = relationship("FollowUpLog", back_populates="session", cascade="all, delete-orphan")

    def get_items(self):
        try:
            return json.loads(self.items_json) if self.items_json else []
        except Exception:
            return []

    def set_items(self, items):
        self.items_json = json.dumps(items)

    def get_reasons(self):
        try:
            return json.loads(self.predicted_reasons_json) if self.predicted_reasons_json else []
        except Exception:
            return []

    def set_reasons(self, reasons):
        self.predicted_reasons_json = json.dumps(reasons)


class AgentIntervention(Base):
    __tablename__ = "agent_interventions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("checkout_sessions.session_id"), nullable=False)
    risk_level = Column(String, nullable=False)
    recommended_action = Column(String, nullable=False)  # e.g., "10% Discount", "Free Shipping", "UPI Fast Checkout"
    action_type = Column(String, nullable=False)  # DISCOUNT, FREE_SHIPPING, PAYMENT_RECOMMENDATION, FLASH_OFFER, REMINDER, NO_OFFER
    offer_code = Column(String, nullable=True)
    discount_percent = Column(Float, default=0.0)
    offer_details = Column(Text, default="{}")
    reasoning = Column(Text, nullable=False)  # Detailed AI Explanation
    
    # Status: PENDING, APPLIED, CONVERTED, DECLINED
    intervention_status = Column(String, default="PENDING")
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("CheckoutSession", back_populates="interventions")


class PaymentTransaction(Base):
    __tablename__ = "payment_transactions"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(String, unique=True, index=True)
    session_id = Column(String, ForeignKey("checkout_sessions.session_id"), nullable=False)
    amount = Column(Float, nullable=False)
    discount_applied = Column(Float, default=0.0)
    final_amount = Column(Float, nullable=False)
    payment_method = Column(String, nullable=False)  # UPI, Credit Card, Debit Card, BNPL, Netbanking
    status = Column(String, default="PENDING")  # PENDING, COMPLETED, FAILED
    razorpay_order_id = Column(String, nullable=True)
    razorpay_payment_id = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("CheckoutSession", back_populates="transactions")


class FollowUpLog(Base):
    __tablename__ = "follow_up_logs"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("checkout_sessions.session_id"), nullable=False)
    follow_up_type = Column(String, nullable=False)  # REMINDER_EMAIL, SMS_DISCOUNT_LINK, PAYMENT_LINK_RESEND, CONCIERGE_CHAT
    message = Column(Text, nullable=False)
    resend_link = Column(String, nullable=False)
    status = Column(String, default="SENT")  # SENT, DELIVERED, CLICKED, CONVERTED
    sent_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("CheckoutSession", back_populates="followups")
