import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  getDocuments,
  startDocumentWorkflow,
  submitWorkflowReview,
} from "../api/documents";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function Reviews() {
  const [contractId, setContractId] = useState("");
  const [policyId, setPolicyId] = useState("");
  const [feedback, setFeedback] = useState("");

  const [threadId, setThreadId] = useState<string | null>(null);
  const [reviewSummary, setReviewSummary] = useState("");
  const [workflowResult, setWorkflowResult] = useState("");

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: getDocuments,
  });

  const startMutation = useMutation({
    mutationFn: startDocumentWorkflow,
    onSuccess: (result) => {
      setThreadId(result.thread_id ?? null);
      setReviewSummary(result.review_summary ?? "");
      setWorkflowResult(result.final_report ?? "");

      if (result.status !== "WAITING_FOR_REVIEW") {
        setThreadId(null);
      }
    },
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      decision,
      feedback,
    }: {
      decision: "approve" | "reject";
      feedback: string;
    }) => submitWorkflowReview(threadId!, { decision, feedback }),

    onSuccess: (result) => {
      setThreadId(null);
      setWorkflowResult(
        result.final_report ?? `Workflow status: ${result.status}`,
      );
    },
  });

  const handleStartWorkflow = () => {
    if (!contractId || !policyId) return;

    setThreadId(null);
    setReviewSummary("");
    setWorkflowResult("");

    startMutation.mutate({
      contract_document_id: Number(contractId),
      policy_document_id: Number(policyId),
    });
  };

  const handleReview = (decision: "approve" | "reject") => {
    if (!threadId) return;

    reviewMutation.mutate({
      decision,
      feedback,
    });
  };

  const errorMessage =
    startMutation.error instanceof Error
      ? startMutation.error.message
      : reviewMutation.error instanceof Error
        ? reviewMutation.error.message
        : "";

  if (isLoading) {
    return <p className="text-slate-500">Loading documents...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-800">Human Reviews</h2>
        <p className="mt-2 text-slate-500">
          Review AI-generated contract analysis before approving the workflow.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">
          Start Document Review
        </h3>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Contract Document
            </label>
            <select
              value={contractId}
              onChange={(e) => setContractId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm"
            >
              <option value="">Select contract</option>
              {documents.map((document) => (
                <option key={document.id} value={document.id}>
                  {document.filename}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Company Policy
            </label>
            <select
              value={policyId}
              onChange={(e) => setPolicyId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm"
            >
              <option value="">Select policy</option>
              {documents.map((document) => (
                <option key={document.id} value={document.id}>
                  {document.filename}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartWorkflow}
          disabled={
            !contractId ||
            !policyId ||
            contractId === policyId ||
            startMutation.isPending ||
            Boolean(threadId)
          }
          className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {startMutation.isPending
            ? "Running Analysis..."
            : "Start Analysis Workflow"}
        </button>
      </section>

      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {threadId && (
        <section className="rounded-xl border border-amber-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-slate-800">
              Pending Human Review
            </h3>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
              Awaiting Decision
            </span>
          </div>

          <p className="mt-4 text-sm text-slate-600">
            The AI workflow has paused. Review the summary below before making a
            decision.
          </p>

          <div className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-5 text-sm leading-7 text-slate-700">
            {reviewSummary || "No review summary was returned."}
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Feedback (optional)
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={3}
              maxLength={2000}
              placeholder="Add comments about your decision..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => handleReview("approve")}
              disabled={reviewMutation.isPending}
              className="rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
            >
              {reviewMutation.isPending ? "Submitting..." : "Approve"}
            </button>

            <button
              type="button"
              onClick={() => handleReview("reject")}
              disabled={reviewMutation.isPending}
              className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              Reject
            </button>
          </div>
        </section>
      )}

      {workflowResult && (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2 text-blue-700">
                <span className="text-xl">📄</span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  Document Analysis Report
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  AI-generated contract risk and policy assessment
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="mb-6 border-b border-slate-200 pb-4 text-2xl font-bold text-slate-900">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => (
                  <h2 className="mb-5 mt-10 flex items-center gap-2 border-b border-slate-200 pb-3 text-xl font-bold text-slate-800 first:mt-0">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="mb-4 mt-2 text-base font-bold text-slate-800">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="my-3 text-sm leading-7 text-slate-600">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="my-4 space-y-3">{children}</ul>
                ),
                li: ({ children }) => (
                  <li className="rounded-lg border border-slate-100 bg-slate-50 px-4 py-3 text-sm leading-7 text-slate-700">
                    {children}
                  </li>
                ),
                strong: ({ children }) => (
                  <strong className="font-semibold text-slate-900">
                    {children}
                  </strong>
                ),
                hr: () => <hr className="my-8 border-slate-200" />,
              }}
            >
              {workflowResult
                .replace(/\\([*_`#])/g, "$1")
                .replace(/RiskLevel\.(HIGH|MEDIUM|LOW)/g, "$1")
                .replace(/ComplianceStatus\.NON_COMPLIANT/g, "NON-COMPLIANT")
                .replace(/ComplianceStatus\.NEEDS_REVIEW/g, "NEEDS REVIEW")
                .replace(/ComplianceStatus\.COMPLIANT/g, "COMPLIANT")}
            </ReactMarkdown>
          </div>
        </section>
      )}
    </div>
  );
}
