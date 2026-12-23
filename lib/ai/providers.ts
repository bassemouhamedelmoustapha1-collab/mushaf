import { recognitionFailure, tutorFailure, type AiFailure, type RecognitionErrorKind, type TutorErrorKind } from "./errors";
import type { RetrievedPassage } from "./retrieval";

/**
 * Adapter interfaces for the AI features. Each real provider implements one of
 * these. Until a provider is chosen and configured, the "not configured"
 * implementations answer with an honest failure: nothing is simulated.
 */

export interface TutorAnswer {
  ok: true;
  text: string;
  /** Lesson ids the answer relies on. Empty answers are not allowed. */
  sources: string[];
}

export type TutorResult = TutorAnswer | AiFailure<TutorErrorKind>;

export interface TutorProvider {
  answer(question: string, context: RetrievedPassage[]): Promise<TutorResult>;
}

export interface RecognitionResult {
  ok: true;
  /** Recognised text only. No score is produced by the adapter layer. */
  transcript: string;
}

export type RecognitionOutcome = RecognitionResult | AiFailure<RecognitionErrorKind>;

export interface RecognitionAdapter {
  recognize(audio: ArrayBuffer, expectedText: string): Promise<RecognitionOutcome>;
}

export const MAX_QUESTION_LENGTH = 800;

/** Checks the question before any provider call, so bad input never costs a request. */
export function validateQuestion(question: string): TutorErrorKind | null {
  const trimmed = question.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_QUESTION_LENGTH) return "invalid_input";
  return null;
}

/** Used until a provider is configured. It always answers "not configured". */
export const notConfiguredTutor: TutorProvider = {
  async answer(question) {
    const invalid = validateQuestion(question);
    if (invalid) return tutorFailure(invalid);
    return tutorFailure("not_configured");
  },
};

/** Used until a recognition service is configured. It never invents a result. */
export const notConfiguredRecognition: RecognitionAdapter = {
  async recognize() {
    return recognitionFailure("not_configured");
  },
};
