import { AuthErrorNotice, AuthShell } from "../../../components/auth/AuthShell";
import { GoogleSignIn, SignInForm } from "../../../components/auth/AuthForms";
import { safeInternalPath } from "../../../lib/auth/paths";

interface PageProps {
  searchParams: Promise<{ suite?: string; erreur?: string }>;
}

export default async function ConnexionPage({ searchParams }: PageProps) {
  const { suite, erreur } = await searchParams;
  const next = safeInternalPath(suite) ?? undefined;

  return (
    <AuthShell title="Connexion" lead="Retrouvez votre parcours et votre progression.">
      <AuthErrorNotice code={erreur} />
      <SignInForm next={next} />
      <div className="mt-8 border-t border-[color:var(--border)] pt-8">
        <GoogleSignIn />
      </div>
    </AuthShell>
  );
}
