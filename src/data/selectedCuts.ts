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
  hookDescription: string;
  pacingDescription: string;
}

export const selectedCuts: SelectedCut[] = [
  {
    id: "cut-01",
    brandName: "Client best cut",
    adFormat: "Ad",
    durationSeconds: 112,
    thumbnailImagePath: "/images/hemdan%27s%20contact.png",
    thumbnailAltText: "Client best cut thumbnail",
    finalCutVideoUrl: "https://drive.google.com/file/d/1HIwCcpDcYSgwNAHiPqIXYFbHGL_XdACC/view",
    hookDescription: "Strong opening beat",
    pacingDescription: "Rapid cuts every two seconds",
  },
];
