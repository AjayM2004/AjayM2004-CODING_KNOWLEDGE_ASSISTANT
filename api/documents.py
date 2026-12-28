"""Endpoints to upload, list and delete the PDFs in the knowledge base.
WARNING: add authentication to upload and delete before deploying publicly.
"""
import logging
import re
import uuid
from pathlib import Path
import pymupdf
# from fastapi import APIRouter, File, HTTPException, Request, Upload
from fastapi import APIRouter, File, HTTPException, Request, UploadFile
from api.config import MAX_UPLOAD_BYTES, MAX_UPLOAD_MB, PDF_DIR
from api.schemas import (
    DeleteResponse,
    DocumentInfo,
    DocumentListResponse,
    UploadResponse,
)
from src.data_loader import load_pdf
logger = logging.getLogger("uvicorn.error")
router = APIRouter(prefix="/api/documents", tags=["documents"])


def safe_filename(raw_name: str) -> str:
    """Drop any folder part and unusual characters from an uploaded name."""
    name = (raw_name or "").replace("\\", "/").split("/")[-1]

    if not name.lower().endswith(".pdf"):
        raise HTTPException(415, "Only .pdf files are accepted.")

    stem = re.sub(r"[^\w .()-]", "_", name[:-4]).strip(" .")[:60].strip(" .")

    if not stem:
        raise HTTPException(400, "Invalid filename.")

    return f"{stem}.pdf"


def save_upload(file: UploadFile, destination: Path) -> None:
    """Copy the upload to disk, stopping if it is too large."""
    size = 0

    with destination.open("wb") as output:
        while block := file.file.read(1024 * 1024):
            size += len(block)

            if size > MAX_UPLOAD_BYTES:
                raise HTTPException(413, f"File exceeds {MAX_UPLOAD_MB} MB.")

            output.write(block)


def validate_pdf(path: Path) -> None:
    with path.open("rb") as handle:
        if b"%PDF-" not in handle.read(1024):
            raise HTTPException(400, "The file is not a valid PDF.")

    try:
        with pymupdf.open(path, filetype="pdf") as pdf:
            locked = bool(pdf.needs_pass)
            pages = pdf.page_count
    except Exception:
        raise HTTPException(400, "The file is not a valid PDF.")

    if locked:
        raise HTTPException(400, "Password-protected PDFs are not supported.")

    if pages == 0:
        raise HTTPException(400, "The PDF has no pages.")


# Plain "def" endpoints run in a thread pool, so embedding does not
# block the event loop.
@router.post("/upload", response_model=UploadResponse, status_code=201)
def upload_document(request: Request, file: UploadFile = File(...)):
    state = request.app.state
    filename = safe_filename(file.filename)

    with state.documents_lock:
        final_path = PDF_DIR / filename

        # Case-insensitive, because Windows and macOS treat A.pdf as a.pdf
        if any(p.name.lower() == filename.lower() for p in PDF_DIR.iterdir()):
            raise HTTPException(409, "A document with this name already exists.")

        # ".part" keeps the unfinished file out of the list and of ingestion
        temp_path = PDF_DIR / f".upload-{uuid.uuid4().hex}.part"
        vectors_started = False

        try:
            save_upload(file, temp_path)
            validate_pdf(temp_path)

            pages = load_pdf(temp_path, source_name=filename)
            chunks = state.embedding_pipeline.chunk_documents(pages)

            if not chunks:
                raise HTTPException(
                    422, "No text found. Scanned PDFs need OCR first."
                )

            embeddings = state.embedding_pipeline.embed_documents(
                [chunk["text"] for chunk in chunks]
            )

            vectors_started = True
            # Clears leftovers if the server was killed during an earlier upload
            state.vectorstore.delete_document(filename)
            state.vectorstore.add_document(filename, chunks, embeddings)

            temp_path.rename(final_path)

        except HTTPException:
            raise
        except Exception:
            logger.exception("Ingestion failed for %s", filename)

            if vectors_started:
                try:
                    state.vectorstore.delete_document(filename)
                except Exception:
                    logger.exception("Vector cleanup failed for %s", filename)

            raise HTTPException(500, "Failed to process the document.")
        finally:
            temp_path.unlink(missing_ok=True)

    return UploadResponse(
        message="Document uploaded and indexed.",
        filename=filename,
        chunks_added=len(chunks),
    )


@router.get("", response_model=DocumentListResponse)
def list_documents(request: Request):
    state = request.app.state

    try:
        with state.documents_lock:
            documents = [
                DocumentInfo(
                    filename=path.name,
                    size_bytes=path.stat().st_size,
                    chunks=state.vectorstore.count_document(path.name),
                )
                for path in sorted(PDF_DIR.glob("*.pdf"))
            ]
    except Exception:
        logger.exception("Listing documents failed")
        raise HTTPException(500, "Failed to list documents.")

    return DocumentListResponse(documents=documents)


@router.delete("/{filename}", response_model=DeleteResponse)
def delete_document(filename: str, request: Request):
    state = request.app.state

    if "/" in filename or "\\" in filename or not filename.lower().endswith(".pdf"):
        raise HTTPException(400, "Invalid filename.")

    with state.documents_lock:
        # Only a file that is really inside the PDF folder can match
        path = next(
            (p for p in PDF_DIR.glob("*.pdf") if p.name == filename), None
        )

        if path is None:
            raise HTTPException(404, "Document not found.")

        try:
            # Vectors first: if this fails, the file stays and you can retry
            deleted = state.vectorstore.delete_document(path.name)
            path.unlink()
        except Exception:
            logger.exception("Delete failed for %s", filename)
            raise HTTPException(500, "Failed to delete the document.")

    return DeleteResponse(
        message="Document deleted.",
        filename=filename,
        chunks_deleted=deleted,
    )