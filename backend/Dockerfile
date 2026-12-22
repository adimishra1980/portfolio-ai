
# Use Python 3.12
FROM python:3.11-slim

# Install uv from the official image
COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

# Python and uv configuration
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv

# Application directory
WORKDIR /app

# Copy dependency files first for better Docker layer caching
COPY pyproject.toml uv.lock ./

# Install production dependencies without installing the project itself
RUN uv sync --frozen --no-install-project --no-dev

# Copy application source code
COPY src ./src

# Our project uses the src layout
ENV PYTHONPATH=/app/src

# Make virtual environment executables available
ENV PATH="/opt/venv/bin:$PATH"

# Create a non-root user
RUN useradd --create-home --uid 10001 appuser

USER appuser

# Cloud Run uses port 8080 by default
EXPOSE 8080

# Start FastAPI using the port provided by the hosting platform
CMD ["sh", "-c", "exec uvicorn portfolio_ai.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
