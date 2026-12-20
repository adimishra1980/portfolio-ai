from fastapi import FastAPI

app = FastAPI(
    title="Portfolio AI",
    description="An AI assistant that answers questions about Aditya Mishra.",
    version="0.1.0",
)


@app.get("/")
async def root():
    return {"message": "Portfolio AI is running!"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}