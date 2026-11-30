
export interface DashboardSummary {
  total_documents: number;

  risk_analysis: {
    total_analyses: number;
    total_risks: number;
    breakdown: {
      HIGH: number;
      MEDIUM: number;
      LOW: number;
    };
  };

  policy_comparison: {
    total_comparisons: number;
    breakdown: {
      COMPLIANT: number;
      NON_COMPLIANT: number;
      NEEDS_REVIEW: number;
    };
  };

  workflow: {
    total_workflows: number;
    breakdown: {
      WAITING_FOR_REVIEW: number;
      APPROVED: number;
      REJECTED: number;
    };
  };

  recent_activity: {
    type: string;
    id: number;
    description: string;
    status?: string;
    created_at: string;
  }[];
}
