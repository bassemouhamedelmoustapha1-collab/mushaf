# Service de reconnaissance MUSHAF

Service FastAPI qui transcrit les récitations. Il renvoie une transcription, jamais une note.

## Modèle

Par défaut : `AsemBadr/whisper-small-final-v3` (licence `apache-2.0`, base `openai/whisper-small`).

- Le WER de 3,3 % est **auto-déclaré** par les auteurs. Mesurez-le sur vos enregistrements avant la production.
- Changez le modèle sans toucher au code avec la variable `RECO_MODEL`.

## Lancer les tests (sans télécharger le modèle)

```powershell
cd reco-service
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt pytest httpx
.\.venv\Scripts\python.exe -m pytest -q
```

## Lancer le service avec le vrai modèle

Prérequis : `ffmpeg` installé sur la machine (il décode les fichiers audio).

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-model.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --port 8000
```

La première requête télécharge le modèle, ce qui peut prendre plusieurs minutes.

## Contrat

`POST /v1/recognize` en multipart : `audio` (fichier), `expected` (texte, optionnel, 1000 caractères max).

| Réponse | Sens |
|---|---|
| 200 `{"transcript": "..."}` | Transcription. Vide si aucune parole. |
| 413 | Fichier de plus de 10 Mo |
| 415 | Audio illisible |
| 422 | Aucun audio, ou `expected` trop long |
| 503 | Modèle indisponible |

`GET /health` répond `{"status": "ok"}`.

## Brancher l'application

Dans `mushaf/.env.local` :

```
RECOGNITION_URL=http://localhost:8000
```

Sans cette variable, l'application affiche « analyse vocale non activée » et n'invente aucun résultat.
