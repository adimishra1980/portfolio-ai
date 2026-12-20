
from contextlib import asynccontextmanager

from fastapi import FastAPI
from groq import AsyncGroq

from portfolio_ai.api.routes.chat import router as chat_router
from portfolio_ai.core.config import get_settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()

    async with AsyncGroq(
        api_key=settings.groq_api_key.get_secret_value(),
    ) as groq_client:
        app.state.groq_client = groq_client
        app.state.groq_model = settings.groq_model

        yield


app = FastAPI(
    title="Portfolio AI",
    description="An AI assistant that answers questions about Aditya Mishra.",
    version="0.1.0",
    lifespan=lifespan,
)


app.include_router(chat_router)


@app.get("/")
async def root():
    return {"message": "Portfolio AI is running!"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}
