import hashlib
import os
import secrets
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.user import User

router = APIRouter(prefix="/api/auth", tags=["auth"])

def hash_password(password: str, salt: str = None) -> str:
    if not salt:
        salt = secrets.token_hex(16)
    hashed = hashlib.sha256((salt + password).encode("utf-8")).hexdigest()
    return f"{salt}${hashed}"

def verify_password(plain_password: str, stored_hash: str) -> bool:
    try:
        salt, hashed = stored_hash.split("$", 1)
        return hashlib.sha256((salt + plain_password).encode("utf-8")).hexdigest() == hashed
    except Exception:
        return False

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "DevOps Engineer"

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/register")
def register_user(req: RegisterRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    if not clean_email or not req.password:
        raise HTTPException(status_code=400, detail="Email and password are required")

    existing = db.query(User).filter(User.email == clean_email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Account with this email already exists")

    new_user = User(
        name=req.name.strip() or "3D Engineer",
        email=clean_email,
        password_hash=hash_password(req.password),
        role=req.role or "DevOps Engineer"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = secrets.token_hex(24)
    return {
        "success": True,
        "token": token,
        "user": new_user.to_dict(),
        "message": "Account registered successfully"
    }

@router.post("/login")
def login_user(req: LoginRequest, db: Session = Depends(get_db)):
    clean_email = req.email.strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    token = secrets.token_hex(24)
    return {
        "success": True,
        "token": token,
        "user": user.to_dict(),
        "message": "Logged in successfully"
    }
