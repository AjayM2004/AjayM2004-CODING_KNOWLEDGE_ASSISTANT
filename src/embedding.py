#  Dummy module: embedding
# from sentence_transformers import SentenceTransformer
# class EmbeddingPipeline:
#     def __init__(
#         self,
#         model_name="all-MiniLM-L6-v2",
#         chunk_size=1000,
#         chunk_overlap=200
#     ):
#         self.model = SentenceTransformer(model_name)
#         self.chunk_size = chunk_size
#         self.chunk_overlap = chunk_overlap

#         print("[INFO] Embedding model loaded")

#     def chunk_documents(self, documents):

#         chunks = []

#         for document in documents:

#             text = document["text"]

#             start = 0

#             while start < len(text):

#                 end = start + self.chunk_size

#                 chunk_text = text[start:end].strip()

#                 if chunk_text:
#                     chunks.append({
#                         "text": chunk_text,
#                         "source": document["source"],
#                         "page": document["page"]
#                     })

#                 start += self.chunk_size - self.chunk_overlap

#         print(f"[INFO] Generated {len(chunks)} chunks")

#         return chunks

#     def embed_documents(self, texts):

#         embeddings = self.model.encode(
#             texts,
#             convert_to_numpy=True,
#             show_progress_bar=True
#         )

#         return embeddings

#     def embed_query(self, query):

#         return self.model.encode(
#             [query],
#             convert_to_numpy=True
#         )[0]
from pathlib import Path

import numpy as np
from chromadb.utils.embedding_functions import ONNXMiniLM_L6_V2

# Save the downloaded model inside the project
ONNXMiniLM_L6_V2.DOWNLOAD_PATH = Path(__file__).resolve().parent.parent / "models"


class EmbeddingPipeline:
    def __init__(self, chunk_size=1000, chunk_overlap=200):
        self.model = ONNXMiniLM_L6_V2()  # all-MiniLM-L6-v2
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

        print("[INFO] Embedding model loaded")

    def chunk_documents(self, documents):
        chunks = []

        for document in documents:
            text = document["text"]
            start = 0

            while start < len(text):
                end = start + self.chunk_size
                chunk_text = text[start:end].strip()

                if chunk_text:
                    chunks.append({
                        "text": chunk_text,
                        "source": document["source"],
                        "page": document["page"]
                    })

                start += self.chunk_size - self.chunk_overlap

        print(f"[INFO] Generated {len(chunks)} chunks")
        return chunks

    def embed_documents(self, texts):
        return np.array(self.model(texts))

    def embed_query(self, query):
        return np.array(self.model([query]))[0]