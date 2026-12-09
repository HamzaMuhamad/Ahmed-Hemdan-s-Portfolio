import Image from "next/image";
import type { FeaturedVideo } from "../../data/featuredVideos";
import { withBasePath } from "@/lib/siteConfig";

interface FeaturedVideoCardProps {
  featuredVideo: FeaturedVideo;
  isHiddenFromAssistiveTech?: boolean;
}

export default function FeaturedVideoCard({
  featuredVideo,
  isHiddenFromAssistiveTech = false,
}: FeaturedVideoCardProps) {
  return (
    <article
      className="featured-video-card"
      aria-hidden={isHiddenFromAssistiveTech ? true : undefined}
    >
      <a
        className="featured-video-link"
        href={featuredVideo.videoUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Watch ${featuredVideo.title}`}
        tabIndex={isHiddenFromAssistiveTech ? -1 : 0}
      >
        <div className="featured-video-thumbnail">
          <Image
            src={withBasePath(featuredVideo.thumbnailImagePath)}
            alt={`${featuredVideo.title} video thumbnail`}
            fill
            sizes="(max-width: 720px) 72vw, (max-width: 1200px) 34vw, 420px"
            className="featured-video-thumbnail-image"
          />
          <span className="featured-video-play" aria-hidden="true">▶</span>
        </div>
        <h3 className="featured-video-title">{featuredVideo.title}</h3>
      </a>
    </article>
  );
}
