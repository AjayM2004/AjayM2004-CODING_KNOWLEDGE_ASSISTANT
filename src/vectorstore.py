# import hashlib
# import chromadb
# def make_document_id(filename):
#     """Same filename always gives the same ID."""
#     return hashlib.sha256(filename.encode("utf-8")).hexdigest()[:16]


# class VectorStore:

#     def __init__(self, persist_directory):

#         self.client = chromadb.PersistentClient(
#             path=persist_directory
#         )

#         self.collection = self.client.get_or_create_collection(
#             name="dsa_knowledge",
#             metadata={"hnsw:space": "cosine"}
#         )

#     def add_documents(self, chunks, embeddings):
#         """Add chunks from any number of PDFs (used at startup and by app.py)."""
#         positions = {}

#         for i, chunk in enumerate(chunks):
#             positions.setdefault(chunk["source"], []).append(i)

#         for source, indexes in positions.items():
#             self.add_document(
#                 source,
#                 [chunks[i] for i in indexes],
#                 [embeddings[i] for i in indexes]
#             )

#     def add_document(self, filename, chunks, embeddings):
#         """Add the chunks of one PDF."""
#         document_id = make_document_id(filename)
#         batch_size = self.client.get_max_batch_size()

#         for start in range(0, len(chunks), batch_size):
#             batch = chunks[start:start + batch_size]

#             self.collection.add(
#                 ids=[
#                     f"{document_id}_{i}"
#                     for i in range(start, start + len(batch))
#                 ],
#                 documents=[chunk["text"] for chunk in batch],
#                 embeddings=[
#                     e.tolist()
#                     for e in embeddings[start:start + batch_size]
#                 ],
#                 metadatas=[
#                     {
#                         "source": filename,
#                         "page": chunk["page"],
#                         "document_id": document_id
#                     }
#                     for chunk in batch
#                 ]
#             )

#         print(f"[INFO] Stored {len(chunks)} chunks for {filename}")

#     # Both methods below match on "source", which old and new records have.
#     def count_document(self, filename):
#         return len(
#             self.collection.get(where={"source": filename}, include=[])["ids"]
#         )

#     def delete_document(self, filename):
#         deleted = self.count_document(filename)

#         if deleted:
#             self.collection.delete(where={"source": filename})

#         return deleted

#     def search(self, query_embedding, top_k=5):

#         # ChromaDB rejects n_results=0, e.g. after deleting every PDF
#         if self.collection.count() == 0:
#             return []

#         results = self.collection.query(
#             query_embeddings=[query_embedding.tolist()],
#             n_results=min(
#                 top_k,
#                 self.collection.count()
#             )
#         )

#         retrieved = []

#         for i in range(len(results["ids"][0])):

#             retrieved.append({
#                 "text": results["documents"][0][i],
#                 "metadata": results["metadatas"][0][i],
#                 "distance": results["distances"][0][i]
#             })

#         return retrieved

#     def count(self):
#         return self.collection.count()
import hashlib
import chromadb
def make_document_id(filename):
    """Same filename always gives the same ID."""
    return hashlib.sha256(filename.encode("utf-8")).hexdigest()[:16]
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
        """Add chunks from any number of PDFs (used at startup and by app.py)."""
        positions = {}

        for i, chunk in enumerate(chunks):
            positions.setdefault(chunk["source"], []).append(i)

        for source, indexes in positions.items():
            self.add_document(
                source,
                [chunks[i] for i in indexes],
                [embeddings[i] for i in indexes]
            )

    def add_document(self, filename, chunks, embeddings):
        """Add the chunks of one PDF."""
        document_id = make_document_id(filename)
        batch_size = self.client.get_max_batch_size()

        for start in range(0, len(chunks), batch_size):
            batch = chunks[start:start + batch_size]

            self.collection.add(
                ids=[
                    f"{document_id}_{i}"
                    for i in range(start, start + len(batch))
                ],
                documents=[chunk["text"] for chunk in batch],
                embeddings=[
                    e.tolist()
                    for e in embeddings[start:start + batch_size]
                ],
                metadatas=[
                    {
                        "source": filename,
                        "page": chunk["page"],
                        "document_id": document_id
                    }
                    for chunk in batch
                ]
            )

        print(f"[INFO] Stored {len(chunks)} chunks for {filename}")

    # Both methods below match on "source", which old and new records have.
    def count_document(self, filename):
        return len(
            self.collection.get(where={"source": filename}, include=[])["ids"]
        )

    def delete_document(self, filename):
        deleted = self.count_document(filename)

        if deleted:
            self.collection.delete(where={"source": filename})

        return deleted

    def search(self, query_embedding, top_k=5):

        # ChromaDB rejects n_results=0, e.g. after deleting every PDF
        if self.collection.count() == 0:
            return []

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