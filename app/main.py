from fastapi import FastAPI

from app.api.routes import health, documents

app = FastAPI(
    title="DocuFlow AI",
    description="Intelligent Document Processing Platform",
    version="1.0.0"
)

app.include_router(health.router)
app.include_router(documents.router)


@app.get("/")
def home():
    return {
        "message": "Welcome to DocuFlow AI",
        "status": "Running"
    }