from pydantic import BaseModel, Field
from typing import Literal

class DocumentWorkflowRequest(BaseModel):
    contract_document_id: int = Field(..., gt=0)
    policy_document_id: int = Field(..., gt=0)


class ReviewDecisionRequest(BaseModel):
    decision: Literal["approve", "reject"]
    feedback: str = Field(default="", max_length=2000)
