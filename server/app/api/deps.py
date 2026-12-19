import uuid
from datetime import datetime, timezone
from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from jwt import InvalidTokenError
from app.db.session import get_db
from app.models.models import User, RevokedToken
from app.core.security import decode_token

bearer = HTTPBearer(auto_error=False)
def get_current_user(credentials: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)):
    if not credentials: raise HTTPException(401, "Authentication required")
    try:
        claims = decode_token(credentials.credentials)
        user_id = uuid.UUID(claims["sub"])
        jti = claims["jti"]
    except (InvalidTokenError, ValueError, KeyError, TypeError):
        raise HTTPException(401, "Invalid or expired token")
    if db.query(RevokedToken).filter(RevokedToken.jti == jti).first():
        raise HTTPException(401, "Token has been revoked")
    user = db.get(User, user_id)
    if not user or not user.is_active: raise HTTPException(401, "User not found or inactive")
    return user

def require_roles(*roles):
    def checker(user: User = Depends(get_current_user)):
        if user.role not in roles: raise HTTPException(403, "You do not have permission for this action")
        return user
    return checker
