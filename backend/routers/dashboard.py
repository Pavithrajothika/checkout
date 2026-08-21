from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from agents.growth_analytics_agent import GrowthAnalyticsAgent
from models import CheckoutSession, PaymentTransaction

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])
analytics_agent = GrowthAnalyticsAgent()

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    return analytics_agent.compute_analytics(db)

@router.get("/charts")
def get_dashboard_charts(db: Session = Depends(get_db)):
    sessions = db.query(CheckoutSession).all()

    # 1. Daily Conversion Trend (Last 14 days)
    now = datetime.utcnow()
    daily_data = {}
    for i in range(13, -1, -1):
        day_str = (now - timedelta(days=i)).strftime("%b %d")
        daily_data[day_str] = {"completed": 0, "abandoned": 0, "intervened": 0, "recovered": 0}

    for s in sessions:
        if s.created_at:
            day_str = s.created_at.strftime("%b %d")
            if day_str in daily_data:
                if s.status == "COMPLETED":
                    daily_data[day_str]["completed"] += 1
                    if s.interventions:
                        daily_data[day_str]["recovered"] += round(s.cart_value * 0.9, 2)
                elif s.status == "ABANDONED":
                    daily_data[day_str]["abandoned"] += 1
                elif s.status == "INTERVENED":
                    daily_data[day_str]["intervened"] += 1

    conversion_trend = [
        {
            "date": date_key,
            "Completed": data["completed"],
            "Abandoned": data["abandoned"],
            "Intervened": data["intervened"],
            "RevenueRecovered": data["recovered"]
        }
        for date_key, data in daily_data.items()
    ]

    # 2. Risk Distribution
    risk_counts = {"Low Risk": 0, "Medium Risk": 0, "High Risk": 0}
    for s in sessions:
        r_level = s.risk_level or "Low Risk"
        risk_counts[r_level] = risk_counts.get(r_level, 0) + 1

    risk_distribution = [
        {"name": "Low Risk", "value": risk_counts["Low Risk"], "color": "#10B981"},
        {"name": "Medium Risk", "value": risk_counts["Medium Risk"], "color": "#F59E0B"},
        {"name": "High Risk", "value": risk_counts["High Risk"], "color": "#EF4444"}
    ]

    # 3. Abandoned vs Completed Payment Methods Breakdown
    payment_methods = {}
    for s in sessions:
        pref = s.customer.preferred_payment_method if s.customer else "UPI"
        if pref not in payment_methods:
            payment_methods[pref] = {"method": pref, "completed": 0, "abandoned": 0}
        if s.status == "COMPLETED":
            payment_methods[pref]["completed"] += 1
        else:
            payment_methods[pref]["abandoned"] += 1

    payment_method_breakdown = list(payment_methods.values())

    # 4. Intervention Conversion Rate by Offer Type
    offers_stats = {}
    for s in sessions:
        for intv in s.interventions:
            act = intv.recommended_action
            if act not in offers_stats:
                offers_stats[act] = {"action": act, "total": 0, "converted": 0}
            offers_stats[act]["total"] += 1
            if intv.intervention_status == "CONVERTED" or s.status == "COMPLETED":
                offers_stats[act]["converted"] += 1

    intervention_performance = [
        {
            "action": k,
            "total": v["total"],
            "converted": v["converted"],
            "success_rate": round((v["converted"] / v["total"] * 100.0), 1) if v["total"] > 0 else 0
        }
        for k, v in offers_stats.items()
    ]

    return {
        "conversion_trend": conversion_trend,
        "risk_distribution": risk_distribution,
        "payment_method_breakdown": payment_method_breakdown,
        "intervention_performance": intervention_performance
    }
