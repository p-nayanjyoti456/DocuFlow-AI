
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getDocuments } from "../api/documents";
import { getDashboardSummary } from "../api/dashboard";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const {
    data: documents = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["documents", user?.id],
    queryFn: getDocuments,
    enabled: !!user,
  });

  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
  } = useQuery({
    queryKey: ["dashboard-summary", user?.id],
    queryFn: getDashboardSummary,
    enabled: !!user,
  });

  const stats = [
    {
      title: "Total Documents",
      value: summary?.total_documents ?? 0,
      description: "Documents uploaded",
      icon: "📁",
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Total Risks",
      value: summary?.risk_analysis.total_risks ?? 0,
      description: "Findings across all analyses",
      icon: "⚠️",
      color: "bg-red-50 text-red-700",
    },
    {
      title: "Policy Comparisons",
      value: summary?.policy_comparison.total_comparisons ?? 0,
      description: "Comparisons performed",
      icon: "📋",
      color: "bg-purple-50 text-purple-700",
    },
    {
      title: "Pending Reviews",
      value:
        summary?.workflow.breakdown.WAITING_FOR_REVIEW ?? 0,
      description: "Awaiting human approval",
      icon: "⏳",
      color: "bg-amber-50 text-amber-700",
    },
  ];

  const riskBreakdown = [
    {
      label: "High",
      value: summary?.risk_analysis.breakdown.HIGH ?? 0,
      color: "bg-red-500",
      textColor: "text-red-600",
    },
    {
      label: "Medium",
      value: summary?.risk_analysis.breakdown.MEDIUM ?? 0,
      color: "bg-amber-500",
      textColor: "text-amber-600",
    },
    {
      label: "Low",
      value: summary?.risk_analysis.breakdown.LOW ?? 0,
      color: "bg-green-500",
      textColor: "text-green-600",
    },
  ];

  const complianceBreakdown = [
    {
      label: "Compliant",
      value:
        summary?.policy_comparison.breakdown.COMPLIANT ?? 0,
      color: "bg-green-500",
      textColor: "text-green-600",
    },
    {
      label: "Non-Compliant",
      value:
        summary?.policy_comparison.breakdown.NON_COMPLIANT ?? 0,
      color: "bg-red-500",
      textColor: "text-red-600",
    },
    {
      label: "Needs Review",
      value:
        summary?.policy_comparison.breakdown.NEEDS_REVIEW ?? 0,
      color: "bg-amber-500",
      textColor: "text-amber-600",
    },
  ];

  const workflowBreakdown = [
    {
      label: "Waiting for Review",
      value:
        summary?.workflow.breakdown.WAITING_FOR_REVIEW ?? 0,
    },
    {
      label: "Approved",
      value: summary?.workflow.breakdown.APPROVED ?? 0,
    },
    {
      label: "Rejected",
      value: summary?.workflow.breakdown.REJECTED ?? 0,
    },
  ];

  const isDashboardLoading = isSummaryLoading || isLoading;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-3xl font-bold text-slate-800">
          Dashboard
        </h2>
        <p className="mt-2 text-slate-500">
          Overview of your document intelligence workspace.
        </p>
      </div>

      {/* Error Message */}
      {(isError || isSummaryError) && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Unable to load some dashboard data. Please refresh the page.
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {stat.title}
              </p>
              <span
                className={`rounded-lg px-3 py-2 text-xl ${stat.color}`}
              >
                {stat.icon}
              </span>
            </div>

            <p className="mt-5 text-3xl font-bold text-slate-900">
              {isDashboardLoading ? "..." : stat.value}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              {stat.description}
            </p>
          </div>
        ))}
      </div>

      {/* Risk and Compliance Analytics */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Risk Breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800">
            Risk Analysis Overview
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Distribution of identified risk findings.
          </p>

          <div className="mt-6 space-y-5">
            {riskBreakdown.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">
                    {item.label} Risk
                  </span>
                  <span className={`text-sm font-semibold ${item.textColor}`}>
                    {isSummaryLoading ? "..." : item.value}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${
                        summary?.risk_analysis.total_risks
                          ? (item.value /
                              summary.risk_analysis.total_risks) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Compliance Breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-800">
            Policy Compliance Overview
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Results from policy comparison runs.
          </p>

          <div className="mt-6 space-y-5">
            {complianceBreakdown.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">
                    {item.label}
                  </span>
                  <span className={`text-sm font-semibold ${item.textColor}`}>
                    {isSummaryLoading ? "..." : item.value}
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${
                        summary?.policy_comparison.total_comparisons
                          ? (item.value /
                              (complianceBreakdown.reduce(
                                (total, entry) => total + entry.value,
                                0
                              ) || 1)) *
                            100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Workflow Overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">
          Human Review Workflows
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Status of document analysis approval workflows.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {workflowBreakdown.map((item) => (
            <div
              key={item.label}
              className="rounded-lg bg-slate-50 p-5"
            >
              <p className="text-sm text-slate-500">
                {item.label}
              </p>
              <p className="mt-2 text-2xl font-bold text-slate-800">
                {isSummaryLoading ? "..." : item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Documents */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Recent Documents
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Your recently uploaded documents.
            </p>
          </div>

          <Link
            to="/documents"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View all →
          </Link>
        </div>

        <div className="mt-5 divide-y divide-slate-100">
          {documents.slice(0, 5).map((document) => (
            <div
              key={document.id}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-600">
                  PDF
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {document.filename}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(document.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <Link
                to={`/documents/${document.id}`}
                className="text-sm font-medium text-blue-600 hover:text-blue-700"
              >
                Open
              </Link>
            </div>
          ))}

          {!isLoading && documents.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500">
              No documents uploaded yet.
            </p>
          )}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h3 className="mb-4 text-lg font-semibold text-slate-800">
          Quick Actions
        </h3>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Upload Documents",
              description: "Add contracts and company policies.",
              path: "/documents",
            },
            {
              title: "AI Assistant",
              description: "Ask questions about your documents.",
              path: "/assistant",
            },
            {
              title: "Risk Analysis",
              description: "Identify potential contract risks.",
              path: "/risk-analysis",
            },
          ].map((action) => (
            <Link
              key={action.title}
              to={action.path}
              className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-md"
            >
              <h4 className="font-semibold text-slate-800">
                {action.title}
              </h4>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {action.description}
              </p>
              <p className="mt-4 text-sm font-semibold text-blue-600">
                Open section →
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
