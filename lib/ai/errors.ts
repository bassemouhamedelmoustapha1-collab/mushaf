/**
 * Error taxonomy for the AI tutor and voice recognition (phase 8).
 * Kinds are kept apart on purpose: a missing service is not a bad recitation,
 * and a rate limit is not a wrong answer. The UI shows each one differently.
 */

/** Errors from the tutor (LLM) service. */
export type TutorErrorKind =
  | "not_configured" // no provider or key: the feature is off
  | "invalid_input" // the question was empty or too long
  | "rate_limited" // the provider asked us to slow down
  | "provider_error"; // the provider failed or returned something unusable

/** Errors from the voice recognition service. */
export type RecognitionErrorKind =
  | "not_configured" // no recognition service: the feature is off
  | "audio_unreadable" // the recording could not be decoded
  | "no_speech" // the recording holds no recitation
  | "service_unavailable"; // the service failed; try again later

export interface AiFailure<K extends string> {
  ok: false;
  kind: K;
  /** Short, user-facing French message. Never invent a score in it. */
  message: string;
}

export const TUTOR_MESSAGES: Record<TutorErrorKind, string> = {
  not_configured: "Le Professeur IA n'est pas encore activé sur ce service.",
  invalid_input: "Votre question est vide ou trop longue.",
  rate_limited: "Trop de demandes en peu de temps. Réessayez dans un instant.",
  provider_error: "Le Professeur IA n'a pas pu répondre. Réessayez plus tard.",
};

export const RECOGNITION_MESSAGES: Record<RecognitionErrorKind, string> = {
  not_configured: "L'analyse vocale n'est pas encore activée. Aucun résultat n'est affiché.",
  audio_unreadable: "Cet enregistrement ne peut pas être lu. Essayez un autre format.",
  no_speech: "Aucune récitation détectée dans cet enregistrement.",
  service_unavailable: "L'analyse vocale est indisponible pour le moment.",
};

/**
 * Maps an HTTP status from a provider to a tutor error kind.
 * 401/403 mean the key is wrong or missing, so the feature is treated as not configured.
 */
export function classifyTutorStatus(status: number): TutorErrorKind {
  if (status === 401 || status === 403) return "not_configured";
  if (status === 400 || status === 413 || status === 422) return "invalid_input";
  if (status === 429) return "rate_limited";
  return "provider_error";
}

export function tutorFailure(kind: TutorErrorKind): AiFailure<TutorErrorKind> {
  return { ok: false, kind, message: TUTOR_MESSAGES[kind] };
}

export function recognitionFailure(kind: RecognitionErrorKind): AiFailure<RecognitionErrorKind> {
  return { ok: false, kind, message: RECOGNITION_MESSAGES[kind] };
}
