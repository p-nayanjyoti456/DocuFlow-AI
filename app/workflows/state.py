
from typing import TypedDict, Any, NotRequired


class DocumentAnalysisState(TypedDict):
    contract_document_id: int
    policy_document_id: int

    risk_analysis: NotRequired[dict[str, Any]]
    policy_comparison: NotRequired[dict[str, Any]]

    final_report: NotRequired[str]

    review_required: NotRequired[bool]
    review_summary: NotRequired[str]

    review_decision: NotRequired[str]
    review_feedback: NotRequired[str]
