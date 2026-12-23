import { OnboardingWizard } from "../../components/onboarding/OnboardingWizard";

export default function OnboardingPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center px-6 py-16">
      <a href="/" className="text-sm font-semibold tracking-[0.25em] text-[color:var(--brand-strong)]">
        MUSHAF
      </a>
      <div className="mt-14 w-full flex justify-center">
        <OnboardingWizard />
      </div>
    </main>
  );
}
