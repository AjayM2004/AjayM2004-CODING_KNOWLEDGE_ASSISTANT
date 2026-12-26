"""API endpoints."""

import logging

from fastapi import APIRouter, HTTPException, Request
from google.genai import errors as genai_errors

from api.config import TOP_K
from api.schemas import ChatRequest, ChatResponse, HealthResponse, Source

logger = logging.getLogger("uvicorn.error")
router = APIRouter()


@router.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(status="ok", message="API is running")


# A plain "def" endpoint runs in a thread pool, so blocking calls
# do not freeze the server.
@router.post("/api/chat", response_model=ChatResponse)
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
