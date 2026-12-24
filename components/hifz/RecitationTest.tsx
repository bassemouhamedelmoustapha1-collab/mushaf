"use client";

import { useMemo, useRef, useState } from "react";
import { RECOGNITION_MESSAGES } from "../../lib/ai/errors";
import type { RecognitionOutcome } from "../../lib/ai/providers";
import { compareRecitation } from "../../lib/quran/compare";
import type { PageVerse } from "../../lib/quran/page";
import { saveRecitationTest } from "../../app/memorisation/test/actions";

interface Props {
  page: number;
  verses: PageVerse[];
  recognitionAvailable: boolean;
}

type Phase = "idle" | "recording" | "sending" | "done";

export function RecitationTest({ page, verses, recognitionAvailable }: Props) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const comparison = useMemo(
    () => (transcript === null ? null : compareRecitation(verses, transcript)),
    [transcript, verses],
  );

  // Verses that still have words not found in the recitation.
  const versesToReview = useMemo(() => {
    if (!comparison) return [];
    const counts = new Map<number, number>();
    for (const check of comparison.checks) {
      if (!check.found) counts.set(check.verseIndex, (counts.get(check.verseIndex) ?? 0) + 1);
    }
    return [...counts.entries()].map(([index, missing]) => {
      const verse = verses[index];
      return { index, missing, label: verse ? `${verse.surahName} ${verse.surah}:${verse.verse}` : "" };
    });
  }, [comparison, verses]);

  async function start() {
    setError(null);
    setTranscript(null);
    setSaveMessage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        void send(new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" }));
      };
      recorder.start();
      recorderRef.current = recorder;
      setPhase("recording");
    } catch {
      setError("Accès au microphone refusé ou indisponible.");
    }
  }

  function stop() {
    recorderRef.current?.stop();
    setPhase("sending");
  }

  async function send(blob: Blob) {
    const form = new FormData();
    form.append("audio", blob, "recitation.webm");
    try {
      const res = await fetch("/api/recognize", { method: "POST", body: form });
      const outcome = (await res.json()) as RecognitionOutcome | { ok: false; message: string };
      if (outcome.ok) {
        setTranscript(outcome.transcript);
        const saved = await saveRecitationTest(page, outcome.transcript);
        setSaveMessage(saved.ok ? "Résultat enregistré dans votre suivi." : saved.message);
      } else {
        setError(outcome.message);
      }
    } catch {
      setError(RECOGNITION_MESSAGES.service_unavailable);
    }
    setPhase("done");
  }

  const arabicStyle = { fontFamily: "var(--font-quran)" } as const;

  return (
    <section className="space-y-10">
      <article
        lang="ar"
        dir="rtl"
        className="rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-8 text-right leading-[2.4]"
        style={{ ...arabicStyle, fontSize: "1.6rem" }}
      >
        <p className="mb-4 text-sm text-[color:var(--fg-muted)] font-sans" dir="ltr">
          Page {page}
        </p>
        {verses.map((verse) => (
          <span key={`${verse.surah}-${verse.verse}`}>
            {verse.text}{" "}
            <span className="text-sm text-[color:var(--fg-muted)]">﴿{verse.verse}﴾</span>{" "}
          </span>
        ))}
      </article>

      <div className="flex flex-wrap items-center gap-4">
        {phase === "idle" || phase === "done" ? (
          <button
            type="button"
            onClick={start}
            disabled={!recognitionAvailable}
            className="rounded-full bg-[color:var(--brand)] px-6 py-3 font-medium text-white disabled:opacity-50"
          >
            Lire et enregistrer
          </button>
        ) : null}
        {phase === "recording" ? (
          <button
            type="button"
            onClick={stop}
            className="rounded-full bg-[color:var(--brand-strong)] px-6 py-3 font-medium text-white"
          >
            Arrêter l'enregistrement
          </button>
        ) : null}
        {phase === "sending" ? <p className="text-[color:var(--fg-muted)]">Analyse en cours…</p> : null}
        {!recognitionAvailable ? (
          <p className="text-sm text-[color:var(--fg-muted)]">{RECOGNITION_MESSAGES.not_configured}</p>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-2xl border border-[color:var(--border)] p-4 text-sm">
          {error}
        </p>
      ) : null}

      {comparison && transcript !== null ? (
        <section className="space-y-6 rounded-3xl border border-[color:var(--border)] p-8">
          <h2 className="text-xl font-semibold">Résultat de la lecture</h2>
          {saveMessage ? <p className="text-sm text-[color:var(--fg-muted)]">{saveMessage}</p> : null}
          <p className="text-[color:var(--fg-muted)]">
            {comparison.found} mot{comparison.found > 1 ? "s" : ""} retrouvé{comparison.found > 1 ? "s" : ""} sur{" "}
            {comparison.checks.length}. La reconnaissance peut se tromper : vérifiez en réécoutant.
          </p>

          {versesToReview.length === 0 ? (
            <p>Aucun mot manquant sur cette page.</p>
          ) : (
            <div className="space-y-3">
              <h3 className="font-semibold">À revoir</h3>
              <ul className="list-disc space-y-1 pl-5">
                {versesToReview.map((item) => (
                  <li key={item.index}>
                    {item.label} : {item.missing} mot{item.missing > 1 ? "s" : ""} non retrouvé{item.missing > 1 ? "s" : ""}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-[color:var(--fg-muted)]">
                Proposition : revoir ces versets demain, puis les réciter à nouveau. Ce suivi n'est pas encore enregistré.
              </p>
            </div>
          )}

          <div lang="ar" dir="rtl" className="text-right leading-[2.2]" style={{ ...arabicStyle, fontSize: "1.25rem" }}>
            {comparison.checks.map((check, i) => (
              <span
                key={i}
                className={check.found ? "" : "underline decoration-2 underline-offset-4"}
                style={check.found ? undefined : { color: "var(--brand-strong)" }}
              >
                {check.word}{" "}
              </span>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
