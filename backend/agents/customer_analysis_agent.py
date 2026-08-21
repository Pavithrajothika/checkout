from typing import Dict, Any

class CustomerAnalysisAgent:
    """
    Agent 1: Customer Analysis Agent
    Analyzes cart metrics, shopping habits, checkout activity, and past purchase history
    to generate a comprehensive Customer Behavior Summary.
    """
    
    def analyze(self, customer_data: Dict[str, Any], session_data: Dict[str, Any]) -> Dict[str, Any]:
        cart_value = session_data.get("cart_value", 0.0)
        items = session_data.get("items", [])
        item_count = sum(item.get("quantity", 1) for item in items) if items else 1
        previous_purchases = customer_data.get("previous_purchases", 0)
        lifetime_value = customer_data.get("lifetime_value", 0.0)
        preferred_payment = customer_data.get("preferred_payment_method", "UPI")
        idle_seconds = session_data.get("idle_duration_seconds", 0)
        failed_attempts = session_data.get("previous_failed_attempts", 0)
        device_type = session_data.get("device_type", "Mobile")

        # Classify buyer type
        if previous_purchases == 0:
            buyer_segment = "First-Time Buyer"
        elif previous_purchases > 5:
            buyer_segment = "VIP / Frequent Buyer"
        else:
            buyer_segment = "Returning Buyer"

        # Cart value category
        if cart_value < 1000:
            value_tier = "Low Ticket"
        elif cart_value < 5000:
            value_tier = "Mid Ticket"
        else:
            value_tier = "High Ticket"

        # Behavior friction indicator
        friction_points = []
        if idle_seconds > 120:
            friction_points.append(f"High idle time on checkout ({idle_seconds}s hesitation)")
        if failed_attempts > 0:
            friction_points.append(f"{failed_attempts} previous failed payment attempt(s)")
        if cart_value > 4000 and previous_purchases == 0:
            friction_points.append("High cart value for a first-time store visitor")

        summary_text = (
            f"{buyer_segment} on {device_type} with a {value_tier} cart of ₹{cart_value:,.2f} ({item_count} items). "
            f"Prefers {preferred_payment}. "
            + (f"Exhibiting friction: {', '.join(friction_points)}." if friction_points else "Smooth checkout flow detected.")
        )

        return {
            "agent": "Customer Analysis Agent",
            "buyer_segment": buyer_segment,
            "value_tier": value_tier,
            "cart_value": cart_value,
            "item_count": item_count,
            "previous_purchases": previous_purchases,
            "lifetime_value": lifetime_value,
            "preferred_payment_method": preferred_payment,
            "idle_seconds": idle_seconds,
            "failed_attempts": failed_attempts,
            "device_type": device_type,
            "friction_points": friction_points,
            "summary": summary_text
        }
