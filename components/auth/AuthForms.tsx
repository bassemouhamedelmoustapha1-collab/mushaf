"use client";

import { useActionState } from "react";
import {
  requestPasswordReset,
  signIn,
  signInWithGoogle,
  signUp,
  updatePassword,
  type AuthState,
} from "../../app/(auth)/actions";

const INPUT =
  "mt-2 w-full rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3 text-[color:var(--fg)] outline-none transition-colors focus:border-[color:var(--accent)]";
const BUTTON =
  "w-full rounded-full bg-[color:var(--brand)] px-6 py-3.5 font-medium text-[color:var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-50";

const initial: AuthState = {};

function Feedback({ state }: { state: AuthState }) {
  if (state.error) {
    return (
      <p role="alert" className="rounded-xl border border-red-300/60 bg-red-50/60 px-4 py-3 text-sm text-red-800 dark:bg-red-950/30 dark:text-red-200">
        {state.error}
      </p>
    );
  }
  if (state.message) {
    return <p role="status" className="rounded-xl border border-[color:var(--border)] px-4 py-3 text-sm text-[color:var(--fg-muted)]">{state.message}</p>;
  }
  return null;
}

function SubmitButton({ label, pending }: { label: string; pending: boolean }) {
  return (
    <button type="submit" disabled={pending} className={BUTTON}>
      {pending ? "Patientez…" : label}
    </button>
  );
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, initial);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="block text-sm font-medium">
        Adresse e-mail
        <input name="email" type="email" autoComplete="email" required className={INPUT} />
      </label>
      <label className="block text-sm font-medium">
        Mot de passe
        <input name="password" type="password" autoComplete="current-password" required className={INPUT} />
      </label>
      <Feedback state={state} />
      <SubmitButton label="Se connecter" pending={pending} />
      <div className="flex justify-between text-sm">
        <a href="/mot-de-passe-oublie" className="text-[color:var(--fg-muted)] hover:text-[color:var(--fg)]">Mot de passe oublié</a>
        <a href="/inscription" className="text-[color:var(--accent)]">Créer un compte</a>
      </div>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, initial);
  return (
    <form action={action} className="space-y-5">
      <label className="block text-sm font-medium">
        Adresse e-mail
        <input name="email" type="email" autoComplete="email" required className={INPUT} />
      </label>
      <label className="block text-sm font-medium">
        Mot de passe (8 caractères minimum)
        <input name="password" type="password" autoComplete="new-password" minLength={8} required className={INPUT} />
      </label>
      <Feedback state={state} />
      <SubmitButton label="Créer mon compte" pending={pending} />
      <p className="text-sm">
        Déjà inscrit ? <a href="/connexion" className="text-[color:var(--accent)]">Se connecter</a>
      </p>
    </form>
  );
}

export function GoogleSignIn() {
  return (
    <form action={signInWithGoogle}>
      <button type="submit" className="w-full rounded-full border border-[color:var(--border)] px-6 py-3.5 font-medium transition-colors hover:border-[color:var(--accent)]">
        Continuer avec Google
      </button>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, initial);
  return (
    <form action={action} className="space-y-5">
      <label className="block text-sm font-medium">
        Adresse e-mail
        <input name="email" type="email" autoComplete="email" required className={INPUT} />
      </label>
      <Feedback state={state} />
      <SubmitButton label="Envoyer le lien" pending={pending} />
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  return (
    <form action={action} className="space-y-5">
      <label className="block text-sm font-medium">
        Nouveau mot de passe (8 caractères minimum)
        <input name="password" type="password" autoComplete="new-password" minLength={8} required className={INPUT} />
      </label>
      <Feedback state={state} />
      <SubmitButton label="Enregistrer" pending={pending} />
    </form>
  );
}
