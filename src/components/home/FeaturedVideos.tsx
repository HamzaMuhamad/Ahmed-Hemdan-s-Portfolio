"use client";

import { useEffect, useState } from "react";
import type { ElementType } from "react";
import type { Category } from "@/data/works";
import {
	featuredVideosBadge,
	featuredVideosTitle,
	collectAllWorkItems,
	workCategories,
	worksAllLabel,
	worksNavigationLabel,
	worksPauseLabel,
	worksPlayLabel,
} from "@/data/works";
import { requestScrollTriggerRefresh } from "@/lib/scrollTriggerRefresh";
import SubNav from "../works/SubNav";
import WorkCardRow from "../works/WorkCardRow";
import WorksNav from "../works/WorksNav";

interface WorksSelection {
	categoryId: string | null;
	subCategoryIds: string[];
}

function parseSelection(searchParams: URLSearchParams): WorksSelection {
	const category = workCategories.find(
		({ id }) => id === searchParams.get("cat"),
	);
	if (!category) return { categoryId: null, subCategoryIds: [] };

	const subCategoryIds: string[] = [];
	let currentCategory: Category | undefined = category;

	for (const subCategoryId of searchParams.getAll("sub")) {
		currentCategory = currentCategory?.children?.find(
			({ id }) => id === subCategoryId,
		);
		if (!currentCategory) break;
		subCategoryIds.push(currentCategory.id);
	}

	return { categoryId: category.id, subCategoryIds };
}

function CategoryListing({
	category,
	headingLevel,
	isAutoplayPaused,
}: {
	category: Category;
	headingLevel: number;
	isAutoplayPaused: boolean;
}) {
	const Heading = `h${Math.min(headingLevel, 6)}` as ElementType;

	return (
		<section className="featured-video-category-listing">
			<Heading className="featured-video-category-heading">
				{category.label}
			</Heading>
			{category.items && (
				<WorkCardRow
					items={category.items}
					categoryLabel={category.label}
					isAutoplayPaused={isAutoplayPaused}
				/>
			)}
			{category.children?.map((child) => (
				<CategoryListing
					key={child.id}
					category={child}
					headingLevel={headingLevel + 1}
					isAutoplayPaused={isAutoplayPaused}
				/>
			))}
		</section>
	);
}

const allWorkItems = collectAllWorkItems(workCategories);

export default function FeaturedVideos() {
	const [selection, setSelection] = useState<WorksSelection>({
		categoryId: null,
		subCategoryIds: [],
	});
	const [isAutoplayPaused, setIsAutoplayPaused] = useState(false);

	useEffect(() => {
		const reducedMotionPreference = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		);
		const syncMotionPreference = () => {
			setIsAutoplayPaused(reducedMotionPreference.matches);
		};

		syncMotionPreference();
		reducedMotionPreference.addEventListener("change", syncMotionPreference);
		return () =>
			reducedMotionPreference.removeEventListener(
				"change",
				syncMotionPreference,
			);
	}, []);

	useEffect(() => {
		function syncSelectionFromUrl() {
			setSelection(parseSelection(new URLSearchParams(window.location.search)));
			requestScrollTriggerRefresh();
		}

		syncSelectionFromUrl();
		window.addEventListener("popstate", syncSelectionFromUrl);
		return () => window.removeEventListener("popstate", syncSelectionFromUrl);
	}, []);

	function updateSelection(nextSelection: WorksSelection) {
		const url = new URL(window.location.href);
		url.searchParams.delete("cat");
		url.searchParams.delete("sub");

		if (nextSelection.categoryId) {
			url.searchParams.set("cat", nextSelection.categoryId);
			nextSelection.subCategoryIds.forEach((id) => {
				url.searchParams.append("sub", id);
			});
		}

		window.history.pushState(null, "", url);
		setSelection(nextSelection);
		requestScrollTriggerRefresh();
	}

	const activeCategory = workCategories.find(
		({ id }) => id === selection.categoryId,
	);
	const selectedCategory = selection.subCategoryIds.reduce<
		Category | undefined
	>(
		(category, id) => category?.children?.find((child) => child.id === id),
		activeCategory,
	);
	const visibleCategory = selectedCategory ?? activeCategory;
	const selectionKey = [
		selection.categoryId ?? "all",
		...selection.subCategoryIds,
	].join("-");

	return (
		<section
			id="works"
			className="featured-videos-stage"
			aria-label={featuredVideosTitle}
		>
			<div className="featured-videos-scene">
				<div className="featured-videos-content">
					<div className="featured-videos-heading-row">
						<div className="featured-videos-title-group">
							<h2 id="featured-videos-heading">{featuredVideosTitle}</h2>
							<span className="featured-videos-sample-badge">
								{featuredVideosBadge}
							</span>
						</div>
						<button
							type="button"
							className="featured-videos-motion-toggle"
							aria-pressed={isAutoplayPaused}
							onClick={() => setIsAutoplayPaused((paused) => !paused)}
						>
							{isAutoplayPaused ? worksPlayLabel : worksPauseLabel}
						</button>
					</div>
					<WorksNav
						categories={workCategories}
						activeCategoryId={selection.categoryId}
						allLabel={worksAllLabel}
						navigationLabel={worksNavigationLabel}
						onCategoryChange={(categoryId) =>
							updateSelection({ categoryId, subCategoryIds: [] })
						}
					/>
					{activeCategory?.children && (
						<SubNav
							categories={activeCategory.children}
							selectedPath={selection.subCategoryIds}
							allLabel={worksAllLabel}
							onSelectionChange={(subCategoryIds) =>
								updateSelection({
									categoryId: activeCategory.id,
									subCategoryIds,
								})
							}
						/>
					)}
					<div
						key={selectionKey}
						id="works-content"
						className="featured-video-works-content"
						role="tabpanel"
						aria-labelledby={`works-tab-${selection.categoryId ?? "all"}`}
					>
						{!activeCategory ? (
							<WorkCardRow
								items={allWorkItems}
								categoryLabel={worksAllLabel}
								isAutoplayPaused={isAutoplayPaused}
							/>
						) : visibleCategory ? (
							<CategoryListing
								key={visibleCategory.id}
								category={visibleCategory}
								headingLevel={3}
								isAutoplayPaused={isAutoplayPaused}
							/>
						) : null}
					</div>
				</div>
			</div>
		</section>
	);
}