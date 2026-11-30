
from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.document import Document
from app.models.risk_analysis_run import RiskAnalysisRun
from app.models.policy_comparison_run import PolicyComparisonRun
from app.models.workflow_review import WorkflowReview


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("/summary")
def get_dashboard_summary(db: Session = Depends(get_db)):

    # 1. Document statistics
    total_documents = db.query(Document).count()

    # 2. Risk analysis statistics
    risk_runs = db.query(RiskAnalysisRun).all()

    total_risk_analyses = len(risk_runs)
    total_risks = sum(run.total_risks for run in risk_runs)

    risk_breakdown = Counter()

    for run in risk_runs:
        for finding in run.findings:
            level = finding.get("risk_level", "UNKNOWN")
            risk_breakdown[level] += 1

    # 3. Policy comparison statistics
    comparison_runs = db.query(PolicyComparisonRun).all()

    total_policy_comparisons = len(comparison_runs)
    compliance_breakdown = Counter()

    for run in comparison_runs:
        for finding in run.findings:
            status = finding.get("compliance_status", "UNKNOWN")
            compliance_breakdown[status] += 1

    # 4. Workflow statistics
    workflows = db.query(WorkflowReview).all()

    workflow_breakdown = Counter(
        workflow.status for workflow in workflows
    )

    # 5. Recent AI activity
    recent_activity = []

    for run in risk_runs:
        recent_activity.append({
            "type": "RISK_ANALYSIS",
            "id": run.id,
            "description": f"Risk analysis for document #{run.document_id}",
            "created_at": run.created_at.isoformat()
        })

    for run in comparison_runs:
        recent_activity.append({
            "type": "POLICY_COMPARISON",
            "id": run.id,
            "description": (
                f"Policy comparison: contract #{run.contract_document_id} "
                f"against policy #{run.policy_document_id}"
            ),
            "created_at": run.created_at.isoformat()
        })

    for workflow in workflows:
        recent_activity.append({
            "type": "WORKFLOW",
            "id": workflow.id,
            "description": (
                f"Review workflow for contract "
                f"#{workflow.contract_document_id}"
            ),
            "status": workflow.status,
            "created_at": workflow.created_at.isoformat()
        })

    recent_activity.sort(
        key=lambda activity: activity["created_at"],
        reverse=True
    )

    return {
        "total_documents": total_documents,

        "risk_analysis": {
            "total_analyses": total_risk_analyses,
            "total_risks": total_risks,
            "breakdown": {
                "HIGH": risk_breakdown["HIGH"],
                "MEDIUM": risk_breakdown["MEDIUM"],
                "LOW": risk_breakdown["LOW"]
            }
        },

        "policy_comparison": {
            "total_comparisons": total_policy_comparisons,
            "breakdown": {
                "COMPLIANT": compliance_breakdown["COMPLIANT"],
                "NON_COMPLIANT": compliance_breakdown["NON_COMPLIANT"],
                "NEEDS_REVIEW": compliance_breakdown["NEEDS_REVIEW"]
            }
        },

        "workflow": {
            "total_workflows": len(workflows),
            "breakdown": {
                "WAITING_FOR_REVIEW": workflow_breakdown["WAITING_FOR_REVIEW"],
                "APPROVED": workflow_breakdown["APPROVED"],
                "REJECTED": workflow_breakdown["REJECTED"]
            }
        },

        "recent_activity": recent_activity[:10]
    }
