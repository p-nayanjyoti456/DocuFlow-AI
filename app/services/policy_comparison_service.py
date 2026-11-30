from sqlalchemy.orm import Session

from app.models.document import Document
from app.models.document_chunk import DocumentChunk
import json

from app.services.llm_service import generate_structured_answer
from app.prompts.policy_comparison_prompt import POLICY_COMPARISON_PROMPT
from app.schemas.policy import PolicyComparisonResult
from app.models.policy_comparison_run import PolicyComparisonRun

def get_document_context(document_id: int, db: Session) -> str:
    document = (
        db.query(Document)
        .filter(Document.id == document_id)
        .first()
    )

    if document is None:
        raise ValueError(f"Document {document_id} not found")

    if not document.extracted_text:
        raise ValueError(
            f"Document {document_id} has no extracted text"
        )

    chunks = (
        db.query(DocumentChunk)
        .filter(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index)
        .all()
    )

    if not chunks:
        raise ValueError(
            f"No processed chunks found for document {document_id}"
        )

    context_parts = []

    for chunk in chunks:
        context_parts.append(
            f"""
                Chunk ID: {chunk.id}
                Content:
                {chunk.content}
                """
            )

    return "\n\n".join(context_parts)

def compare_policy_with_contract(
    contract_document_id: int,
    policy_document_id: int,
    db: Session
):
    contract_context = get_document_context(
        contract_document_id,
        db
    )

    policy_context = get_document_context(
        policy_document_id,
        db
    )

    prompt = POLICY_COMPARISON_PROMPT.format(
        policy_context=policy_context,
        contract_context=contract_context
    )

    llm_response = generate_structured_answer(prompt)

    parsed_response = json.loads(llm_response)

    parsed_response["contract_document_id"] = contract_document_id
    parsed_response["policy_document_id"] = policy_document_id
    parsed_response["total_requirements"] = len(
        parsed_response.get("findings", [])
    )

    validated_response = PolicyComparisonResult.model_validate(
        parsed_response
    )

    # Convert response into JSON-compatible data
    result = validated_response.model_dump(mode="json")

    # Persist comparison result
    comparison_run = PolicyComparisonRun(
        contract_document_id=contract_document_id,
        policy_document_id=policy_document_id,
        total_requirements=validated_response.total_requirements,
        findings=result["findings"]
    )

    try:
        db.add(comparison_run)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return result
   


