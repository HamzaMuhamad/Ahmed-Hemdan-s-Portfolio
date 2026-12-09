import type { Category } from "@/data/works";

interface SubNavProps {
	categories: Category[];
	selectedPath: string[];
	allLabel: string;
	onSelectionChange: (path: string[]) => void;
}

export default function SubNav({
	categories,
	selectedPath,
	allLabel,
	onSelectionChange,
}: SubNavProps) {
	const selectedCategory = categories.find(({ id }) => id === selectedPath[0]);

	return (
		<div className="featured-video-sub-navigation">
			<div className="featured-video-sub-navigation-row">
				<button
					type="button"
					className="featured-video-category-button featured-video-category-button--sub"
					aria-pressed={selectedPath.length === 0}
					onClick={() => onSelectionChange([])}
				>
					{allLabel}
				</button>
				{categories.map((category) => (
					<button
						key={category.id}
						type="button"
						className="featured-video-category-button featured-video-category-button--sub"
						aria-pressed={selectedPath[0] === category.id}
						onClick={() => onSelectionChange([category.id])}
					>
						{category.label}
					</button>
				))}
			</div>
			{selectedCategory?.children && (
				<SubNav
					categories={selectedCategory.children}
					selectedPath={selectedPath.slice(1)}
					allLabel={allLabel}
					onSelectionChange={(nestedPath) =>
						onSelectionChange([selectedCategory.id, ...nestedPath])
					}
				/>
			)}
		</div>
	);
}
