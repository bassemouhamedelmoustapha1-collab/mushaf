import { AuthShell } from "../../../components/auth/AuthShell";
import { SignUpForm } from "../../../components/auth/AuthForms";

export default function InscriptionPage() {
  return (
    <AuthShell title="Créer mon compte" lead="Quelques questions suivront pour préparer votre parcours.">
      <SignUpForm />
    </AuthShell>
  );
}
