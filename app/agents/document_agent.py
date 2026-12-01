import json

from sqlalchemy.orm import Session

from app.services.llm_service import generate_tool_call
from app.agents.tool_executor import execute_tool_call
from app.prompts.agent_system_prompt import AGENT_SYSTEM_PROMPT

def run_document_agent(user_request: str, db: Session, user_id: int):
    messages = [
        {
            "role": "system",
            "content": AGENT_SYSTEM_PROMPT
        },
        {
            "role": "user",
            "content": user_request
        }
    ]

    max_iterations = 5

    for _ in range(max_iterations):

        response = generate_tool_call(messages)

        if not response.tool_calls:
            return {
                "message": response.content
            }

        messages.append(
            response.model_dump(exclude_none=True)
        )

        for tool_call in response.tool_calls:

            try:
                result = execute_tool_call(
                    tool_call=tool_call,
                    db=db,
                    user_id=user_id
                )
                tool_result = {
                    "success": True,
                    "result": result
                }

            except Exception as e:
                tool_result = {
                    "success": False,
                    "error": str(e)
                }

            messages.append({
                "role": "tool",
                "tool_call_id": tool_call.id,
                "content": json.dumps(tool_result)
            })

            messages.append({
                "role": "tool",
                "tool_call_id": tool_call.id,
                "content": json.dumps(result)
            })

    return {
        "message": "Maximum tool execution limit reached."
    }