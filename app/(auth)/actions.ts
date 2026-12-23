"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { safeInternalPath } from "../../lib/auth/paths";
import { createClient } from "../../lib/supabase/server";

export interface AuthState {
  error?: string;
  message?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;
const CONFIG_ERROR = "Le service d'authentification n'est pas configuré pour le moment.";

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

async function siteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

function validateCredentials(email: string, password: string): string | null {
  if (!EMAIL_RE.test(email)) return "Adresse e-mail invalide.";
  if (password.length < MIN_PASSWORD) return `Le mot de passe doit contenir au moins ${MIN_PASSWORD} caractères.`;
  return null;
}

/** Returns the Supabase client, or null when the service is not configured. */
async function clientOrNull() {
  try {
    return await createClient();
  } catch {
    return null;
  }
}

export async function signUp(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = readField(formData, "email");
  const password = readField(formData, "password");
  const invalid = validateCredentials(email, password);
  if (invalid) return { error: invalid };

  const supabase = await clientOrNull();
  if (!supabase) return { error: CONFIG_ERROR };

  const origin = await siteOrigin();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback?next=/onboarding` },
  });
  if (error) return { error: "Inscription impossible. Vérifiez vos informations ou essayez de vous connecter." };

  if (data.session) redirect("/onboarding");
  return { message: "Un lien de confirmation vient d'être envoyé à votre adresse e-mail." };
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = readField(formData, "email");
  const password = readField(formData, "password");
  const next = safeInternalPath(readField(formData, "next")) ?? "/tableau-de-bord";
  const invalid = validateCredentials(email, password);
  if (invalid) return { error: invalid };

  const supabase = await clientOrNull();
  if (!supabase) return { error: CONFIG_ERROR };

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "E-mail ou mot de passe incorrect." };

  redirect(next);
}

export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = readField(formData, "email");
  if (!EMAIL_RE.test(email)) return { error: "Adresse e-mail invalide." };

  const supabase = await clientOrNull();
  if (!supabase) return { error: CONFIG_ERROR };

  const origin = await siteOrigin();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/nouveau-mot-de-passe`,
  });
  // Same answer whether or not the account exists, so registered addresses are not revealed.
  return { message: "Si un compte existe pour cette adresse, un lien de réinitialisation vient d'être envoyé." };
}

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = readField(formData, "password");
  if (password.length < MIN_PASSWORD) return { error: `Le mot de passe doit contenir au moins ${MIN_PASSWORD} caractères.` };

  const supabase = await clientOrNull();
  if (!supabase) return { error: CONFIG_ERROR };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: "Mise à jour impossible. Demandez un nouveau lien." };

  redirect("/tableau-de-bord");
}

export async function signInWithGoogle(): Promise<void> {
  const supabase = await clientOrNull();
  if (!supabase) redirect("/connexion?erreur=config");

  const origin = await siteOrigin();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback?next=/onboarding` },
  });
  if (error || !data.url) redirect("/connexion?erreur=google");

  redirect(data.url);
}

export async function signOut(): Promise<void> {
  const supabase = await clientOrNull();
  if (supabase) await supabase.auth.signOut();
  redirect("/connexion");
}
