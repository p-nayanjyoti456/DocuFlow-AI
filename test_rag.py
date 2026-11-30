from app.core.database import SessionLocal
from app.services.rag_service import ask_document

db = SessionLocal()

try:
    result = ask_document(
        document_id=5,
        question="What are the different types of proxies?",
        db=db
    )

    print("\nANSWER:")
    print(result["answer"])

    print("\nSOURCES:")
    for source in result["sources"]:
        print(
            f"Chunk ID: {source['chunk_id']}, "
            f"Distance: {source['distance']}"
        )

finally:
    db.close()