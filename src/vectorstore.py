# Dummy module: vectorstore

import chromadb


class VectorStore:

    def __init__(self, persist_directory):

        self.client = chromadb.PersistentClient(
            path=persist_directory
        )

        self.collection = self.client.get_or_create_collection(
            name="dsa_knowledge",
            metadata={"hnsw:space": "cosine"}
        )

    def add_documents(self, chunks, embeddings):

        ids = [
            f"chunk_{i}" for i in range(len(chunks))
        ]

        documents = [chunk["text"] for chunk in chunks]

        metadatas = [
            {
                "source": chunk["source"],
                "page": chunk["page"]
            }
            for chunk in chunks
        ]

        self.collection.add(
            ids=ids,
            documents=documents,
            embeddings=embeddings.tolist(),
            metadatas=metadatas
        )

        print(f"[INFO] Stored {len(chunks)} chunks in ChromaDB")

    def search(self, query_embedding, top_k=5):

        results = self.collection.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=min(
                top_k,
                self.collection.count()
            )
        )

        retrieved = []

        for i in range(len(results["ids"][0])):

            retrieved.append({
                "text": results["documents"][0][i],
                "metadata": results["metadatas"][0][i],
                "distance": results["distances"][0][i]
            })

        return retrieved

    def count(self):
        return self.collection.count()
