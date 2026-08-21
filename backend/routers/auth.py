from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/auth", tags=["Auth"])

class LoginRequest(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    username: str
    role: str
    token: str

@router.post("/login", response_model=UserResponse)
def login(credentials: LoginRequest):
    # Standard demo login check
    if credentials.username in ["admin", "demo", "business"] and credentials.password in ["admin123", "demo123", "password"]:
        return {
            "username": credentials.username,
            "role": "Store Administrator",
            "token": "bearer_opticheckout_demo_token_998822"
        }
    elif credentials.username and credentials.password:
        return {
            "username": credentials.username,
            "role": "Merchant User",
            "token": "bearer_opticheckout_user_token_112233"
        }
    raise HTTPException(status_code=401, detail="Invalid username or password")
