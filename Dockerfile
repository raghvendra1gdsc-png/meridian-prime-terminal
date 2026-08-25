# ==========================================================
# QuantTrack Bloomberg Terminal X - Production Dockerfile
# Institutional Financial Intelligence Platform
# ==========================================================

FROM python:3.11-slim AS base

# Prevent Python from writing .pyc files and enable unbuffered logging
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=3000 \
    ENVIRONMENT=production

WORKDIR /app

# Install system dependencies (curl for health check probe)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python package dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source and assets
COPY . .

# Ensure data directory exists with write permissions for SQLite cache
RUN mkdir -p data && chmod -R 777 data

# Create non-root user for security compliance
RUN useradd -m -u 1000 terminaluser && \
    chown -R terminaluser:terminaluser /app

USER terminaluser

# Expose production port
EXPOSE 3000

# Container healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:${PORT}/api/health || exit 1

# Start FastAPI / Uvicorn institutional terminal server (dynamically binds to cloud host PORT)
CMD ["sh", "-c", "uvicorn src.main:app --host 0.0.0.0 --port ${PORT:-3000}"]
