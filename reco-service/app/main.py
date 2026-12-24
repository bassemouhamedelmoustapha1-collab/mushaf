"""MUSHAF recognition service.

Contract (used by lib/ai/recognition-remote.ts in the web app):

  POST /v1/recognize   multipart: audio (file), expected (text, optional)
    200 {"transcript": "..."}   empty string when no speech was found
    413                         audio larger than the limit
    415                         audio cannot be decoded
    422                         no audio sent
    503                         model unavailable

  The service returns a transcript only. It never returns a score: scoring
  is a separate, reviewed step.
"""

from __future__ import annotations

import hmac
import os
from typing import Optional

from fastapi import FastAPI, File, Form, Header, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse

from .recognizer import AudioUnreadable, ModelUnavailable, Recognizer, WhisperRecognizer

MAX_AUDIO_BYTES = 10 * 1024 * 1024
MAX_EXPECTED_CHARS = 1000


def create_app(recognizer: Optional[Recognizer] = None) -> FastAPI:
    app = FastAPI(title="MUSHAF recognition", version="1.0.0")
    # Tests inject a fake; production loads the Whisper model on first request.
    state = {"recognizer": recognizer}

    def get_recognizer() -> Recognizer:
        if state["recognizer"] is None:
            state["recognizer"] = WhisperRecognizer()
        return state["recognizer"]  # type: ignore[return-value]

    @app.get("/health")
    def health() -> dict:
        return {"status": "ok"}

    # Shared secret: when RECO_TOKEN is set, every request must send it in X-Reco-Token.
    # Without it, anyone on the internet could run the model at your expense.
    token = os.environ.get("RECO_TOKEN", "")

    @app.post("/v1/recognize")
    async def recognize(
        audio: UploadFile = File(...),
        expected: str = Form(""),
        x_reco_token: Optional[str] = Header(None),
    ) -> JSONResponse:
        if token and not hmac.compare_digest(x_reco_token or "", token):
            return JSONResponse({"error": "unauthorized"}, status_code=401)
        if len(expected) > MAX_EXPECTED_CHARS:
            return JSONResponse({"error": "expected_too_long"}, status_code=422)

        data = await audio.read(MAX_AUDIO_BYTES + 1)
        if len(data) > MAX_AUDIO_BYTES:
            return JSONResponse({"error": "audio_too_large"}, status_code=413)
        if not data:
            return JSONResponse({"error": "no_audio"}, status_code=422)

        try:
            rec = get_recognizer()
            text = await run_in_threadpool(rec.transcribe, data)
        except AudioUnreadable:
            return JSONResponse({"error": "audio_unreadable"}, status_code=415)
        except ModelUnavailable:
            return JSONResponse({"error": "model_unavailable"}, status_code=503)

        return JSONResponse({"transcript": text})

    return app


app = create_app()
