from sqlalchemy.orm import Session

from app.models.document_chunk import DocumentChunk
from app.services.embedding_service import generate_embedding


def search_document(
    document_id: int,
    query: str,
    db: Session,
    limit: int = 5
):
    query_embedding = generate_embedding(query)

    results = (
    db.query(
        DocumentChunk,
        DocumentChunk.embedding.cosine_distance(
            query_embedding
        ).label("distance")
    )
    .filter(
        DocumentChunk.document_id == document_id,
        DocumentChunk.embedding.isnot(None),
        DocumentChunk.embedding.cosine_distance(
            query_embedding
        ) < 0.3
    )
    .order_by("distance")
    .limit(limit)
    .all()
    )

    return results