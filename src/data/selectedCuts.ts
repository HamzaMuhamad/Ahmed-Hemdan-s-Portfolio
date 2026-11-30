// src/data/selectedCuts.ts
// Typed content for the Selected Cuts showcase.
// PLACEHOLDER: Replace this sample data with real client cuts once available.

export interface SelectedCut {
  id: string;
  brandName: string;
  adFormat: "Reels" | "YouTube" | "Ad";
  durationSeconds: number;
  thumbnailImagePath: string; // Path relative to public/ folder
  thumbnailAltText: string;
  finalCutVideoUrl: string; // MP4, Drive, YouTube, or Vimeo URL
  rawFootageVideoUrl?: string;
  hookDescription: string;
  pacingDescription: string;
}

export const selectedCuts: SelectedCut[] = [
  {
    id: "cut-01",
    brandName: "Dirction Academy",
    adFormat: "Ad",
    durationSeconds: 112,
    thumbnailImagePath: "/images/hemdan%27s%20contact.png",
    thumbnailAltText: "Brand A Reels thumbnail",
    finalCutVideoUrl: "https://drive.google.com/file/d/1HIwCcpDcYSgwNAHiPqIXYFbHGL_XdACC/view",
    rawFootageVideoUrl: "/videos/brand-a-reels-raw.mp4",
    hookDescription: "Strong opening beat",
    pacingDescription: "Rapid cuts every two seconds",
  },
  {
    id: "cut-02",
    brandName: "Brand B",
    adFormat: "YouTube",
    durationSeconds: 30,
    thumbnailImagePath: "/images/cuts/brand-b-youtube-thumb.jpg",
    thumbnailAltText: "Brand B YouTube thumbnail",
    finalCutVideoUrl: "https://www.youtube-nocookie.com/embed/PLACEHOLDER_VIDEO_ID",
    // PLACEHOLDER: Add a raw-footage URL before showing a raw comparison for this cut.
    hookDescription: "Story-driven intro",
    pacingDescription: "Balanced across 30 seconds",
  },
  {
    id: "cut-03",
    brandName: "Brand C",
    adFormat: "Ad",
    durationSeconds: 45,
    thumbnailImagePath: "/images/cuts/brand-c-tv-thumb.jpg",
    thumbnailAltText: "Brand C TV ad thumbnail",
    finalCutVideoUrl: "/videos/brand-c-tv-final.mp4",
    rawFootageVideoUrl: "/videos/brand-c-tv-raw.mp4",
    hookDescription: "Striking visual cue",
    pacingDescription: "Deliberate five-second beats",
  },
];
