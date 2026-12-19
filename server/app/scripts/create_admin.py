from getpass import getpass
from sqlalchemy.orm import Session
from app.db.session import SessionLocal
from app.models.models import User
from app.core.security import hash_password

def main():
    name = input('Admin name: ').strip()
    email = input('Admin email: ').strip().lower()
    password = getpass('Admin password (minimum 8 characters): ')
    if len(password) < 8:
        raise SystemExit('Password must contain at least 8 characters.')
    db: Session = SessionLocal()
    try:
        if db.query(User).filter(User.email == email).first():
            raise SystemExit('An account with this email already exists.')
        user = User(name=name, email=email, password_hash=hash_password(password), role='admin', is_active=True, is_verified=True)
        db.add(user); db.commit()
        print(f'Admin account created: {email}')
    finally:
        db.close()

if __name__ == '__main__':
    main()
