from typing import Dict, Any, List

class AbandonmentPredictionAgent:
    """
    Agent 2: Abandonment Prediction Agent
    Calculates probability (0-100%) that customer will abandon checkout,
    determines risk tier (Low, Medium, High), and details primary friction factors.
    """

    def predict(self, analysis_summary: Dict[str, Any]) -> Dict[str, Any]:
        cart_value = analysis_summary.get("cart_value", 0.0)
        previous_purchases = analysis_summary.get("previous_purchases", 0)
        idle_seconds = analysis_summary.get("idle_seconds", 0)
        failed_attempts = analysis_summary.get("failed_attempts", 0)
        device_type = analysis_summary.get("device_type", "Mobile")

        score = 15.0  # Base risk baseline
        reasons: List[str] = []

        # 1. New customer risk factor
        if previous_purchases == 0:
            score += 20.0
            reasons.append("First-time buyer without historical store trust")

        # 2. Cart size / price sensitivity
        if cart_value > 6000:
            score += 25.0
            reasons.append(f"High cart value (₹{cart_value:,.2f}) creates price shock hesitation")
        elif cart_value > 2500:
            score += 15.0
            reasons.append(f"Moderate-to-high cart value (₹{cart_value:,.2f})")

        # 3. Checkout hesitation / Idle duration
        if idle_seconds > 180:
            score += 30.0
            reasons.append(f"Extreme checkout hesitation ({idle_seconds}s spent idle on payment step)")
        elif idle_seconds > 90:
            score += 18.0
            reasons.append(f"Significant checkout hesitation ({idle_seconds}s idle time)")

        # 4. Failed payment attempts (critical friction)
        if failed_attempts >= 2:
            score += 35.0
            reasons.append(f"Critical payment friction ({failed_attempts} failed payment attempts)")
        elif failed_attempts == 1:
            score += 20.0
            reasons.append("1 previous failed payment attempt")

        # 5. Mobile checkout drop-off tendency
        if device_type == "Mobile":
            score += 8.0
            reasons.append("Mobile browsing environment (higher drop-off statistical risk)")

        # Cap score between 5.0 and 98.0
        final_score = min(max(round(score, 1), 5.0), 98.0)

        # Risk level categorization
        if final_score < 35.0:
            risk_level = "Low Risk"
        elif final_score < 68.0:
            risk_level = "Medium Risk"
        else:
            risk_level = "High Risk"

        if not reasons:
            reasons.append("Customer shows strong purchasing signals and low hesitation")

        return {
            "agent": "Abandonment Prediction Agent",
            "risk_score": final_score,
            "risk_level": risk_level,
            "primary_factors": reasons
        }
