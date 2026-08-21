from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from seed_data import seed_database
from routers import auth, dashboard, sessions, simulator, payments

# Initialize FastAPI App
app = FastAPI(
    title="OptiCheckout AI - Agentic Checkout Optimization Engine",
    description="Full-stack AI Multi-Agent system to predict checkout abandonment, recommend targeted interventions, simulate payments, and maximize conversion.",
    version="1.0.0"
)

# Enable CORS for local React development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(sessions.router)
app.include_router(simulator.router)
app.include_router(payments.router)

@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    # Automatically seed database on first run if empty
    from database import SessionLocal
    from models import CheckoutSession
    db = SessionLocal()
    count = db.query(CheckoutSession).count()
    db.close()
    if count == 0:
        seed_database()

@app.get("/api/health")
def health_check():
    return {"status": "ok", "app": "OptiCheckout AI", "version": "1.0.0"}

@app.post("/api/seed")
def seed_data():
    seed_database()
    return {"message": "Database successfully seeded with 45 realistic checkout sessions!"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
