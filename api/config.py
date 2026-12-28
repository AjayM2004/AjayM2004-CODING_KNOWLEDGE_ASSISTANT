# """Settings used across the API."""

# import os
# from pathlib import Path

# from dotenv import load_dotenv

# # Project root: the folder that contains main.py
# BASE_DIR = Path(__file__).resolve().parent.parent
# PDF_DIR = BASE_DIR / "data" / "dsa_pdfs"
# VECTOR_DB_DIR = BASE_DIR / "data" / "vector_db"
# TOP_K = 5

# load_dotenv(BASE_DIR / ".env")

# # Comma-separated list of React frontend origins
# ALLOWED_ORIGINS = [
#     origin.strip()
#     for origin in os.getenv(
#         "ALLOWED_ORIGINS",
#         "http://localhost:5173,http://127.0.0.1:5173,"
#         "http://localhost:3000,http://127.0.0.1:3000",
#     ).split(",")
#     if origin.strip()
# ]
"""Settings used across the API."""

import os
from pathlib import Path

from dotenv import load_dotenv

# Project root: the folder that contains main.py
BASE_DIR = Path(__file__).resolve().parent.parent
PDF_DIR = BASE_DIR / "data" / "dsa_pdfs"
VECTOR_DB_DIR = BASE_DIR / "data" / "vector_db"
TOP_K = 5

load_dotenv(BASE_DIR / ".env")

# Largest PDF that can be uploaded (override with MAX_UPLOAD_MB in .env)
MAX_UPLOAD_MB = int(os.getenv("MAX_UPLOAD_MB", "20"))
MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024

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