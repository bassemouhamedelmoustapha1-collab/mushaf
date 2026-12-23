/**
 * Supabase configuration, read from environment variables.
 * Returns null when not configured, so the app can say so instead of failing silently.
 * See .env.example for the variables to set.
 */
export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

/** Paths that require a signed-in user. */
export const PROTECTED_PREFIXES = ["/onboarding", "/tableau-de-bord", "/suivi", "/memorisation", "/revisions"] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
