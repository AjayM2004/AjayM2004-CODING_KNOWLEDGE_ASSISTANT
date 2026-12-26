"""Entry point: creates the FastAPI app."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.config import ALLOWED_ORIGINS
from api.routes import router
from api.startup import lifespan

app = FastAPI(title="DSA Knowledge Assistant API", lifespan=lifespan)

# Lets the React frontend call this API from the browser
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(router)
