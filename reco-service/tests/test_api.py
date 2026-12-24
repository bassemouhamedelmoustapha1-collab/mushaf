from fastapi.testclient import TestClient

from app.main import MAX_AUDIO_BYTES, create_app
from app.recognizer import AudioUnreadable, ModelUnavailable


class FakeRecognizer:
    def __init__(self, result: str = "", error: Exception | None = None) -> None:
        self.result = result
        self.error = error
        self.seen: list[bytes] = []

    def transcribe(self, data: bytes) -> str:
        self.seen.append(data)
        if self.error:
            raise self.error
        return self.result


def client_with(rec: FakeRecognizer) -> TestClient:
    return TestClient(create_app(rec))


def post(client: TestClient, audio: bytes, expected: str = "") -> object:
    return client.post(
        "/v1/recognize",
        files={"audio": ("recitation", audio, "application/octet-stream")},
        data={"expected": expected},
    )


def test_health() -> None:
    assert client_with(FakeRecognizer()).get("/health").json() == {"status": "ok"}


def test_returns_transcript_and_no_score() -> None:
    rec = FakeRecognizer(result="بسم الله")
    res = post(client_with(rec), b"RIFFfake")
    assert res.status_code == 200
    body = res.json()
    assert body == {"transcript": "بسم الله"}
    assert "score" not in body


def test_empty_transcript_means_no_speech() -> None:
    res = post(client_with(FakeRecognizer(result="")), b"RIFFfake")
    assert res.status_code == 200
    assert res.json() == {"transcript": ""}


def test_undecodable_audio_is_415() -> None:
    rec = FakeRecognizer(error=AudioUnreadable("bad container"))
    assert post(client_with(rec), b"not audio").status_code == 415


def test_model_failure_is_503() -> None:
    rec = FakeRecognizer(error=ModelUnavailable("no weights"))
    assert post(client_with(rec), b"RIFFfake").status_code == 503


def test_empty_upload_is_422() -> None:
    assert post(client_with(FakeRecognizer()), b"").status_code == 422


def test_oversized_upload_is_413() -> None:
    big = b"x" * (MAX_AUDIO_BYTES + 1)
    res = post(client_with(FakeRecognizer()), big)
    assert res.status_code == 413


def test_overlong_expected_text_is_422() -> None:
    res = post(client_with(FakeRecognizer()), b"RIFFfake", expected="ب" * 1001)
    assert res.status_code == 422


def test_audio_is_passed_to_the_recognizer() -> None:
    rec = FakeRecognizer(result="ok")
    post(client_with(rec), b"RIFFdata")
    assert rec.seen == [b"RIFFdata"]


def test_token_required_when_configured(monkeypatch) -> None:
    monkeypatch.setenv("RECO_TOKEN", "secret-token")
    rec = FakeRecognizer(result="ok")
    client = client_with(rec)
    missing = post(client, b"audio")
    assert missing.status_code == 401
    wrong = client.post(
        "/v1/recognize",
        files={"audio": ("r", b"audio", "application/octet-stream")},
        headers={"X-Reco-Token": "nope"},
    )
    assert wrong.status_code == 401
    assert rec.seen == []
    right = client.post(
        "/v1/recognize",
        files={"audio": ("r", b"audio", "application/octet-stream")},
        headers={"X-Reco-Token": "secret-token"},
    )
    assert right.status_code == 200


def test_no_token_needed_when_not_configured(monkeypatch) -> None:
    monkeypatch.delenv("RECO_TOKEN", raising=False)
    assert post(client_with(FakeRecognizer(result="x")), b"audio").status_code == 200
