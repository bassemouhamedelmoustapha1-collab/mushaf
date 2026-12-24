# MUSHAF recognition service. Built and run by Render (see reco-service/README.md).
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    HF_HOME=/tmp/huggingface

# ffmpeg decodes the browser recordings (webm/ogg/m4a).
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /srv

# CPU-only torch: much smaller than the default CUDA build.
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu

COPY requirements.txt requirements-model.txt ./
RUN pip install --no-cache-dir -r requirements-model.txt

COPY app ./app

# Render provides PORT; 10000 is its default.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}"]
