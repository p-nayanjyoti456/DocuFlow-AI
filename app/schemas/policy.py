from enum import Enum
from pydantic import BaseModel, Field


class ComplianceStatus(str, Enum):
    COMPLIANT = "COMPLIANT"
    NON_COMPLIANT = "NON_COMPLIANT"
    NEEDS_REVIEW = "NEEDS_REVIEW"


class PolicyComparisonFinding(BaseModel):

    policy_requirement: str = Field(
        ...,
        min_length=10
    )

    contract_finding: str = Field(
        ...,
        min_length=10
    )

    compliance_status: ComplianceStatus

    explanation: str = Field(
        ...,
        min_length=10
    )

    contract_chunk_ids: list[int] = Field(
        default_factory=list
    )

    policy_chunk_ids: list[int] = Field(
        default_factory=list
    )

class PolicyComparisonResult(BaseModel):

    contract_document_id: int

    policy_document_id: int

    total_requirements: int = Field(
        ...,
        ge=0
    )

    findings: list[PolicyComparisonFinding] = Field(
        default_factory=list
    )