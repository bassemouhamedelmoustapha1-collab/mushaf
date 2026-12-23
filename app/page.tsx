import { SiteFrame } from "../components/site/SiteFrame";
import { ExploreGrid, FinalCta, Hero } from "../components/landing/Sections";

export default function Home() {
  return (
    <SiteFrame>
      <Hero />
      <ExploreGrid />
      <FinalCta />
    </SiteFrame>
  );
}
