from typing import Dict, Any

class OfferDecisionAgent:
    """
    Agent 3: Offer Decision Agent
    Evaluates customer profile and predicted risk to decide the most suitable intervention,
    specifying discount percentages, coupon codes, action types, and detailed AI rationale.
    """

    def decide(self, analysis: Dict[str, Any], risk_prediction: Dict[str, Any]) -> Dict[str, Any]:
        risk_level = risk_prediction.get("risk_level", "Low Risk")
        risk_score = risk_prediction.get("risk_score", 0.0)
        failed_attempts = analysis.get("failed_attempts", 0)
        cart_value = analysis.get("cart_value", 0.0)
        preferred_payment = analysis.get("preferred_payment_method", "UPI")
        previous_purchases = analysis.get("previous_purchases", 0)

        # Decision matrix logic
        if risk_level == "Low Risk":
            action_type = "NO_OFFER"
            recommended_action = "No Offer Required"
            offer_code = None
            discount_percent = 0.0
            reasoning = (
                f"Customer risk score is low ({risk_score}%). Customer has high purchase intent and high trust "
                f"({previous_purchases} past purchases). Withholding promotional discounts to preserve store profit margins."
            )

        elif failed_attempts > 0:
            action_type = "PAYMENT_RECOMMENDATION"
            recommended_action = "Switch to UPI / GPay Instant Pay + ₹100 Cashback"
            offer_code = "UPI100"
            discount_percent = 5.0
            reasoning = (
                f"Detected {failed_attempts} failed payment attempt(s). Main friction is gateway failure on {preferred_payment}. "
                f"Recommending switching to instant UPI payment with a ₹100 instant cashback incentive to guarantee fast completion."
            )

        elif risk_level == "High Risk" and cart_value > 4000:
            action_type = "FLASH_OFFER"
            recommended_action = "15-Minute Flash 15% OFF + Free Express Shipping"
            offer_code = "FLASH15"
            discount_percent = 15.0
            reasoning = (
                f"High abandonment risk score ({risk_score}%) with a high cart value of ₹{cart_value:,.2f}. "
                f"Customer is hesitant and price-sensitive. Triggering urgent 15-minute countdown discount of 15% "
                f"to overcome price barrier and close sale immediately."
            )

        elif risk_level == "High Risk":
            action_type = "DISCOUNT"
            recommended_action = "10% Instant Checkout Discount"
            offer_code = "SAVE10"
            discount_percent = 10.0
            reasoning = (
                f"High risk level ({risk_score}% score). Customer exhibits hesitation without previous store history. "
                f"Offering a 10% instant discount coupon code 'SAVE10' to incentivize completion."
            )

        elif cart_value < 2000 and risk_level == "Medium Risk":
            action_type = "FREE_SHIPPING"
            recommended_action = "Free Express Shipping Unlock"
            offer_code = "FREESHIP"
            discount_percent = 8.0
            reasoning = (
                f"Medium risk level ({risk_score}%) on lower ticket cart (₹{cart_value:,.2f}). "
                f"Shipping fees are a key drop-off factor for this cart range. Unlocking Free Express Shipping "
                f"to eliminate extra cost anxiety."
            )

        else:
            action_type = "REMINDER"
            recommended_action = "10-Minute Cart Reservation & Nudge"
            offer_code = "RESERVED"
            discount_percent = 0.0
            reasoning = (
                f"Medium risk score ({risk_score}%). Customer is browsing and taking time. Displaying a friendly "
                f"cart reservation timer notification to signal product stock scarcity without diminishing cart margin."
            )

        return {
            "agent": "Offer Decision Agent",
            "risk_level": risk_level,
            "action_type": action_type,
            "recommended_action": recommended_action,
            "offer_code": offer_code,
            "discount_percent": discount_percent,
            "reasoning": reasoning
        }
