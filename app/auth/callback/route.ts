import { NextResponse, type NextRequest } from "next/server";
import { safeInternalPath } from "../../../lib/auth/paths";
import { createClient } from "../../../lib/supabase/server";

/**
 * Handles the redirect from email confirmation, password reset and OAuth providers.
 * Exchanges the one-time code for a session, then sends the user to a safe internal path.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeInternalPath(searchParams.get("next")) ?? "/onboarding";

  if (!code) {
    return NextResponse.redirect(`${origin}/connexion?erreur=lien`);
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(`${origin}/connexion?erreur=lien`);
    }
  } catch {
    return NextResponse.redirect(`${origin}/connexion?erreur=config`);
  }

  return NextResponse.redirect(`${origin}${next}`);
}
