from pathlib import Path

from contextlib import asynccontextmanager

from fastapi import FastAPI
from groq import AsyncGroq
from fastapi.middleware.cors import CORSMiddleware

from portfolio_ai.api.routes.chat import router as chat_router
from portfolio_ai.core.config import get_settings


PROFILE_PATH = Path(__file__).parent / "data" / "profile.md"


def load_profile() -> str:
    if not PROFILE_PATH.is_file():
        raise FileNotFoundError(
            f"Candidate profile not found: {PROFILE_PATH}"
        )

    profile = PROFILE_PATH.read_text(encoding="utf-8").strip()

    if not profile:
        raise ValueError("Candidate profile cannot be empty.")

    return profile

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    profile = load_profile()


    async with AsyncGroq(
        api_key=settings.groq_api_key.get_secret_value(),
    ) as groq_client:
        app.state.groq_client = groq_client
        app.state.groq_model = settings.groq_model
        app.state.profile_context = profile

        yield


app = FastAPI(
    title="Portfolio AI",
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


@app.get("/health")
async def health_check():
    return {"status": "healthy"}