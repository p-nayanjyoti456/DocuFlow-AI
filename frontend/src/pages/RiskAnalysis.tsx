import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getDocuments, analyzeDocument } from "../api/documents";

export default function RiskAnalysis() {
  const [selectedDocumentId, setSelectedDocumentId] = useState("");

  const {
    data: documents = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["documents"],
    queryFn: getDocuments,
  });

  const analysisMutation = useMutation({
    mutationFn: analyzeDocument,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-800">Risk Analysis</h2>
        <p className="mt-2 text-slate-500">
          Identify potentially risky clauses and compliance gaps in your
          contracts.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">
          Select a document
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Choose a processed document to analyze.
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <select
            value={selectedDocumentId}
            onChange={(event) => {
              setSelectedDocumentId(event.target.value);
              analysisMutation.reset();
            }}
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
            disabled={isLoading}
          >
            <option value="">Select a document</option>

            {documents.map((document) => (
              <option key={document.id} value={document.id}>
                {document.filename}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => analysisMutation.mutate(Number(selectedDocumentId))}
            disabled={!selectedDocumentId || analysisMutation.isPending}
            className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {analysisMutation.isPending ? "Analyzing..." : "Analyze Document"}
          </button>
        </div>

        {isLoading && (
          <p className="mt-3 text-sm text-slate-500">Loading documents...</p>
        )}

        {isError && (
          <p className="mt-3 text-sm text-red-600">Failed to load documents.</p>
        )}

        {!isLoading && documents.length === 0 && (
          <p className="mt-3 text-sm text-amber-600">
            No documents available. Upload a document first.
          </p>
        )}
      </div>

      {analysisMutation.isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to analyze document. Please try again.
        </div>
      )}

      {analysisMutation.isSuccess && (
        <div className="space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-800">
              Analysis Summary
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              AI-identified risks in the selected document.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-lg bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Total Risks</p>
                <p className="mt-1 text-2xl font-bold text-slate-800">
                  {analysisMutation.data.total_risks}
                </p>
              </div>

              {(["HIGH", "MEDIUM", "LOW"] as const).map((level) => {
                const count = analysisMutation.data.findings.filter(
                  (finding) => finding.risk_level === level,
                ).length;

                return (
                  <div key={level} className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm text-slate-500">{level} Risk</p>
                    <p className="mt-1 text-2xl font-bold text-slate-800">
                      {count}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-xl font-semibold text-slate-800">
              Identified Risks
            </h3>

            <div className="space-y-4">
              {analysisMutation.data.findings.map((finding, index) => (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="font-semibold text-slate-800">
                      {finding.risk_category}
                    </h4>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        finding.risk_level === "HIGH"
                          ? "bg-red-100 text-red-700"
                          : finding.risk_level === "MEDIUM"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-green-100 text-green-700"
                      }`}
                    >
                      {finding.risk_level} RISK
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Description
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {finding.description}
                    </p>
                  </div>

                  <div className="mt-4 rounded-lg bg-blue-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                      Recommendation
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {finding.recommendation}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-slate-500">
                      Source chunks:
                    </span>

                    {finding.source_chunk_ids.map((chunkId) => (
                      <span
                        key={chunkId}
                        className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                      >
                        #{chunkId}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
