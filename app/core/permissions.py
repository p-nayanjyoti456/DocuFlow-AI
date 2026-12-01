from fastapi import Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.models.user import User
from app.models.document import Document


def require_admin(
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )

    return current_user


def get_accessible_documents(
    current_user: User,
    db: Session
):
    query = db.query(Document)

    if current_user.role != "admin":
        query = query.filter(
            Document.owner_id == current_user.id
        )

    return query


def get_accessible_document(
    document_id: int,
    current_user: User,
    db: Session
):
    query = db.query(Document).filter(
        Document.id == document_id
    )

    if current_user.role != "admin":
        query = query.filter(
            Document.owner_id == current_user.id
        )

    document = query.first()

    if document is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found"
        )

    return document