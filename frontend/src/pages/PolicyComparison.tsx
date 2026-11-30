import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { getDocuments, comparePolicy } from "../api/documents";

export default function PolicyComparison() {
  const [contractId, setContractId] = useState("");
  const [policyId, setPolicyId] = useState("");

  const {
    data: documents = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["documents"],
    queryFn: getDocuments,
  });

  const comparisonMutation = useMutation({
    mutationFn: ({
      contractId,
      policyId,
    }: {
      contractId: number;
      policyId: number;
    }) => comparePolicy(contractId, policyId),
  });

  const handleCompare = () => {
    comparisonMutation.mutate({
      contractId: Number(contractId),
      policyId: Number(policyId),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-slate-800">Policy Comparison</h2>
        <p className="mt-2 text-slate-500">
          Compare vendor contracts against your company's internal policies.
        </p>
      </div>

      {/* Document Selection */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">
          Select Documents
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Choose a contract and the corresponding company policy.
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Vendor Contract
            </label>

            <select
              value={contractId}
              onChange={(event) => {
                setContractId(event.target.value);
                comparisonMutation.reset();
              }}
              disabled={isLoading}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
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
              onChange={(event) => {
                setPolicyId(event.target.value);
                comparisonMutation.reset();
              }}
              disabled={isLoading}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500"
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
          onClick={handleCompare}
          disabled={
            !contractId ||
            !policyId ||
            contractId === policyId ||
            comparisonMutation.isPending
          }
          className="mt-5 rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {comparisonMutation.isPending ? "Comparing..." : "Compare Documents"}
        </button>

        {isLoading && (
          <p className="mt-3 text-sm text-slate-500">Loading documents...</p>
        )}

        {isError && (
          <p className="mt-3 text-sm text-red-600">Failed to load documents.</p>
        )}

        {!isLoading && documents.length === 0 && (
          <p className="mt-3 text-sm text-amber-600">
            Upload your contract and policy documents first.
          </p>
        )}
      </div>

      {/* Error State */}
      {comparisonMutation.isError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to compare documents. Please try again.
        </div>
      )}

      {/* Comparison Result */}

      {comparisonMutation.isSuccess && (
        <div className="space-y-5">
          {(() => {
            const findings = comparisonMutation.data.findings;

            const counts = {
              COMPLIANT: findings.filter(
                (f) => f.compliance_status === "COMPLIANT",
              ).length,
              NON_COMPLIANT: findings.filter(
                (f) => f.compliance_status === "NON_COMPLIANT",
              ).length,
              NEEDS_REVIEW: findings.filter(
                (f) => f.compliance_status === "NEEDS_REVIEW",
              ).length,
            };

            return (
              <>
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="text-lg font-semibold text-slate-800">
                    Comparison Summary
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Compliance assessment based on your selected documents.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-lg bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">
                        Total Requirements
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-800">
                        {comparisonMutation.data.total_requirements}
                      </p>
                    </div>

                    {(
                      ["COMPLIANT", "NON_COMPLIANT", "NEEDS_REVIEW"] as const
                    ).map((status) => (
                      <div key={status} className="rounded-lg bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">
                          {status.replace("_", " ")}
                        </p>
                        <p className="mt-1 text-2xl font-bold text-slate-800">
                          {counts[status]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="mb-4 text-xl font-semibold text-slate-800">
                    Compliance Findings
                  </h3>

                  <div className="space-y-4">
                    {findings.map((finding, index) => (
                      <div
                        key={index}
                        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h4 className="font-semibold text-slate-800">
                            Requirement {index + 1}
                          </h4>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              finding.compliance_status === "COMPLIANT"
                                ? "bg-green-100 text-green-700"
                                : finding.compliance_status === "NON_COMPLIANT"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {finding.compliance_status.replace("_", " ")}
                          </span>
                        </div>

                        <div className="mt-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Policy Requirement
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-700">
                            {finding.policy_requirement}
                          </p>
                        </div>

                        <div className="mt-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                            Contract Finding
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-700">
                            {finding.contract_finding}
                          </p>
                        </div>

                        <div className="mt-4 rounded-lg bg-slate-50 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                            Explanation
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-700">
                            {finding.explanation}
                          </p>
                        </div>

                       
                      </div>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
