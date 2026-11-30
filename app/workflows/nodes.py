from sqlalchemy.orm import Session

from app.workflows.state import DocumentAnalysisState

from app.services.risk_analysis_service import analyze_document
from app.services.policy_comparison_service import compare_policy_with_contract
from langgraph.types import interrupt

def make_risk_analysis_node(db: Session):
    def risk_analysis_node(state: DocumentAnalysisState):
        result = analyze_document(
            document_id=state["contract_document_id"],
            db=db
        )

        return {
            "risk_analysis": result
        }

    return risk_analysis_node


def make_policy_comparison_node(db: Session):
    def policy_comparison_node(state: DocumentAnalysisState):
        result = compare_policy_with_contract(
            contract_document_id=state["contract_document_id"],
            policy_document_id=state["policy_document_id"],
            db=db
        )

        return {
            "policy_comparison": result
        }

    return policy_comparison_node


def generate_report_node(state: DocumentAnalysisState):
    risk_analysis = state["risk_analysis"]
    policy_comparison = state["policy_comparison"]

    report = [
        "# Document Analysis Report",
        "",
        f"Contract Document ID: {state['contract_document_id']}",
        f"Policy Document ID: {state['policy_document_id']}",
        "",
        "## 1. Risk Analysis",
        "",
        f"Total Risks Identified: {risk_analysis['total_risks']}",
        ""
    ]

    for index, finding in enumerate(risk_analysis["findings"], start=1):
        report.extend([
            f"### Risk {index}: {finding['risk_category']}",
            f"- Risk Level: {finding['risk_level']}",
            f"- Description: {finding['description']}",
            f"- Recommendation: {finding['recommendation']}",
            f"- Source Chunk IDs: {finding['source_chunk_ids']}",
            ""
        ])

    report.extend([
        "## 2. Policy Comparison",
        "",
        f"Total Requirements Evaluated: {policy_comparison['total_requirements']}",
        ""
    ])

    for index, finding in enumerate(policy_comparison["findings"], start=1):
        report.extend([
            f"### Requirement {index}",
            f"- Policy Requirement: {finding['policy_requirement']}",
            f"- Contract Finding: {finding['contract_finding']}",
            f"- Compliance Status: {finding['compliance_status']}",
            f"- Explanation: {finding['explanation']}",
            f"- Contract Chunk IDs: {finding['contract_chunk_ids']}",
            f"- Policy Chunk IDs: {finding['policy_chunk_ids']}",
            ""
        ])

    return {
        "final_report": "\n".join(report)
    }

def route_after_risk_analysis(state: DocumentAnalysisState):
    if state.get("risk_analysis"):
        return "policy_comparison"

    return "end"

def route_after_policy_comparison(state: DocumentAnalysisState):
    policy_comparison = state.get("policy_comparison")

    if not policy_comparison:
        return "end"

    findings = policy_comparison.get("findings", [])

    for finding in findings:
        status = finding.get("compliance_status")

        # Handle both Enum objects and string values
        status = getattr(status, "value", status)

        if status == "NON_COMPLIANT":
            return "human_review"

    return "generate_report"


 
def human_review_node(state: DocumentAnalysisState):
    findings = state["policy_comparison"]["findings"]

    non_compliant_findings = [
        finding for finding in findings
        if getattr(
            finding.get("compliance_status"),
            "value",
            finding.get("compliance_status")
        ) == "NON_COMPLIANT"
    ]

    review_summary = [
        "HUMAN REVIEW REQUIRED",
        "",
        f"Non-compliant requirements: {len(non_compliant_findings)}",
        ""
    ]

    for index, finding in enumerate(non_compliant_findings, start=1):
        review_summary.extend([
            f"{index}. {finding['policy_requirement']}",
            f"Contract finding: {finding['contract_finding']}",
            f"Explanation: {finding['explanation']}",
            ""
        ])

    decision = interrupt({
        "message": "Human approval required",
        "review_summary": "\n".join(review_summary),
        "options": ["approve", "reject"]
    })

    return {
        "review_required": True,
        "review_summary": "\n".join(review_summary),
        "review_decision": decision.get("decision", "reject"),
        "review_feedback": decision.get("feedback", "")
    }

def route_after_human_review(state: DocumentAnalysisState):
    decision = state.get("review_decision")

    if decision == "approve":
        return "generate_report"

    if decision == "reject":
        return "rejected"

    return "rejected"


def rejected_review_node(state: DocumentAnalysisState):
    return {
        "review_required": True,
        "review_decision": "reject",
        "final_report": None,
        "review_feedback": state.get(
            "review_feedback",
            ""
        )
    }