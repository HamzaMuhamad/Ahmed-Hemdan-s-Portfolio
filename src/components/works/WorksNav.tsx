import { useRef, type KeyboardEvent } from "react";
import type { Category } from "@/data/works";

interface WorksNavProps {
	categories: Category[];
	activeCategoryId: string | null;
	allLabel: string;
	navigationLabel: string;
	onCategoryChange: (categoryId: string | null) => void;
}

export default function WorksNav({
	categories,
	activeCategoryId,
	allLabel,
	navigationLabel,
	onCategoryChange,
}: WorksNavProps) {
	const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const tabs = [
		{ id: null, label: allLabel },
		...categories.map(({ id, label }) => ({ id, label })),
	];
	const activeTabIndex = tabs.findIndex(({ id }) => id === activeCategoryId);

	function handleTabKeyDown(
		event: KeyboardEvent<HTMLButtonElement>,
		tabIndex: number,
	) {
		let nextTabIndex: number | undefined;

		if (event.key === "ArrowRight") {
			nextTabIndex = (tabIndex + 1) % tabs.length;
		}
		if (event.key === "ArrowLeft") {
			nextTabIndex = (tabIndex - 1 + tabs.length) % tabs.length;
		}
		if (event.key === "Home") nextTabIndex = 0;
		if (event.key === "End") nextTabIndex = tabs.length - 1;
		if (nextTabIndex === undefined) return;

		event.preventDefault();
		const nextTab = tabs[nextTabIndex];
		if (!nextTab) return;
		onCategoryChange(nextTab.id);
		tabRefs.current[nextTabIndex]?.focus();
	}

	return (
		<div
			className="featured-video-category-nav"
			role="tablist"
			aria-label={navigationLabel}
		>
			{tabs.map(({ id, label }, tabIndex) => {
				const isSelected = tabIndex === activeTabIndex;

				return (
					<button
						key={id ?? "all"}
						ref={(tab) => {
							tabRefs.current[tabIndex] = tab;
						}}
						id={`works-tab-${id ?? "all"}`}
						type="button"
						role="tab"
						aria-selected={isSelected}
						aria-controls="works-content"
						tabIndex={isSelected ? 0 : -1}
						className="featured-video-category-button"
						onClick={() => onCategoryChange(id)}
						onKeyDown={(event) => handleTabKeyDown(event, tabIndex)}
					>
						{label}
					</button>
				);
			})}
		</div>
	);
}
