import { describe, expect, it } from "vitest";
import { classifyRecognitionStatus, createRemoteRecognition, recognitionFromEnv } from "./recognition-remote";
import { notConfiguredRecognition } from "./providers";

function fakeFetch(handler: (url: string, init: RequestInit) => Response | Promise<Response>): typeof fetch {
  return (async (input: RequestInfo | URL, init?: RequestInit) => handler(String(input), init ?? {})) as typeof fetch;
}

const audio = new ArrayBuffer(16);

describe("classifyRecognitionStatus", () => {
  it("flags unreadable audio separately from service failures", () => {
    expect(classifyRecognitionStatus(415)).toBe("audio_unreadable");
    expect(classifyRecognitionStatus(422)).toBe("audio_unreadable");
    expect(classifyRecognitionStatus(500)).toBe("service_unavailable");
    expect(classifyRecognitionStatus(503)).toBe("service_unavailable");
  });
});

describe("createRemoteRecognition", () => {
  it("returns the transcript on success and posts to the v1 endpoint", async () => {
    let calledUrl = "";
    const adapter = createRemoteRecognition({
      baseUrl: "https://reco.example/",
      fetchImpl: fakeFetch((url) => {
        calledUrl = url;
        return new Response(JSON.stringify({ transcript: "بسم الله" }), { status: 200 });
      }),
    });
    const res = await adapter.recognize(audio, "بسم الله");
    expect(calledUrl).toBe("https://reco.example/v1/recognize");
    expect(res).toEqual({ ok: true, transcript: "بسم الله" });
  });

  it("reports no_speech for an empty transcript", async () => {
    const adapter = createRemoteRecognition({
      baseUrl: "https://reco.example",
      fetchImpl: fakeFetch(() => new Response(JSON.stringify({ transcript: "   " }), { status: 200 })),
    });
    const res = await adapter.recognize(audio, "");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("no_speech");
  });

  it("maps an HTTP error to its kind", async () => {
    const adapter = createRemoteRecognition({
      baseUrl: "https://reco.example",
      fetchImpl: fakeFetch(() => new Response("", { status: 422 })),
    });
    const res = await adapter.recognize(audio, "");
    if (!res.ok) expect(res.kind).toBe("audio_unreadable");
  });

  it("treats a network failure as service_unavailable and never returns a transcript", async () => {
    const adapter = createRemoteRecognition({
      baseUrl: "https://reco.example",
      fetchImpl: fakeFetch(() => {
        throw new TypeError("network down");
      }),
    });
    const res = await adapter.recognize(audio, "");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.kind).toBe("service_unavailable");
  });

  it("treats a malformed response as service_unavailable", async () => {
    const adapter = createRemoteRecognition({
      baseUrl: "https://reco.example",
      fetchImpl: fakeFetch(() => new Response(JSON.stringify({ score: 99 }), { status: 200 })),
    });
    const res = await adapter.recognize(audio, "");
    if (!res.ok) expect(res.kind).toBe("service_unavailable");
  });
});

describe("recognitionFromEnv", () => {
  it("is not configured when RECOGNITION_URL is absent", async () => {
    expect(recognitionFromEnv({})).toBe(notConfiguredRecognition);
    expect(recognitionFromEnv({ RECOGNITION_URL: "  " })).toBe(notConfiguredRecognition);
  });

  it("uses the remote adapter when RECOGNITION_URL is set", () => {
    expect(recognitionFromEnv({ RECOGNITION_URL: "https://reco.example" })).not.toBe(notConfiguredRecognition);
  });
});
