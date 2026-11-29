from fastapi import FastAPI

app = FastAPI(
    title="DocuFlow AI",
    description="Intelligent Document Processing Platform",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "message": "Welcome to DocuFlow AI",
        "status": "Running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }