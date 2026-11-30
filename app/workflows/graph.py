from sqlalchemy.orm import Session
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import MemorySaver

from app.workflows.state import DocumentAnalysisState
from app.workflows.nodes import (
    make_risk_analysis_node,
    make_policy_comparison_node,
    generate_report_node,
    route_after_policy_comparison,
    route_after_risk_analysis,
    human_review_node,
    route_after_human_review,
    rejected_review_node
)
checkpointer = MemorySaver()

def build_document_analysis_graph(db: Session):
    graph = StateGraph(DocumentAnalysisState)

    graph.add_node(
        "risk_analysis",
        make_risk_analysis_node(db)
    )

    graph.add_node(
        "policy_comparison",
        make_policy_comparison_node(db)
    )

    graph.add_node(
        "generate_report",
        generate_report_node
    )

    graph.add_node(
        "human_review",
        human_review_node
    )
    graph.add_node(
        "rejected_review",
        rejected_review_node
    )

    graph.add_edge(START, "risk_analysis")

    graph.add_conditional_edges(
        "risk_analysis",
        route_after_risk_analysis,
        {
            "policy_comparison": "policy_comparison",
            "end": END
        }
    )

    graph.add_conditional_edges(
    "policy_comparison",
    route_after_policy_comparison,
        {
            "human_review": "human_review",
            "generate_report": "generate_report",
            "end": END
        }
    )
   
    graph.add_conditional_edges(
        "human_review",
        route_after_human_review,
        {
            "generate_report": "generate_report",
            "rejected": "rejected_review"
        }
    )

    graph.add_edge("rejected_review", END)
 
    

    return graph.compile(checkpointer=checkpointer)