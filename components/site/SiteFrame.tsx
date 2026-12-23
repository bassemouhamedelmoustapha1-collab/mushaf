import { Header } from "../landing/Header";
import { Footer } from "../landing/Sections";
import { WelcomeIntro } from "../intro/WelcomeIntro";

/** Shared frame for every public page: welcome sequence, header, main content, footer. */
export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="mushaf-landing">
      <WelcomeIntro />
      <Header />
      <main className="page-enter">{children}</main>
      <Footer />
    </div>
  );
}
