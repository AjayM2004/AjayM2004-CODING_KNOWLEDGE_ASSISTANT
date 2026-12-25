from src.data_loader import load_pdfs

documents = load_pdfs()

print("\nTotal pages:", len(documents))

for document in documents:

    print("\n-------------------------")

    print("Source:", document["source"])
    print("Page:", document["page"])
    print("Text:", document["text"][:300])