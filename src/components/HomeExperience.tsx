"use client";

import { useEffect } from "react";
import { HeroIrisSection } from "./HeroIrisSection";
import SelectedCutsHome from "./home/SelectedCuts";
import AboutSection from "./home/AboutSection";
import FeaturedVideos from "./home/FeaturedVideos";
import PortfolioCallToAction from "./home/PortfolioCallToAction";
import PortfolioFooter from "./home/PortfolioFooter";
import {
	ABOUT_NAVIGATION_REQUEST_EVENT,
	WORKS_NAVIGATION_REQUEST_EVENT,
} from "../data/navigation";

export function HomeExperience() {
	useEffect(() => {
		function scrollToSection(sectionId: string) {
			document.getElementById(sectionId)?.scrollIntoView({
				behavior: "smooth",
				block: "start",
			});
		}

		const handleAboutNavigation = () => scrollToSection("about");
		const handleWorksNavigation = () => scrollToSection("works");

		window.addEventListener(
			ABOUT_NAVIGATION_REQUEST_EVENT,
			handleAboutNavigation,
		);
		window.addEventListener(
			WORKS_NAVIGATION_REQUEST_EVENT,
			handleWorksNavigation,
		);

		return () => {
			window.removeEventListener(
				ABOUT_NAVIGATION_REQUEST_EVENT,
				handleAboutNavigation,
			);
			window.removeEventListener(
				WORKS_NAVIGATION_REQUEST_EVENT,
				handleWorksNavigation,
			);
		};
	}, []);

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
