from typing import Dict, Any

class FollowUpAgent:
    """
    Agent 5: Follow-up Agent
    If checkout remains incomplete post-intervention, automatically generates
    personalized follow-up actions (Email, SMS, WhatsApp resend, AI concierge).
    """

    def recommend_follow_up(self, session_data: Dict[str, Any], decision: Dict[str, Any], payment_action: Dict[str, Any]) -> Dict[str, Any]:
        customer_name = session_data.get("customer_name", "Valued Customer")
        session_id = session_data.get("session_id", "SESSION")
        cart_value = session_data.get("cart_value", 0.0)
        final_amount = payment_action.get("final_amount", cart_value)
        offer_code = decision.get("offer_code") or "SPECIAL10"

        resend_link = payment_action.get("simulated_payment_url", f"https://checkout.opticheckout.ai/pay/{session_id}")

        # Follow-up channel decision based on risk
        risk_level = decision.get("risk_level", "Medium Risk")
        
        if risk_level == "High Risk":
            follow_up_channel = "WHATSAPP_SMS_FLASH"
            recommended_action = "WhatsApp & SMS Flash Resend with Extra 5% Incentive"
            message_template = (
                f"Hi {customer_name}! Your cart (₹{final_amount:,.2f}) was reserved for you. "
                f"Use code {offer_code} now to complete payment before stock runs out: {resend_link}"
            )
        elif risk_level == "Medium Risk":
            follow_up_channel = "EMAIL_REMINDER"
            recommended_action = "Personalized Abandoned Cart Email Nudge"
            message_template = (
                f"Hello {customer_name}, you left items in your cart! "
                f"We saved your bag (₹{final_amount:,.2f}). Click here to finish checkout instantly: {resend_link}"
            )
        else:
            follow_up_channel = "GENTLE_NUDGE"
            recommended_action = "Standard Cart Reminder Notification"
            message_template = (
                f"Hi {customer_name}, your items are waiting for you in your cart. "
                f"Complete your purchase here: {resend_link}"
            )

        return {
            "agent": "Follow-up Agent",
            "session_id": session_id,
            "channel": follow_up_channel,
            "recommended_action": recommended_action,
            "message": message_template,
            "resend_link": resend_link,
            "trigger_schedule": "Immediate (T+15 mins)",
            "status": "FOLLOW_UP_SCHEDULED"
        }
