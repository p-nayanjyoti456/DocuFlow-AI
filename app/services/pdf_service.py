from pypdf import PdfReader
from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.services.chunking_service import chunk_text

def extract_text_from_pdf(file_path: str) -> str:
    reader = PdfReader(file_path)

    extracted_text = []

    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text()

        if text:
            extracted_text.append(text)

    return "\n".join(extracted_text)
