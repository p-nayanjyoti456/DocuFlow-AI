DOCUMENT_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "search_document",
            "description": (
                "Search a document for information relevant "
                "to a user's question."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "document_id": {
                        "type": "integer",
                        "description": "ID of the document to search."
                    },
                    "query": {
                        "type": "string",
                        "description": "Search query."
                    }
                },
                "required": ["document_id", "query"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "analyze_document",
            "description": (
                "Analyze a document and identify potentially "
                "risky clauses."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "document_id": {
                        "type": "integer",
                        "description": "ID of the document to analyze."
                    }
                },
                "required": ["document_id"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "compare_policy_with_contract",
            "description": (
                "Compare a vendor contract against a company policy "
                "and identify compliance issues."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "contract_document_id": {
                        "type": "integer",
                        "description": "Vendor contract document ID."
                    },
                    "policy_document_id": {
                        "type": "integer",
                        "description": "Company policy document ID."
                    }
                },
                "required": [
                    "contract_document_id",
                    "policy_document_id"
                ]
            }
        }
    }
]