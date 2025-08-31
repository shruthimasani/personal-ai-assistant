# backend/app/routers/auth.py

from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from pymongo.collection import Collection
from bson import ObjectId
from datetime import datetime
import re

from app import models, security
from app.database import get_user_collection

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

def validate_email(email: str) -> bool:
    """Validate email format"""
    pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'
    return bool(re.match(pattern, email))

@router.post("/register", response_model=models.UserPublic, status_code=status.HTTP_201_CREATED)
async def register_user(
    user_in: models.UserCreate,
    users: Collection = Depends(get_user_collection)
):
    """
    Handles user registration with enhanced validation and security.
    """
    # Validate email format
    if not validate_email(user_in.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email format",
        )

    # Check if email already exists
    existing_user = users.find_one({"email": user_in.email.lower()})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )
    
    # Validate password strength
    is_valid, message = security.validate_password(user_in.password)
    if not is_valid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message,
        )
    
    # Hash password and create user
    hashed_password = security.get_password_hash(user_in.password)
    
    new_user_data = {
        "email": user_in.email.lower(),
        "hashed_password": hashed_password,
        "created_at": datetime.utcnow(),
        "is_active": True
    }
    
    try:
        result = users.insert_one(new_user_data)
        
        return {
            "id": str(result.inserted_id),
            "email": user_in.email.lower()
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error creating user account"
        )


@router.post("/login", response_model=models.Token)
async def login_for_access_token(
    response: Response,
    form_data: OAuth2PasswordRequestForm = Depends(),
    users: Collection = Depends(get_user_collection)
):
    """
    Handles user login with enhanced security and response handling.
    """
    try:
        user = users.find_one({"email": form_data.username.lower()})
        if not user or not security.verify_password(form_data.password, user["hashed_password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is disabled",
            )
        
        token_data = {"sub": user["email"], "user_id": str(user["_id"])}
        access_token = security.create_access_token(data=token_data)
        refresh_token = security.create_refresh_token(data=token_data)

        # Update last login timestamp
        users.update_one(
            {"_id": user["_id"]},
            {"$set": {"last_login": datetime.utcnow()}}
        )

        response.set_cookie(
            key="refresh_token",
            value=refresh_token,
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=60 * 60 * 24 * 7  # 7 days
        )

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error during login process"
        )

@router.post("/refresh", response_model=models.Token)
async def refresh_token(
    token_data: models.TokenRefresh,
    response: Response,
    users: Collection = Depends(get_user_collection)
):
    """
    Refresh access token using a valid refresh token.
    """
    try:
        payload = security.verify_token(token_data.refresh_token, HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        ))
        
        user = users.find_one({"email": payload.username})
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found",
            )

        if not user.get("is_active", True):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is disabled",
            )

        new_token_data = {"sub": user["email"], "user_id": str(user["_id"])}
        new_access_token = security.create_access_token(data=new_token_data)
        new_refresh_token = security.create_refresh_token(data=new_token_data)

        response.set_cookie(
            key="refresh_token",
            value=new_refresh_token,
            httponly=True,
            secure=True,
            samesite="lax",
            max_age=60 * 60 * 24 * 7  # 7 days
        )

        return {
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error refreshing token"
        )
