import uuid
from typing import Dict, Any

class PaymentActionAgent:
    """
    Agent 4: Payment Action Agent
    Generates simulated payment payloads, Razorpay test sandbox order tokens,
    pre-filled checkout payment links, QR code specifications, and coupon applications.
    """

    def generate_payment_action(self, session_data: Dict[str, Any], decision: Dict[str, Any]) -> Dict[str, Any]:
        session_id = session_data.get("session_id", str(uuid.uuid4())[:8])
        cart_value = session_data.get("cart_value", 0.0)
        discount_percent = decision.get("discount_percent", 0.0)
        offer_code = decision.get("offer_code")
        action_type = decision.get("action_type", "NO_OFFER")

        # Calculate final amount after discount
        discount_amount = round(cart_value * (discount_percent / 100.0), 2)
        final_amount = round(max(cart_value - discount_amount, 0.0), 2)

        # Generate mock Razorpay Order ID
        razorpay_order_id = f"order_rzp_test_{uuid.uuid4().hex[:12]}"
        simulated_payment_url = f"https://checkout.opticheckout.ai/pay/{session_id}?code={offer_code or ''}"
        
        # Payment QR Code data payload
        qr_payload = f"upi://pay?pa=opticheckout@razorpay&pn=OptiCheckoutStore&am={final_amount:.2f}&tn=Order_{session_id}"

        payment_payload = {
            "agent": "Payment Action Agent",
            "session_id": session_id,
            "original_amount": cart_value,
            "discount_amount": discount_amount,
            "final_amount": final_amount,
            "applied_coupon": offer_code,
            "razorpay_sandbox_order_id": razorpay_order_id,
            "simulated_payment_url": simulated_payment_url,
            "qr_code_payload": qr_payload,
            "payment_action_type": action_type,
            "status": "PAYMENT_LINK_READY",
            "instructions": (
                f"Generated test payment link for session {session_id}. "
                f"Final checkout payable: ₹{final_amount:,.2f} (Saved ₹{discount_amount:,.2f}). "
                f"Razorpay Sandbox Order ID: {razorpay_order_id}"
            )
        }

        return payment_payload
