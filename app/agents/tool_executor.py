
import json

from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.models.document import Document

from app.services.search_service import search_document
from app.services.risk_analysis_service import analyze_document
from app.services.policy_comparison_service import (
    compare_policy_with_contract
)


# ---------------------------
# Tool Argument Schemas
# ---------------------------

class SearchDocumentArgs(BaseModel):
    document_id: int = Field(gt=0)
    query: str = Field(min_length=3, max_length=1000)


class AnalyzeDocumentArgs(BaseModel):
    document_id: int = Field(gt=0)


class ComparePolicyArgs(BaseModel):
    contract_document_id: int = Field(gt=0)
    policy_document_id: int = Field(gt=0)


# ---------------------------
# Document Ownership Validation
# ---------------------------

def verify_document_ownership(
    document_id: int,
    user_id: int,
    db: Session
):
    document = db.query(Document).filter(
        Document.id == document_id,
        Document.owner_id == user_id
    ).first()

    if document is None:
        raise ValueError("Document not found or access denied")


# ---------------------------
# Tool Execution
# ---------------------------

def execute_tool_call(
    tool_call,
    db: Session,
    user_id: int
):
    tool_name = tool_call.function.name

    arguments = json.loads(
        tool_call.function.arguments
    )

    # Search Document
    if tool_name == "search_document":

        validated_args = SearchDocumentArgs.model_validate(
            arguments
        )

        verify_document_ownership(
            document_id=validated_args.document_id,
            user_id=user_id,
            db=db
        )

        results = search_document(
            document_id=validated_args.document_id,
            query=validated_args.query,
            db=db
        )

        return [
            {
                "chunk_id": chunk.id,
                "chunk_index": chunk.chunk_index,
                "content": chunk.content,
                "distance": float(distance)
            }
            for chunk, distance in results
        ]

    # Analyze Document
    elif tool_name == "analyze_document":

        validated_args = AnalyzeDocumentArgs.model_validate(
            arguments
        )

        verify_document_ownership(
            document_id=validated_args.document_id,
            user_id=user_id,
            db=db
        )

        return analyze_document(
            document_id=validated_args.document_id,
            db=db
        )

    # Compare Policy With Contract
    elif tool_name == "compare_policy_with_contract":

        validated_args = ComparePolicyArgs.model_validate(
            arguments
        )

        verify_document_ownership(
            document_id=validated_args.contract_document_id,
            user_id=user_id,
            db=db
        )

        verify_document_ownership(
            document_id=validated_args.policy_document_id,
            user_id=user_id,
            db=db
        )

        return compare_policy_with_contract(
            contract_document_id=validated_args.contract_document_id,
            policy_document_id=validated_args.policy_document_id,
            db=db
        )

    else:
        raise ValueError(f"Unknown tool: {tool_name}")
