import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { SelectedCut } from "../../data/selectedCuts";
import { withBasePath } from "@/lib/siteConfig";

interface CutMonitorProps {
  cut: SelectedCut;
}

interface CutVideoPanelProps {
  brandName: string;
  source?: string;
  thumbnailImagePath: string;
  thumbnailAltText: string;
}

function isMp4VideoUrl(videoUrl: string) {
  return /\.mp4(?:$|[?#])/i.test(videoUrl);
}

function getEmbeddedVideoSource(videoUrl: string) {
  const driveFileId = videoUrl.match(
    /drive\.google\.com\/file\/d\/([^/?#]+)/i,
  )?.[1];
  if (driveFileId) {
    return `https://drive.google.com/file/d/${driveFileId}/preview?autoplay=1&mute=1`;
  }

  const youtubeVideoId = videoUrl.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/)|youtube\.com\/watch\?[^#]*v=)([A-Za-z0-9_-]+)/i,
  )?.[1];
  if (youtubeVideoId) {
    return `https://www.youtube-nocookie.com/embed/${youtubeVideoId}?autoplay=1&mute=1&playsinline=1`;
  }

  const vimeoVideoId = videoUrl.match(
    /(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/i,
  )?.[1];
  if (vimeoVideoId) {
    return `https://player.vimeo.com/video/${vimeoVideoId}?autoplay=1&muted=1`;
  }

  return null;
}

function CutVideoPanel({
  brandName,
  source,
  thumbnailImagePath,
  thumbnailAltText,
}: CutVideoPanelProps) {
  const [failedVideoSource, setFailedVideoSource] = useState<string | null>(null);
  const [isPanelVisible, setIsPanelVisible] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isMp4 = source ? isMp4VideoUrl(source) : false;
  const embeddedVideoSource =
    source && !isMp4 ? getEmbeddedVideoSource(source) : null;
  const mediaSource = source?.startsWith("/") ? withBasePath(source) : source;
  const thumbnailSource = withBasePath(thumbnailImagePath);

  useEffect(() => {
    const panelElement = panelRef.current;
    if (!panelElement) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPanelVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );
    observer.observe(panelElement);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isPanelVisible) videoRef.current?.pause();
  }, [isPanelVisible]);

  return (
    <section ref={panelRef} className="min-w-0">
      <div className="selected-cuts-video-player relative overflow-hidden rounded-lg bg-[var(--surface)]">
        {!source && (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-[var(--ink-muted)]">
            Video URL not provided.
          </div>
        )}

        {source && isMp4 && isPanelVisible && failedVideoSource !== source && (
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            controls
            preload="metadata"
            poster={thumbnailSource}
            className="absolute inset-0 h-full w-full object-cover"
            onError={() => setFailedVideoSource(source)}
          >
            <source src={mediaSource} type="video/mp4" />
          </video>
        )}

        {source && embeddedVideoSource && isPanelVisible && (
          <iframe
            src={embeddedVideoSource}
            title={`${brandName} featured cut`}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            className="absolute inset-0 h-full w-full border-0"
          />
        )}

        {source && !isMp4 && !embeddedVideoSource && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--bg)] p-4">
            <Image
              src={thumbnailSource}
              alt={thumbnailAltText}
              fill
              sizes="(max-width: 720px) 50vw, 280px"
              className="object-cover"
            />
            <a
              href={mediaSource}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 rounded bg-[var(--rasp)] px-4 py-2 text-sm font-medium text-[var(--on-rasp)]"
            >
              Open featured cut
            </a>
          </div>
        )}

        {source && failedVideoSource === source && (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-sm text-[var(--ink)]"
          >
            <p>Could not load this video. Check that the file exists and the URL is correct.</p>
            <a
              href={mediaSource}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--rasp)] underline underline-offset-2"
            >
              Open video source
            </a>
          </div>
        )}
      </div>

      {source && embeddedVideoSource && (
        <a
          href={mediaSource}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 block text-center text-xs text-[var(--ink-muted)] underline underline-offset-2"
        >
          Open in a new tab
        </a>
      )}
    </section>
  );
}

export default function CutMonitor({ cut }: CutMonitorProps) {
  return (
    <div className="w-full">
      <CutVideoPanel
        brandName={cut.brandName}
        source={cut.finalCutVideoUrl}
        thumbnailImagePath={cut.thumbnailImagePath}
        thumbnailAltText={cut.thumbnailAltText}
      />
    </div>
  );
}
