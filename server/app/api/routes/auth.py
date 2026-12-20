from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.models.models import User, NGO, RevokedToken, Notification
from app.schemas.schemas import RegisterIn, LoginIn
from app.core.security import hash_password, verify_password, create_access_token
from app.api.deps import get_current_user, bearer

router = APIRouter(prefix='/auth', tags=['Authentication'])
def user_payload(user: User):
    return {'id': str(user.id), 'name': user.name, 'email': user.email, 'role': user.role,
            'organization': user.organization, 'location': user.location, 'phone': user.phone,
            'verified': bool(user.is_verified)}

@router.post('/register', status_code=201)
def register(data: RegisterIn, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(409, 'Email already registered')
    user = User(name=data.name.strip(), email=email, password_hash=hash_password(data.password),
                role=data.role, phone=data.phone, organization=data.organization, location=data.location,
                is_verified=(data.role in ['donor', 'community']))
    db.add(user)
    db.flush()
    if data.role == 'ngo':
        db.add(NGO(user_id=user.id, organization_name=(data.organization or data.name).strip(),
                   address=data.location or 'Not provided', city=data.location or 'Not specified',
                   verification_status='Pending Review'))
    if data.role in ['ngo', 'volunteer']:
        admins = db.query(User).filter(User.role == 'admin', User.is_active == True).all()
        label = 'NGO' if data.role == 'ngo' else 'Volunteer'
        for admin in admins:
            db.add(Notification(user_id=admin.id, title=f'New {label} verification request',
                                message=f'{user.name} ({user.email}) registered and is awaiting verification.'))
    db.commit(); db.refresh(user)
    return {'success': True, 'data': user_payload(user)}

@router.post('/login')
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == data.email.lower()).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(401, 'Invalid email or password')
    if not user.is_active:
        raise HTTPException(403, 'Account is inactive')
    token = create_access_token(str(user.id))
    return {'success': True, 'data': {'access_token': token, 'token_type': 'bearer', 'user': user_payload(user)}}

@router.get('/me')
def me(user: User = Depends(get_current_user)):
    return {'success': True, 'data': user_payload(user)}

@router.post('/logout')
def logout(credentials: HTTPAuthorizationCredentials = Depends(bearer), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    import jwt
    from app.core.security import decode_token
    claims = decode_token(credentials.credentials)
    jti = claims['jti']
    if not db.query(RevokedToken).filter(RevokedToken.jti == jti).first():
        expires = datetime.fromtimestamp(claims['exp'], tz=timezone.utc)
        db.add(RevokedToken(jti=jti, expires_at=expires))
        db.commit()
    return {'success': True, 'message': 'Token revoked successfully'}
