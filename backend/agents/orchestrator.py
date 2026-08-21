from typing import Dict, Any, Optional
from sqlalchemy.orm import Session

from agents.customer_analysis_agent import CustomerAnalysisAgent
from agents.abandonment_prediction_agent import AbandonmentPredictionAgent
from agents.offer_decision_agent import OfferDecisionAgent
from agents.payment_action_agent import PaymentActionAgent
from agents.follow_up_agent import FollowUpAgent
from agents.growth_analytics_agent import GrowthAnalyticsAgent

class AgenticWorkflowOrchestrator:
    """
    Master Orchestrator for the 6-Agent Checkout Optimization System.
    Executes the sequential agentic chain:
    Customer Analysis -> Abandonment Prediction -> Offer Decision -> Payment Action -> Follow-up -> Growth Analytics
    """

    def __init__(self):
        self.analysis_agent = CustomerAnalysisAgent()
        self.prediction_agent = AbandonmentPredictionAgent()
        self.offer_agent = OfferDecisionAgent()
        self.payment_agent = PaymentActionAgent()
        self.follow_up_agent = FollowUpAgent()
        self.growth_agent = GrowthAnalyticsAgent()

    def run_workflow(
        self,
        customer_data: Dict[str, Any],
        session_data: Dict[str, Any],
        db: Optional[Session] = None
    ) -> Dict[str, Any]:

        # Step 1: Customer Analysis Agent
        analysis = self.analysis_agent.analyze(customer_data, session_data)

        # Step 2: Abandonment Prediction Agent
        prediction = self.prediction_agent.predict(analysis)

        # Step 3: Offer Decision Agent
        decision = self.offer_agent.decide(analysis, prediction)

        # Step 4: Payment Action Agent
        payment_action = self.payment_agent.generate_payment_action(session_data, decision)

        # Step 5: Follow-up Agent
        follow_up = self.follow_up_agent.recommend_follow_up(session_data, decision, payment_action)

        # Step 6: Growth Analytics Agent
        analytics = self.growth_agent.compute_analytics(db) if db else {}

        return {
            "session_id": session_data.get("session_id"),
            "customer_id": customer_data.get("customer_id"),
            "customer_analysis": analysis,
            "abandonment_prediction": prediction,
            "offer_decision": decision,
            "payment_action": payment_payload_clean(payment_action),
            "follow_up_recommendation": follow_up,
            "growth_analytics": analytics,
            "overall_summary": (
                f"Agent workflow executed for session {session_data.get('session_id')}. "
                f"Predicted Risk: {prediction['risk_level']} ({prediction['risk_score']}%). "
                f"Recommended Action: {decision['recommended_action']}. "
                f"Payment link generated: {payment_action['simulated_payment_url']}."
            )
        }

def payment_payload_clean(payload: Dict[str, Any]) -> Dict[str, Any]:
    return payload
