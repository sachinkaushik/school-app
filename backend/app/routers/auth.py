import os
import hashlib
import hmac
import json
import time
import base64
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel

router = APIRouter()
security = HTTPBearer()

ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "school@2024")
SECRET_KEY = os.getenv("SECRET_KEY", "change-this-secret-key-in-production")


def _make_token(username: str) -> str:
    payload = json.dumps({"sub": username, "exp": int(time.time()) + 86400})
    encoded = base64.urlsafe_b64encode(payload.encode()).decode()
    sig = hmac.new(SECRET_KEY.encode(), encoded.encode(), hashlib.sha256).hexdigest()
    return f"{encoded}.{sig}"


def verify_admin(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    parts = token.split(".")
    if len(parts) != 2:
        raise HTTPException(status_code=401, detail="Invalid token")
    encoded, sig = parts
    expected_sig = hmac.new(SECRET_KEY.encode(), encoded.encode(), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected_sig):
        raise HTTPException(status_code=401, detail="Invalid token")
    try:
        payload = json.loads(base64.urlsafe_b64decode(encoded))
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")
    if payload.get("exp", 0) < time.time():
        raise HTTPException(status_code=401, detail="Token expired")
    return payload["sub"]


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
def login(req: LoginRequest):
    if req.username == ADMIN_USERNAME and req.password == ADMIN_PASSWORD:
        return {"token": _make_token(req.username), "username": req.username}
    raise HTTPException(status_code=401, detail="Invalid username or password")


@router.get("/verify")
def verify_token(user: str = Depends(verify_admin)):
    return {"username": user}
