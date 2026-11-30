import json

from sqlalchemy.orm import Session

from app.services.search_service import search_document
from app.services.risk_analysis_service import analyze_document
from app.services.policy_comparison_service import (
    compare_policy_with_contract
)


def execute_tool_call(tool_call, db: Session):
    tool_name = tool_call.function.name

    arguments = json.loads(
        tool_call.function.arguments
    )

    if tool_name == "search_document":
        results = search_document(
            document_id=arguments["document_id"],
            query=arguments["query"],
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
        return analyze_document(
            document_id=arguments["document_id"],
            db=db
        )

    elif tool_name == "compare_policy_with_contract":
        return compare_policy_with_contract(
            contract_document_id=arguments["contract_document_id"],
            policy_document_id=arguments["policy_document_id"],
            db=db
        )

    else:
        raise ValueError(f"Unknown tool: {tool_name}")