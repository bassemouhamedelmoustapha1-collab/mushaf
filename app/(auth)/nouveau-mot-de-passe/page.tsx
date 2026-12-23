import { AuthShell } from "../../../components/auth/AuthShell";
import { NewPasswordForm } from "../../../components/auth/AuthForms";

export default function NouveauMotDePassePage() {
  return (
    <AuthShell title="Nouveau mot de passe" lead="Choisissez un mot de passe pour votre compte.">
      <NewPasswordForm />
    </AuthShell>
  );
}
