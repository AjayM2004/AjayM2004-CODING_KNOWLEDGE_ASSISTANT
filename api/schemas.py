# """Request and response models."""

# from pydantic import BaseModel, Field, field_validator


# class HealthResponse(BaseModel):
#     status: str
#     message: str


# class ChatRequest(BaseModel):
#     question: str = Field(
#         ..., max_length=2000, examples=["Explain House Robber II"]
#     )

#     @field_validator("question")
#     @classmethod
#     def question_must_not_be_blank(cls, value: str) -> str:
#         value = value.strip()
#         if not value:
#             raise ValueError("Question must not be empty.")
#         return value


# class Source(BaseModel):
#     source: str
#     page: int


# class ChatResponse(BaseModel):
#     answer: str
#     sources: list[Source]
"""Request and response models."""

from pydantic import BaseModel, Field, field_validator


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


class UploadResponse(BaseModel):
    message: str
    filename: str
    chunks_added: int


class DocumentInfo(BaseModel):
    filename: str
    size_bytes: int
    chunks: int


class DocumentListResponse(BaseModel):
    documents: list[DocumentInfo]


class DeleteResponse(BaseModel):
    message: str
    filename: str
    chunks_deleted: int