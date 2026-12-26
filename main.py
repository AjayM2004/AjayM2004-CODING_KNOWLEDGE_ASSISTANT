"""FastAPI backend for the DSA Knowledge Assistant."""

import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from google.genai import errors as genai_errors
from pydantic import BaseModel, Field, field_validator

from src.data_loader import load_pdfs
from src.embedding import EmbeddingPipeline
from src.generator import ResponseGenerator
from src.search import RAGSearch
from src.vectorstore import VectorStore

# Absolute paths, so the server works no matter where it is started from
BASE_DIR = Path(__file__).resolve().parent
PDF_DIR = BASE_DIR / "data" / "dsa_pdfs"
VECTOR_DB_DIR = BASE_DIR / "data" / "vector_db"
TOP_K = 5

load_dotenv(BASE_DIR / ".env")

logger = logging.getLogger("uvicorn.error")

# Comma-separated list of React frontend origins
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:3000,http://127.0.0.1:3000",
    ).split(",")
    if origin.strip()
]


# ---------- Request and response models ----------

class HealthResponse(BaseModel):
    status: str
    message: str


class ChatRequest(BaseModel):
    question: str = Field(
        ..., max_length=2000, examples=["Explain House Robber II"]
    )

    @field_validator("question")
    @classmethod
    def question_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Question must not be empty.")
        return value


class Source(BaseModel):
    source: str
    page: int


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]


# ---------- Startup ----------

def ingest_if_empty(
    embedding_pipeline: EmbeddingPipeline, vectorstore: VectorStore
) -> None:
    """Index the PDFs only when ChromaDB has no vectors yet."""
    if vectorstore.count() > 0:
        logger.info("Existing vectors found. Skipping ingestion.")
        return

    logger.info("Vector database is empty. Ingesting PDFs...")
    documents = load_pdfs(str(PDF_DIR))
    chunks = embedding_pipeline.chunk_documents(documents)

    if not chunks:
        raise RuntimeError(f"No extractable text found in PDFs in {PDF_DIR}")

    embeddings = embedding_pipeline.embed_documents(
        [chunk["text"] for chunk in chunks]
    )
    vectorstore.add_documents(chunks, embeddings)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Build the RAG components once and share them across all requests."""
    # Created first so that a missing API key fails immediately
    app.state.generator = ResponseGenerator()

    embedding_pipeline = EmbeddingPipeline()
    vectorstore = VectorStore(str(VECTOR_DB_DIR))
    ingest_if_empty(embedding_pipeline, vectorstore)

    app.state.rag_search = RAGSearch(embedding_pipeline, vectorstore)
    logger.info("DSA Memory API is ready.")
    yield


# ---------- Application ----------

app = FastAPI(title="DSA Knowledge Assistant API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(status="ok", message="API is running")


# A plain "def" endpoint runs in a thread pool, so the blocking
# embedding and Gemini calls do not freeze the server.
@app.post("/api/chat", response_model=ChatResponse)
def chat(payload: ChatRequest, request: Request):
    try:
        # Embeds the question and queries ChromaDB
        results = request.app.state.rag_search.retrieve(
            payload.question, top_k=TOP_K
        )
    except Exception:
        logger.exception("Retrieval failed")
        raise HTTPException(500, "Failed to search the knowledge base.")

    try:
        answer = request.app.state.generator.generate(payload.question, results)
    except genai_errors.APIError as error:
        logger.exception("Gemini API error")
        if error.code == 429:
            raise HTTPException(429, "Gemini rate limit reached. Try again later.")
        raise HTTPException(502, "The Gemini API returned an error.")
    except Exception:
        logger.exception("Answer generation failed")
        raise HTTPException(502, "Could not get an answer from Gemini.")

    if not answer:
        raise HTTPException(502, "Gemini returned an empty response.")

    # Remove duplicate (PDF, page) pairs while keeping relevance order
    unique_sources = dict.fromkeys(
        (item["metadata"]["source"], item["metadata"]["page"]) for item in results
    )

    return ChatResponse(
        answer=answer,
        sources=[Source(source=s, page=p) for s, p in unique_sources],
    )
