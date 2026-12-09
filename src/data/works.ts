export type WorkItem = {
	id: string;
	title: string;
	thumbnail: string;
	url: string;
};

export type Category = {
	id: string;
	label: string;
	items?: WorkItem[];
	children?: Category[];
};

export const featuredVideosTitle = "Featured Videos";
export const featuredVideosBadge = "Sample videos";
export const worksNavigationLabel = "Video categories";
export const worksAllLabel = "All";
export const worksPauseLabel = "Pause scrolling";
export const worksPlayLabel = "Resume scrolling";

// PLACEHOLDER: Replace these thumbnails and "#" links with approved work before launch.
const thumbnail = "/images/hemdan%27s%20contact.png";

function createWorkItem(id: string, title: string): WorkItem {
	return { id, title, thumbnail, url: "#" };
}

export const workCategories: Category[] = [
	{
		id: "medical",
		label: "Medical",
		items: [
			createWorkItem("rotaplation", "Rotaplation"),
			createWorkItem("cosmetic", "Cosmetic"),
			createWorkItem("stent-placement", "Stent Placement"),
			createWorkItem("vision-correction", "Vision Correction"),
			createWorkItem("surgery", "Surgery"),
			createWorkItem("mia-bayda", "Mia Bayda"),
		],
	},
	{
		id: "reels",
		label: "Reels",
		children: [
			{
				id: "brands",
				label: "Brands",
				items: [
					createWorkItem("infinix", "Infinix"),
					createWorkItem("itqan", "Itqan"),
					createWorkItem("itqan-media", "Itqan Media"),
				],
			},
			{
				id: "real-estate",
				label: "Real Estate",
				items: [
					createWorkItem("construction-consulting", "Construction Consulting"),
					createWorkItem("home-foundation-setup", "Home Foundation Setup"),
				],
			},
			{
				id: "beauty-health",
				label: "Beauty & Health",
				items: [
					createWorkItem(
						"your-skin-is-your-strength",
						"Your Skin Is Your Strength",
					),
					createWorkItem("hair-health", "Hair Health"),
				],
			},
		],
	},
	{
		id: "ai-motion",
		label: "AI & Motion",
		items: [
			createWorkItem("ai-prompt", "AI Prompt"),
			createWorkItem("you-need-to-know-this", "You Need to Know This"),
			createWorkItem("motion-graphics", "Motion Graphics"),
		],
	},
	{
		id: "direction-academy",
		label: "Direction Academy",
		items: [
			createWorkItem("academy-videos", "Academy Videos"),
			createWorkItem("video-title-1", "Video Title 1"),
			createWorkItem("video-title-2", "Video Title 2"),
			createWorkItem("courses", "Courses"),
		],
	},
];

export function collectAllWorkItems(categories: Category[]): WorkItem[] {
	const itemGroups = categories.flatMap((category) => [
		...(category.items?.length ? [category.items] : []),
		...collectItemGroups(category.children ?? []),
	]);
	const mixedItems: WorkItem[] = [];

	for (
		let itemIndex = 0;
		itemGroups.some((group) => itemIndex < group.length);
		itemIndex += 1
	) {
		itemGroups.forEach((group) => {
			const item = group[itemIndex];
			if (item) mixedItems.push(item);
		});
	}

	return mixedItems;
}

function collectItemGroups(categories: Category[]): WorkItem[][] {
	return categories.flatMap((category) => [
		...(category.items?.length ? [category.items] : []),
		...collectItemGroups(category.children ?? []),
	]);
}
