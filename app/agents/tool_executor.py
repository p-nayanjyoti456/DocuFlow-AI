import json

from sqlalchemy.orm import Session

from app.services.search_service import search_document
from app.services.risk_analysis_service import analyze_document
from app.services.policy_comparison_service import (
    compare_policy_with_contract
)
from pydantic import BaseModel, Field

class SearchDocumentArgs(BaseModel):
    document_id: int = Field(gt=0)
    query: str = Field(min_length=3, max_length=1000)


class AnalyzeDocumentArgs(BaseModel):
    document_id: int = Field(gt=0)


class ComparePolicyArgs(BaseModel):
    contract_document_id: int = Field(gt=0)
    policy_document_id: int = Field(gt=0)

def execute_tool_call(tool_call, db: Session):
    tool_name = tool_call.function.name

    arguments = json.loads(
        tool_call.function.arguments
    )

    if tool_name == "search_document":
        validated_args = SearchDocumentArgs.model_validate(
            arguments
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

    elif tool_name == "analyze_document":
        validated_args = AnalyzeDocumentArgs.model_validate(
            arguments
        )

        return analyze_document(
            document_id=validated_args.document_id,
            db=db
        )

    elif tool_name == "compare_policy_with_contract":
        validated_args = ComparePolicyArgs.model_validate(
            arguments
        )

        return compare_policy_with_contract(
            contract_document_id=validated_args.contract_document_id,
            policy_document_id=validated_args.policy_document_id,
            db=db
        )

    else:
        raise ValueError(f"Unknown tool: {tool_name}")