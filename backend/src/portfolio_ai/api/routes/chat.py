
from typing import Literal

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field, field_validator

from portfolio_ai.services.chat_service import stream_chat_response


router = APIRouter(prefix="/api", tags=["chat"])


class ChatTurn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)

    @field_validator("content")
    @classmethod
    def validate_content(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Message cannot be empty.")

        return value


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str = Field(min_length=1, max_length=4000)
    history: list[ChatTurn] = Field(
        default_factory=list,
        max_length=20,
    )

    @field_validator("message")
    @classmethod
    def validate_message(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Message cannot be empty.")

        return value


@router.post("/chat")
async def chat(request: Request, payload: ChatRequest):

    messages = [
        {
            "role": "system",
            "content": (
                "You are a professional and helpful AI assistant. "
                "Keep responses clear and concise. "
                "Candidate-specific profile information will be "
                "added in the next implementation step. "
                "Do not invent facts about the candidate."
            ),
        }
    ]

    messages.extend(
        turn.model_dump()
        for turn in payload.history
    )

    messages.append(
        {
            "role": "user",
            "content": payload.message,
        }
    )

    groq_client = request.app.state.groq_client
    groq_model = request.app.state.groq_model

    return StreamingResponse(
        stream_chat_response(
            client=groq_client,
            model=groq_model,
            messages=messages,
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )
