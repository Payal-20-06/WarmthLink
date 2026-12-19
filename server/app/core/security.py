from datetime import datetime, timedelta, timezone
import uuid
import jwt
from pwdlib import PasswordHash
from app.core.config import settings

password_hash = PasswordHash.recommended()
def hash_password(password: str) -> str: return password_hash.hash(password)
def verify_password(password: str, hashed: str) -> bool: return password_hash.verify(password, hashed)
def create_access_token(user_id: str):
    now = datetime.now(timezone.utc)
    exp = now + timedelta(minutes=settings.access_token_expire_minutes)
    jti = uuid.uuid4().hex
    token = jwt.encode({"sub": user_id, "jti": jti, "iat": now, "exp": exp}, settings.jwt_secret, algorithm=settings.jwt_algorithm)
    return token
def decode_token(token: str): return jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
