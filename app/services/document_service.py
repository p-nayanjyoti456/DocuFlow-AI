from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk

from app.services.pdf_service import extract_text_from_pdf
from app.services.chunking_service import chunk_text
from app.services.embedding_service import generate_embedding

def process_document(document_id: int, db: Session):

    document = db.query(Document).filter(
        Document.id == document_id
    ).first()

    if document is None:
        raise ValueError("Document not found")
    
    print("Starting document processing", flush=True)

    extracted_text = extract_text_from_pdf(document.file_path)

    print("PDF extraction completed", flush=True)

    document.extracted_text = extracted_text

    # Remove previously generated chunks
    db.query(DocumentChunk).filter(
        DocumentChunk.document_id == document.id
    ).delete()

    # Generate and store new chunks
    chunks = chunk_text(extracted_text)
    print(f"Generated {len(chunks)} chunks", flush=True)
    

    for index, chunk in enumerate(chunks):

        print(f"Generating embedding {index + 1}/{len(chunks)}", flush=True)
        embedding = generate_embedding(chunk)
        print(f"Embedding {index + 1} generated", flush=True)
        
        document_chunk = DocumentChunk(
            document_id=document.id,
            chunk_index=index,
            content=chunk,
            embedding=embedding
        )

        db.add(document_chunk)

    document.status = "processed"

    db.commit()
    db.refresh(document)

    return document