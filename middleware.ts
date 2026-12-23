import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig, isProtectedPath } from "./lib/supabase/config";

/**
 * Refreshes the Supabase session on every request and guards protected routes.
 * If Supabase is not configured, protected routes redirect to the sign-in page
 * with a reason, rather than letting an unauthenticated user through.
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const protectedRoute = isProtectedPath(pathname);
  const config = getSupabaseConfig();

  if (!config) {
    if (protectedRoute) {
      const url = request.nextUrl.clone();
      url.pathname = "/connexion";
      url.search = "?erreur=config";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // getUser() validates the session with the auth server; getSession() would trust the cookie alone.
  const { data } = await supabase.auth.getUser();

  if (protectedRoute && !data.user) {
    const url = request.nextUrl.clone();
    url.pathname = "/connexion";
    url.search = `?suite=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    // Skip static assets and image optimisation.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|json|webmanifest)$).*)",
  ],
};
