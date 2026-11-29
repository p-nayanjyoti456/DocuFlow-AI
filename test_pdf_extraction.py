from app.services.pdf_service import extract_text_from_pdf

file_path = "uploads/f0aa7c46-6a03-4885-b0a1-77694cbefe46.pdf"

text = extract_text_from_pdf(file_path)

print(text)

print("Done")