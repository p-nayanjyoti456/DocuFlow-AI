from app.services.embedding_service import generate_embedding

text = "The vendor must maintain 99.9% uptime."

embedding = generate_embedding(text)

print("Embedding dimensions:", len(embedding))
print("First 5 values:", embedding[:5])
print("Done")