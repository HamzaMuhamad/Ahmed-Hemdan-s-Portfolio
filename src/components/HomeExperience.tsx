"use client";

import { HeroIrisSection } from "./HeroIrisSection";
import SelectedCutsHome from "./home/SelectedCuts";
import AboutSplitTransition from "./home/AboutSplitTransition";
import PortfolioCallToAction from "./home/PortfolioCallToAction";
import PortfolioFooter from "./home/PortfolioFooter";

export function HomeExperience() {
  return (
    <div>
      <main id="main-content">
        <HeroIrisSection />
        {/* SelectedCutsHome handles its own id="next" and fade-in entrance */}
        <SelectedCutsHome />
        <AboutSplitTransition />
      </main>
      <PortfolioCallToAction />
      <PortfolioFooter />
    </div>
  );
}
