from getpass import getpass
from sqlalchemy.orm import Session

from app.db.session import engine
from app.models.models import User
from app.core.security import hash_password


def create_admin():
    print("\n=== WarmthLink Admin Setup ===")

    name = input("Enter admin name: ").strip()
    email = input("Enter admin email: ").strip().lower()
    password = getpass("Enter admin password: ")
    confirm_password = getpass("Confirm password: ")

    if not name or not email or not password:
        print("All fields are required.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    with Session(engine) as db:
        try:
            user = db.query(User).filter(
                User.email == email
            ).first()

            if user:
                user.name = name
                user.password_hash = hash_password(password)
                user.role = "admin"
                user.is_active = True
                user.is_verified = True

                print("Existing account promoted to admin.")

            else:
                user = User(
                    name=name,
                    email=email,
                    password_hash=hash_password(password),
                    role="admin",
                    is_active=True,
                    is_verified=True
                )

                db.add(user)
                print("New admin account created.")

            db.commit()

            print("\nAdmin account successfully configured!")
            print("Email:", email)
            print("Role: admin")

        except Exception as e:
            db.rollback()
            print("Error creating admin:", e)


if __name__ == "__main__":
    create_admin()
