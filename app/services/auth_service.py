
from pwdlib import PasswordHash
from sqlalchemy.orm import Session

from app.models.user import User
from app.core.security import create_access_token

password_hash = PasswordHash.recommended()


def hash_password(password: str) -> str:
    """Hash a plaintext password."""
    return password_hash.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    """Verify a plaintext password against its hash."""
    return password_hash.verify(
        plain_password,
        hashed_password
    )


def register_user(email: str, password: str, db: Session) -> User:
    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise ValueError("Email is already registered")

    user = User(
        email=email,
        hashed_password=hash_password(password)
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise

    return user

def login_user(email: str, password: str, db: Session) -> str:
    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        raise ValueError("Invalid email or password")

    if not verify_password(password, user.hashed_password):
        raise ValueError("Invalid email or password")

    if not user.is_active:
        raise ValueError("User account is inactive")

    access_token = create_access_token(user.id)

    return access_token
