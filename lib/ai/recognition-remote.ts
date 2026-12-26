import { recognitionFailure, type RecognitionErrorKind } from "./errors";
import { notConfiguredRecognition, type RecognitionAdapter, type RecognitionOutcome } from "./providers";

/**
 * Client for the recognition service (FastAPI, phase 8). The service runs the
 * speech model; this adapter only sends the audio and maps every failure to a
 * kind. It returns a transcript, never a score: scoring is a separate step.
 *
 * Contract: POST {baseUrl}/v1/recognize, multipart fields `audio` (file) and
 * `expected` (text). Response 200: JSON { "transcript": string }.
 */

export interface RemoteOptions {
  baseUrl: string;
  /** Shared secret sent as X-Reco-Token; must match RECO_TOKEN on the service. */
  token?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

/** Maps an HTTP status from the service to a recognition error kind. */
export function classifyRecognitionStatus(status: number): RecognitionErrorKind {
  if (status === 415 || status === 422) return "audio_unreadable";
  return "service_unavailable";
}

export function createRemoteRecognition(options: RemoteOptions): RecognitionAdapter {
  const fetchImpl = options.fetchImpl ?? fetch;
  // The first request after a restart downloads and loads the model: allow up to 2 minutes.
  const timeoutMs = options.timeoutMs ?? 120000;
  const url = `${options.baseUrl.replace(/\/+$/, "")}/v1/recognize`;

  return {
    async recognize(audio, expectedText): Promise<RecognitionOutcome> {
      const form = new FormData();
      form.append("audio", new Blob([audio], { type: "application/octet-stream" }), "recitation");
      form.append("expected", expectedText);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const headers: Record<string, string> = options.token ? { "X-Reco-Token": options.token } : {};
        const res = await fetchImpl(url, { method: "POST", body: form, headers, signal: controller.signal });
        if (!res.ok) return recognitionFailure(classifyRecognitionStatus(res.status));

        const data = (await res.json()) as { transcript?: unknown };
        if (typeof data.transcript !== "string") return recognitionFailure("service_unavailable");
        if (data.transcript.trim().length === 0) return recognitionFailure("no_speech");
        return { ok: true, transcript: data.transcript };
      } catch {
        // Network failure, timeout or invalid JSON: the service cannot be trusted right now.
        return recognitionFailure("service_unavailable");
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

/** Uses the remote service when RECOGNITION_URL is set; otherwise the honest "not configured" adapter. */
export function recognitionFromEnv(env: Record<string, string | undefined>): RecognitionAdapter {
  const baseUrl = env.RECOGNITION_URL?.trim();
  if (!baseUrl) return notConfiguredRecognition;
  return createRemoteRecognition({ baseUrl, token: env.RECOGNITION_TOKEN?.trim() || undefined });
}
