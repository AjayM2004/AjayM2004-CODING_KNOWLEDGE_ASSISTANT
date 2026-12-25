from src.data_loader import load_pdfs
from src.embedding import EmbeddingPipeline

# STEP 1: Load PDF documents
documents = load_pdfs()

print("\nTotal documents:", len(documents))


# STEP 2: Initialize embedding pipeline
pipeline = EmbeddingPipeline()


# STEP 3: Test chunking
chunks = pipeline.chunk_documents(documents)

print("\nTotal chunks:", len(chunks))

for i, chunk in enumerate(chunks[:8], start=1):

    print(f"\nCHUNK {i}")
    print("Source:", chunk["source"])
    print("Page:", chunk["page"])
    print("Text:", chunk["text"][:200])


# STEP 4: Test document embeddings
texts = [chunk["text"] for chunk in chunks]

embeddings = pipeline.embed_documents(texts)

print("\nEmbedding shape:", embeddings.shape)


# STEP 5: Test query embedding
query = "Explain my previous Dynamic Programming solution"

query_embedding = pipeline.embed_query(query)

print("\nQuery embedding shape:", query_embedding.shape)


# STEP 6: Verify dimensions
print("\nDocument embedding dimension:", embeddings.shape[1])
print("Query embedding dimension:", len(query_embedding))

print("\n[INFO] All embedding tests completed!")
