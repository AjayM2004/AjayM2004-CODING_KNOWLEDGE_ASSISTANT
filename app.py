
from dotenv import load_dotenv

from src.data_loader import load_pdfs
from src.embedding import EmbeddingPipeline
from src.vectorstore import VectorStore
from src.search import RAGSearch
from src.generator import ResponseGenerator


def main():

    load_dotenv()

    print("\n================================")
    print("       DSA MEMORY ASSISTANT")
    print("================================\n")

    # 1. Initialize embedding pipeline
    embedding_pipeline = EmbeddingPipeline()

    # 2. Initialize persistent ChromaDB
    vectorstore = VectorStore("data/vector_db")

    # 3. Check whether documents are already indexed
    if vectorstore.count() == 0:

        print("\n[INFO] Vector database is empty.")
        print("[INFO] Starting document ingestion...")
        # Load PDFs
        documents = load_pdfs()

        # Chunk documents
        chunks = embedding_pipeline.chunk_documents(documents)

        # Generate embeddings
        texts = [chunk["text"] for chunk in chunks]

        embeddings = embedding_pipeline.embed_documents(texts)

        # Store embeddings
        vectorstore.add_documents(chunks, embeddings)

    else:

        print("\n[INFO] Existing vectors found.")
        print("[INFO] Skipping document ingestion.")

    # 4. Initialize retrieval
    rag_search = RAGSearch(
        embedding_pipeline,
        vectorstore
    )

    # 5. Initialize Gemini
    generator = ResponseGenerator()

    print("\n[INFO] DSA Memory is ready!")
    print("[INFO] Type 'exit' to close.\n")

    # 6. Chat loop
    while True:

        query = input("\nAsk your DSA question: ").strip()

        if query.lower() in ["exit", "quit"]:
            break

        if not query:
            continue

        print("\n[INFO] Searching your DSA notes...")

        results = rag_search.retrieve(
            query,
            top_k=5
        )

        print(f"[INFO] Retrieved {len(results)} chunks")

        for result in results:

            metadata = result["metadata"]

            print(
                f"Source: {metadata['source']} | "
                f"Page: {metadata['page']}"
            )

        print("\n[INFO] Generating response using Gemini...")

        answer = generator.generate(query, results)

        print("\n================================")
        print("             ANSWER")
        print("================================\n")

        print(answer)

    print("\n[INFO] Closing DSA Memory...")


if __name__ == "__main__":
    main()
