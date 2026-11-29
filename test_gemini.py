import time
from app.services.embedding_service import generate_embedding

print("Starting Gemini test...", flush=True)

start = time.time()

try:
    embedding = generate_embedding("Hello, test Gemini embedding.")

    print("Success!")
    print("Dimensions:", len(embedding))
    print("Time taken:", round(time.time() - start, 2), "seconds")

except Exception as error:
    print("Gemini error:", repr(error))