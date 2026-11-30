import apiClient from "./client";
import type { Document } from "../types/document";
import type { DocumentQuestionResponse } from "../types/document";

export const getDocuments = async (): Promise<Document[]> => {
  const response = await apiClient.get<Document[]>("/documents/");
  return response.data;
};

export const uploadDocument = async (file: File): Promise<Document> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post<Document>(
    "/documents/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export const processDocument = async (
  documentId: number
): Promise<Document> => {
  const response = await apiClient.post<Document>(
    `/documents/${documentId}/process`
  );

  return response.data;
};

export const getDocument = async (
  documentId: number
): Promise<Document> => {
  const response = await apiClient.get<Document>(
    `/documents/${documentId}`
  );

  return response.data;
};


export const askDocumentQuestion = async (
  documentId: number,
  question: string
): Promise<DocumentQuestionResponse> => {
  const response = await apiClient.post<DocumentQuestionResponse>(
    `/documents/${documentId}/ask`,
    { question }
  );
  console.log("AI Q&A API called:", documentId, question);
  return response.data;
};

export interface RiskFinding {
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  risk_category: string;
  description: string;
  recommendation: string;
  source_chunk_ids: number[];
}

export interface RiskAnalysisResponse {
  document_id: number;
  total_risks: number;
  findings: RiskFinding[];
}

export const analyzeDocument = async (
  documentId: number
): Promise<RiskAnalysisResponse> => {
  const response = await apiClient.post<RiskAnalysisResponse>(
    `/documents/${documentId}/analyze`
  );

  return response.data;
};


export interface PolicyFinding {
  policy_requirement: string;
  contract_finding: string;
  compliance_status: "COMPLIANT" | "NON_COMPLIANT" | "NEEDS_REVIEW";
  explanation: string;
  contract_chunk_ids: number[];
  policy_chunk_ids: number[];
}

export interface PolicyComparisonResponse {
  contract_document_id: number;
  policy_document_id: number;
  total_requirements: number;
  findings: PolicyFinding[];
}

export const comparePolicy = async (
  contractDocumentId: number,
  policyDocumentId: number
): Promise<PolicyComparisonResponse> => {
  const response = await apiClient.post<PolicyComparisonResponse>(
    `/documents/${contractDocumentId}/compare-policy/${policyDocumentId}`
  );

  return response.data;
};

export interface DocumentWorkflowRequest {
  contract_document_id: number;
  policy_document_id: number;
}

export interface DocumentWorkflowResponse {
  status: string;
  thread_id?: string;
  review_summary?: string;
  final_report?: string | null;
}

export interface ReviewDecisionRequest {
  decision: "approve" | "reject";
  feedback: string;
}

export const startDocumentWorkflow = async (
  request: DocumentWorkflowRequest
): Promise<DocumentWorkflowResponse> => {
  const response = await apiClient.post<DocumentWorkflowResponse>(
    "/documents/workflow/analyze",
    request
  );

  return response.data;
};

export const submitWorkflowReview = async (
  threadId: string,
  request: ReviewDecisionRequest
): Promise<DocumentWorkflowResponse> => {
  const response = await apiClient.post<DocumentWorkflowResponse>(
    `/documents/workflow/${threadId}/review`,
    request
  );

  return response.data;
};
