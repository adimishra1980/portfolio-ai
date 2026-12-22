
import asyncio
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from groq import AsyncGroq

from portfolio_ai.api.routes.chat import router as chat_router
from portfolio_ai.core.config import get_settings
from portfolio_ai.core.rate_limit import InMemoryChatRateLimiter


settings = get_settings()

PROFILE_PATH = Path(__file__).parent / "data" / "profile.md"


def load_profile() -> str:
    if not PROFILE_PATH.is_file():
        raise FileNotFoundError(
            f"Candidate profile not found: {PROFILE_PATH}"
        )

    profile = PROFILE_PATH.read_text(
        encoding="utf-8"
    ).strip()

    if not profile:
        raise ValueError("Candidate profile cannot be empty.")

    return profile


@asynccontextmanager
async def lifespan(app: FastAPI):
    profile = load_profile()

    app.state.chat_semaphore = asyncio.Semaphore(5)
    app.state.chat_rate_limiter = InMemoryChatRateLimiter()

    async with AsyncGroq(
        api_key=settings.groq_api_key.get_secret_value(),
        timeout=60.0,
        max_retries=1,
    ) as groq_client:

        app.state.groq_client = groq_client
        app.state.groq_model = settings.groq_model
        app.state.profile_context = profile

        yield


app = FastAPI(
    title=settings.app_name,
    description="An AI assistant that answers questions about Aditya Mishra.",
    version="0.1.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


app.include_router(chat_router)


@app.get("/")
async def root():
    return {"message": "Portfolio AI is running!"}


@app.get("/health/live")
async def liveness():
    return {"status": "alive"}


@app.get("/health/ready")
async def readiness(request: Request):
    app_state = request.app.state

    required_resources = (
        "groq_client",
        "groq_model",
        "profile_context",
        "chat_semaphore",
        "chat_rate_limiter",
    )

    is_ready = all(
        getattr(app_state, resource, None) is not None
        for resource in required_resources
    )

    if not is_ready:
        raise HTTPException(
            status_code=503,
            detail="Application is not ready.",
        )

    return {"status": "ready"}


@app.get("/health")
async def health(request: Request):
    return await readiness(request)
