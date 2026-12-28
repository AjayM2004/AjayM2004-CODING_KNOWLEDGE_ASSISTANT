# """Creates the RAG components once, when the server starts."""

# import logging
# from contextlib import asynccontextmanager

# from fastapi import FastAPI

# from api.config import PDF_DIR, VECTOR_DB_DIR
# from src.data_loader import load_pdfs
# from src.embedding import EmbeddingPipeline
# from src.generator import ResponseGenerator
# from src.search import RAGSearch
# from src.vectorstore import VectorStore

# logger = logging.getLogger("uvicorn.error")


# def ingest_if_empty(
#     embedding_pipeline: EmbeddingPipeline, vectorstore: VectorStore
# ) -> None:
#     """Index the PDFs only when ChromaDB has no vectors yet."""
#     if vectorstore.count() > 0:
#         logger.info("Existing vectors found. Skipping ingestion.")
#         return

#     logger.info("Vector database is empty. Ingesting PDFs...")
#     documents = load_pdfs(str(PDF_DIR))
#     chunks = embedding_pipeline.chunk_documents(documents)

#     if not chunks:
#         raise RuntimeError(f"No extractable text found in PDFs in {PDF_DIR}")

#     embeddings = embedding_pipeline.embed_documents(
#         [chunk["text"] for chunk in chunks]
#     )
#     vectorstore.add_documents(chunks, embeddings)


# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     # Created first so that a missing API key fails immediately
#     app.state.generator = ResponseGenerator()

#     embedding_pipeline = EmbeddingPipeline()
#     vectorstore = VectorStore(str(VECTOR_DB_DIR))
#     ingest_if_empty(embedding_pipeline, vectorstore)

#     app.state.rag_search = RAGSearch(embedding_pipeline, vectorstore)
#     logger.info("DSA Memory API is ready.")
#     yield
"""Creates the RAG components once, when the server starts."""

import logging
import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI

from api.config import PDF_DIR, VECTOR_DB_DIR
from src.data_loader import load_pdfs
from src.embedding import EmbeddingPipeline
from src.generator import ResponseGenerator
from src.search import RAGSearch
from src.vectorstore import VectorStore

logger = logging.getLogger("uvicorn.error")


def ingest_if_empty(
    embedding_pipeline: EmbeddingPipeline, vectorstore: VectorStore
) -> None:
    """Index the PDFs only when ChromaDB has no vectors yet."""
    if vectorstore.count() > 0:
        logger.info("Existing vectors found. Skipping ingestion.")
        return

    # Lets the server start after every PDF has been deleted
    if not any(PDF_DIR.glob("*.pdf")):
        logger.info("No PDFs found. Upload one to get started.")
        return

    logger.info("Vector database is empty. Ingesting PDFs...")
    documents = load_pdfs(str(PDF_DIR))
    chunks = embedding_pipeline.chunk_documents(documents)

    if not chunks:
        logger.warning("No extractable text found in PDFs.")
        return

    embeddings = embedding_pipeline.embed_documents(
        [chunk["text"] for chunk in chunks]
    )
    vectorstore.add_documents(chunks, embeddings)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Created first so that a missing API key fails immediately
    app.state.generator = ResponseGenerator()

    embedding_pipeline = EmbeddingPipeline()
    vectorstore = VectorStore(str(VECTOR_DB_DIR))
    ingest_if_empty(embedding_pipeline, vectorstore)

    app.state.rag_search = RAGSearch(embedding_pipeline, vectorstore)

    # Shared with the document endpoints
    PDF_DIR.mkdir(parents=True, exist_ok=True)
    app.state.embedding_pipeline = embedding_pipeline
    app.state.vectorstore = vectorstore
    app.state.documents_lock = threading.Lock()
    logger.info("DSA Memory API is ready.")
    yield