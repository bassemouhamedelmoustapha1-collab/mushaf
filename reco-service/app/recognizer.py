"""Speech recognition for recitations.

The model is loaded lazily on first use, so the API starts even when the
heavy dependencies (transformers, torch) are not installed. Errors are
separated so the API can answer with the right status:

- AudioUnreadable  -> 415, the recording cannot be decoded
- NoSpeech         -> 200 with an empty transcript (the client reports no_speech)
- ModelUnavailable -> 503, the model is missing or failed to run
"""

from __future__ import annotations

import os
from typing import Protocol


class AudioUnreadable(Exception):
    """The uploaded bytes are not a decodable audio file."""


class ModelUnavailable(Exception):
    """The model or its runtime is not available."""


class Recognizer(Protocol):
    def transcribe(self, data: bytes) -> str:
        """Returns the recognised text. Returns "" when there is no speech."""
        ...


DEFAULT_MODEL_ID = "AsemBadr/whisper-small-final-v3"


class WhisperRecognizer:
    """Whisper-based recognizer, Arabic, transcription task.

    Model id is read from RECO_MODEL so it can be swapped after evaluation
    without a code change. Licence of the default model: apache-2.0.
    """

    def __init__(self, model_id: str | None = None) -> None:
        self.model_id = model_id or os.environ.get("RECO_MODEL", DEFAULT_MODEL_ID)
        self._pipe = None

    def _load(self) -> None:
        if self._pipe is not None:
            return
        try:
            from transformers import pipeline
        except ImportError as exc:
            raise ModelUnavailable("transformers is not installed") from exc
        try:
            self._pipe = pipeline(
                "automatic-speech-recognition",
                model=self.model_id,
                generate_kwargs={"language": "arabic", "task": "transcribe"},
            )
        except Exception as exc:  # download or weights problem
            raise ModelUnavailable(f"cannot load {self.model_id}") from exc

    def transcribe(self, data: bytes) -> str:
        self._load()
        try:
            out = self._pipe(data)  # type: ignore[misc]
        except ValueError as exc:
            # Decoding failures surface as ValueError from the audio reader.
            raise AudioUnreadable(str(exc)) from exc
        except Exception as exc:
            raise ModelUnavailable("inference failed") from exc
        text = out.get("text", "") if isinstance(out, dict) else ""
        return text.strip()
