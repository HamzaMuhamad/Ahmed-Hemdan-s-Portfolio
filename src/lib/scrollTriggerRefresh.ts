import { ScrollTrigger } from "gsap/ScrollTrigger";

let refreshFrameId: number | undefined;

export function requestScrollTriggerRefresh() {
	if (typeof window === "undefined" || refreshFrameId !== undefined) return;

	refreshFrameId = window.requestAnimationFrame(() => {
		refreshFrameId = undefined;
		ScrollTrigger.refresh();
	});
}
