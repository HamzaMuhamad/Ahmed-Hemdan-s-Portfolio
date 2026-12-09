"use client";

import { HeroIrisSection } from "./HeroIrisSection";
import SelectedCutsHome from "./home/SelectedCuts";
import AboutSection from "./home/AboutSection";
import FeaturedVideos from "./home/FeaturedVideos";
import PortfolioCallToAction from "./home/PortfolioCallToAction";
import PortfolioFooter from "./home/PortfolioFooter";

export function HomeExperience() {
	return (
		<div>
			<main id="main-content">
				<HeroIrisSection />
				{/* SelectedCutsHome handles its own id="next" and fade-in entrance */}
				<SelectedCutsHome />
				<FeaturedVideos />
				<AboutSection />
			</main>
			<PortfolioCallToAction />
			<PortfolioFooter />
		</div>
	);
}
