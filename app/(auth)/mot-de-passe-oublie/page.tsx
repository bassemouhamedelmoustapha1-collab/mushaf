import { AuthShell } from "../../../components/auth/AuthShell";
import { ResetForm } from "../../../components/auth/AuthForms";

export default function MotDePasseOubliePage() {
  return (
    <AuthShell title="Mot de passe oublié" lead="Nous vous enverrons un lien pour en choisir un nouveau.">
      <ResetForm />
    </AuthShell>
  );
}
