from enum import Enum
from pydantic import BaseModel, Field


class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"


class RiskAnalysis(BaseModel):
    risk_level: RiskLevel

    risk_category: str = Field(
        ...,
        min_length=2,
        description="Category of the identified risk"
    )

    description: str = Field(
        ...,
        min_length=10,
        description="Explanation of the risky clause"
    )

    recommendation: str = Field(
        ...,
        min_length=10,
        description="Recommended action to address the risk"
    )

    source_chunk_ids: list[int] = Field(
        ...,
        min_length=1,
        description="IDs of document chunks supporting this finding"
    )

class RiskAnalysisResult(BaseModel):
    document_id: int

    total_risks: int = Field(
        ...,
        ge=0
    )

    findings: list[RiskAnalysis] = Field(
        default_factory=list
    )