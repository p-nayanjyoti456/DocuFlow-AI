from app.services.llm_service import generate_answer

response = generate_answer(
    "Explain what a reverse proxy is in two sentences."
)

print(response)