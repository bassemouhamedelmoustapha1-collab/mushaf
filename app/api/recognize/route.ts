import { NextResponse } from "next/server";
import { recognitionFailure } from "../../../lib/ai/errors";
import { recognitionFromEnv } from "../../../lib/ai/recognition-remote";
import { createClient } from "../../../lib/supabase/server";

// Same limit as the recognition service (reco-service): 10 MiB.
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

/**
 * Receives one recording from a signed-in user and passes it to the recognition
 * service. The service decides the transcript; this route never scores a recitation.
 * Always answers with a RecognitionOutcome, so the client shows the real reason.
 */
export async function POST(request: Request) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return NextResponse.json(recognitionFailure("not_configured"), { status: 503 });
  }

  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return NextResponse.json(
      { ok: false, kind: "unauthorized", message: "Connectez-vous pour utiliser l'analyse vocale." },
      { status: 401 },
    );
  }

  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(recognitionFailure("audio_unreadable"), { status: 422 });
  }

  // The recognition service does not use the expected text for its transcript,
  // so it is sent empty (it limits that field to 1000 characters).
  const outcome = await recognitionFromEnv(process.env).recognize(await audio.arrayBuffer(), "");
  return NextResponse.json(outcome);
}
