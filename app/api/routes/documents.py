
import uuid
import logging

from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from app.models.workflow_review import WorkflowReview
from app.core.database import get_db
from app.models.document import Document
from app.schemas.document import DocumentCreate, DocumentResponse
from app.services.document_service import process_document
from fastapi import Query
from app.services.search_service import search_document
from app.services.rag_service import ask_document
from app.schemas.document import DocumentQuestionRequest
import logging
from app.services.risk_analysis_service import analyze_document
from app.services.policy_comparison_service import compare_policy_with_contract
from app.agents.document_agent import run_document_agent
from app.schemas.document import AgentRequest
from app.schemas.workflow import DocumentWorkflowRequest
from app.services.document_workflow_service import run_document_analysis_workflow
from app.schemas.workflow import ReviewDecisionRequest
from app.api.dependencies import get_current_user
from app.models.user import User
from app.services.document_workflow_service import (
    resume_document_analysis_workflow
)
from app.core.permissions import get_accessible_document
from app.core.permissions import (
    get_accessible_document,
    get_accessible_documents
)
logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

logger = logging.getLogger(__name__)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_FILE_SIZE = 10 * 1024 * 1024
CHUNK_SIZE = 1024 * 1024


# ---------------------------
# Upload Document
# ---------------------------

@router.post(
    "/upload",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported"
        )

    unique_filename = f"{uuid.uuid4()}.pdf"
    file_path = UPLOAD_DIR / unique_filename

    total_size = 0
    first_chunk = True

    try:
        with open(file_path, "wb") as buffer:
            while chunk := await file.read(CHUNK_SIZE):

                if first_chunk:
                    if not chunk.startswith(b"%PDF-"):
                        raise HTTPException(
                            status_code=400,
                            detail="Invalid PDF file"
                        )
                    first_chunk = False

                total_size += len(chunk)

                if total_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size exceeds 10 MB"
                    )

                buffer.write(chunk)

        if total_size == 0:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty"
            )

        new_document = Document(
            filename=Path(file.filename).name,
            file_path=str(file_path),
            content_type="application/pdf",
            file_size=total_size,
            owner_id=current_user.id
        )

        db.add(new_document)
        db.commit()
        db.refresh(new_document)

        return new_document

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise

    finally:
        await file.close()

# ---------------------------
# Create Document Metadata
# ---------------------------
@router.post(
    "/",
    response_model=DocumentResponse,
    status_code=status.HTTP_201_CREATED
)
def create_document(
    document: DocumentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_document = Document(
        **document.model_dump(),
        owner_id=current_user.id
    )

    db.add(new_document)
    db.commit()
    db.refresh(new_document)

    return new_document

# ---------------------------
# Get All Documents
# ---------------------------

@router.get("/", response_model=list[DocumentResponse])
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_accessible_documents(
        current_user=current_user,
        db=db
    ).all()



@router.post("/workflow/analyze")
def analyze_document_workflow(
    request: DocumentWorkflowRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if request.contract_document_id == request.policy_document_id:
        raise HTTPException(
            status_code=400,
            detail="Contract and policy documents must be different"
        )

    get_accessible_document(
        document_id=request.contract_document_id,
        current_user=current_user,
        db=db
    )

    get_accessible_document(
        document_id=request.policy_document_id,
        current_user=current_user,
        db=db
    )

    try:
        return run_document_analysis_workflow(
            contract_document_id=request.contract_document_id,
            policy_document_id=request.policy_document_id,
            db=db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        logger.exception("Document workflow failed")

        raise HTTPException(
            status_code=500,
            detail="Document analysis workflow failed"
        )

@router.post("/workflow/{thread_id}/review")
def review_document_workflow(
    thread_id: str,
    request: ReviewDecisionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    review = db.query(WorkflowReview).filter(
        WorkflowReview.thread_id == thread_id
    ).first()

    if review is None:
        raise HTTPException(
            status_code=404,
            detail="Workflow not found"
        )

    get_accessible_document(
        document_id=review.contract_document_id,
        current_user=current_user,
        db=db
    )

    get_accessible_document(
        document_id=review.policy_document_id,
        current_user=current_user,
        db=db
    )

    try:
        return resume_document_analysis_workflow(
            thread_id=thread_id,
            decision=request.decision,
            feedback=request.feedback,
            db=db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        logger.exception("Failed to resume document workflow")

        raise HTTPException(
            status_code=500,
            detail="Failed to resume document workflow"
        )
# ---------------------------
# Get Document By ID
# ---------------------------

@router.get("/{document_id}", response_model=DocumentResponse)
def get_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_accessible_document(
        document_id=document_id,
        current_user=current_user,
        db=db
    )
# ---------------------------
# Delete Document
# ---------------------------
@router.delete(
    "/{document_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    document = get_accessible_document(
        document_id=document_id,
        current_user=current_user,
        db=db
    )

    db.delete(document)
    db.commit()

@router.post("/{document_id}/process", response_model=DocumentResponse)
def process_document_endpoint(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    get_accessible_document(
        document_id=document_id,
        current_user=current_user,
        db=db
    )

    try:
        return process_document(document_id, db)

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

@router.get("/{document_id}/search")
def search_document_endpoint(
    document_id: int,
    q: str = Query(..., min_length=1),
    limit: int = Query(default=5, ge=1, le=20),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    get_accessible_document(
        document_id=document_id,
        current_user=current_user,
        db=db
    )

    results = search_document(
        document_id=document_id,
        query=q,
        db=db,
        limit=limit
    )

    return {
        "document_id": document_id,
        "query": q,
        "results": [
            {
                "chunk_id": chunk.id,
                "chunk_index": chunk.chunk_index,
                "content": chunk.content,
                "distance": float(distance)
            }
            for chunk, distance in results
        ]
    }


@router.post("/{document_id}/ask")
def ask_document_endpoint(
    document_id: int,
    request: DocumentQuestionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    get_accessible_document(
        document_id=document_id,
        current_user=current_user,
        db=db
    )

    try:
        result = ask_document(
            document_id=document_id,
            question=request.question,
            db=db
        )

        return {
            "document_id": document_id,
            "question": request.question,
            **result
        }

    except Exception:
        logger.exception(
            "Failed to answer question for document_id=%s",
            document_id
        )

        raise HTTPException(
            status_code=503,
            detail="Document analysis service is temporarily unavailable"
        )

@router.post("/{document_id}/analyze")
def analyze_document_endpoint(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    get_accessible_document(
        document_id=document_id,
        current_user=current_user,
        db=db
    )

    try:
        return analyze_document(
            document_id=document_id,
            db=db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        logger.exception(
            "Failed to analyze document_id=%s",
            document_id
        )

        raise HTTPException(
            status_code=503,
            detail="Document analysis service is temporarily unavailable"
        )

@router.post("/{contract_document_id}/compare-policy/{policy_document_id}")
def compare_policy_endpoint(
    contract_document_id: int,
    policy_document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if contract_document_id == policy_document_id:
        raise HTTPException(
            status_code=400,
            detail="Contract and policy documents must be different"
        )

    get_accessible_document(
        document_id=contract_document_id,
        current_user=current_user,
        db=db
    )

    get_accessible_document(
        document_id=policy_document_id,
        current_user=current_user,
        db=db
    )

    try:
        return compare_policy_with_contract(
            contract_document_id=contract_document_id,
            policy_document_id=policy_document_id,
            db=db
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        logger.exception(
            "Failed to compare contract %s with policy %s",
            contract_document_id,
            policy_document_id
        )

        raise HTTPException(
            status_code=503,
            detail="Policy comparison service is temporarily unavailable"
        )

@router.post("/agent/chat")
def document_agent_endpoint(
    request: AgentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        result = run_document_agent(
            user_request=request.message,
            db=db,
            user_id=current_user.id
        )

        return result

    except Exception:
        logger.exception("Document agent execution failed")

        raise HTTPException(
            status_code=503,
            detail="Document agent is temporarily unavailable"
        )
