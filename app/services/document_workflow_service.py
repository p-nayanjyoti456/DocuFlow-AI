
import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session
from langgraph.types import Command

from app.models.workflow_review import WorkflowReview
from app.workflows.graph import build_document_analysis_graph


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

        response = {
            "thread_id": thread_id,
            "status": "WAITING_FOR_REVIEW",
            "review_required": True,
            "review_summary": interrupt_data["review_summary"],
            "review_options": interrupt_data["options"]
        }
    else:
        response = {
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

    review = WorkflowReview(
        thread_id=thread_id,
        contract_document_id=contract_document_id,
        policy_document_id=policy_document_id,
        status=response["status"],
        review_summary=response.get("review_summary"),
        decision=response.get("review_decision"),
        final_report=response.get("final_report")
    )

    try:
        db.add(review)
        db.commit()
    except Exception:
        db.rollback()
        raise

    return response


def resume_document_analysis_workflow(
    thread_id: str,
    decision: str,
    feedback: str,
    db: Session
):
    review = (
        db.query(WorkflowReview)
        .filter(WorkflowReview.thread_id == thread_id)
        .first()
    )

    if review is None:
        raise ValueError("Workflow review record not found")

    if review.status != "WAITING_FOR_REVIEW":
        raise ValueError("Workflow is not waiting for review")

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

    status = (
        "APPROVED"
        if result.get("review_decision") == "approve"
        else "REJECTED"
    )

    review.status = status
    review.decision = decision
    review.feedback = feedback
    review.final_report = result.get("final_report")
    review.reviewed_at = datetime.now(timezone.utc)

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {
        "thread_id": thread_id,
        "status": status,
        "contract_document_id": result["contract_document_id"],
        "policy_document_id": result["policy_document_id"],
        "review_required": result.get("review_required", False),
        "review_summary": result.get("review_summary", ""),
        "review_decision": result.get("review_decision"),
        "review_feedback": result.get("review_feedback", ""),
        "final_report": result.get("final_report")
    }
