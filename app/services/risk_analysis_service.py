from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk
import json

from app.services.llm_service import generate_structured_answer
from app.prompts.risk_analysis_prompt import RISK_ANALYSIS_PROMPT
from app.schemas.analysis import RiskAnalysisResult
from app.models.risk_analysis_run import RiskAnalysisRun

def analyze_document(document_id: int, db: Session):
    """
    Analyze a document and identify risky clauses.
    """

    # 1. Find document
    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    if document is None:
        raise ValueError("Document not found")

    # 2. Validate extracted text
    if not document.extracted_text:
        raise ValueError("Document has no extracted text")

    # 3. Retrieve chunks
    chunks = (
        db.query(DocumentChunk)
        .filter(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index)
        .all()
    )

    if not chunks:
        raise ValueError("No processed chunks found for this document")

    # 4. Build context
    context_parts = []

    for chunk in chunks:
        context_parts.append(
            f"""
                Chunk ID: {chunk.id}
                Content:
                {chunk.content}
            """
          )

    context = "\n\n".join(context_parts)
    prompt = RISK_ANALYSIS_PROMPT.format(context=context)

    llm_response = generate_structured_answer(prompt)

    parsed_response = json.loads(llm_response)

    # Add document ID from our backend
    parsed_response["document_id"] = document_id

    # Calculate total risks using the actual findings
    parsed_response["total_risks"] = len(
        parsed_response.get("findings", [])
    )

        # Validate the complete response
    validated_response = RiskAnalysisResult.model_validate(
        parsed_response
    )

    # Convert the validated result into JSON-compatible data
    result = validated_response.model_dump(mode="json")

    # Persist the analysis result
    analysis_run = RiskAnalysisRun(
        document_id=document_id,
        total_risks=validated_response.total_risks,
        findings=result["findings"]
    )

    try:
        db.add(analysis_run)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return result

    return validated_response.model_dump()