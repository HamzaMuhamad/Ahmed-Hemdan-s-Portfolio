import Image from "next/image";
import { withBasePath } from "@/lib/siteConfig";
import type { WorkItem } from "@/data/works";

interface WorkCardProps {
	item: WorkItem;
	isHiddenFromAssistiveTech?: boolean;
}

export default function WorkCard({
	item,
	isHiddenFromAssistiveTech = false,
}: WorkCardProps) {
	return (
		<article
			className="featured-video-card"
			aria-hidden={isHiddenFromAssistiveTech ? true : undefined}
		>
			<a
				className="featured-video-link"
				href={item.url}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={`Watch ${item.title}`}
				tabIndex={isHiddenFromAssistiveTech ? -1 : 0}
			>
				<div className="featured-video-thumbnail">
					<Image
						src={withBasePath(item.thumbnail)}
						alt={`${item.title} video thumbnail`}
						fill
						draggable={false}
						sizes="(max-width: 720px) 100vw, (max-width: 900px) 50vw, 33vw"
						loading="lazy"
						className="featured-video-thumbnail-image"
					/>
				</div>
				<p className="featured-video-title">{item.title}</p>
			</a>
		</article>
	);
}
