
import uuid

from sqlalchemy.orm import Session
from app.workflows.graph import build_document_analysis_graph
from langgraph.types import Command

def run_document_analysis_workflow(
    contract_document_id: int,
    policy_document_id: int,
    db: Session
):
    graph = build_document_analysis_graph(db)

    thread_id = str(uuid.uuid4())

    config = {
        "configurable": {
            "thread_id": thread_id
        }
    }

    initial_state = {
        "contract_document_id": contract_document_id,
        "policy_document_id": policy_document_id
    }

    result = graph.invoke(initial_state, config=config)

    if result.get("__interrupt__"):
        interrupt_data = result["__interrupt__"][0].value

        return {
            "thread_id": thread_id,
            "status": "WAITING_FOR_REVIEW",
            "review_required": True,
            "review_summary": interrupt_data["review_summary"],
            "review_options": interrupt_data["options"]
        }

    return {
        "thread_id": thread_id,
        "status": "COMPLETED",
        "contract_document_id": contract_document_id,
        "policy_document_id": policy_document_id,
        "risk_analysis": result.get("risk_analysis"),
        "policy_comparison": result.get("policy_comparison"),
        "review_required": result.get("review_required", False),
        "review_summary": result.get("review_summary", ""),
        "review_decision": result.get("review_decision"),
        "final_report": result.get("final_report")
    }


def resume_document_analysis_workflow(
    thread_id: str,
    decision: str,
    feedback: str,
    db: Session
):
    graph = build_document_analysis_graph(db)

    config = {
        "configurable": {
            "thread_id": thread_id
        }
    }

    result = graph.invoke(
        Command(
            resume={
                "decision": decision,
                "feedback": feedback
            }
        ),
        config=config
    )

    return {
        "thread_id": thread_id,
        "status": (
            "APPROVED"
            if result.get("review_decision") == "approve"
            else "REJECTED"
        ),
        "contract_document_id": result["contract_document_id"],
        "policy_document_id": result["policy_document_id"],
        "review_required": result.get("review_required", False),
        "review_summary": result.get("review_summary", ""),
        "review_decision": result.get("review_decision"),
        "review_feedback": result.get("review_feedback", ""),
        "final_report": result.get("final_report")
    }