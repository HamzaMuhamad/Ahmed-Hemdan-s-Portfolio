export const portraitFadeStartPercentage = 22;

export const aboutBioParagraphs = [
  {
    id: "introduction",
    segments: [
      {
        type: "text",
        content:
          "I'm Ahmad Hamdan, a video editor and motion graphics designer. I turn ordinary footage into stories people want to watch to the end.",
      },
    ],
  },
  {
    id: "brands",
    segments: [
      {
        type: "text",
        content:
          "I work on reels, ads and short-form content, and I've had the chance to create for brands like ",
      },
      { type: "brand", content: "Infinix" },
      { type: "text", content: ", " },
      { type: "brand", content: "Direction Academy" },
      { type: "text", content: " and " },
      { type: "brand", content: "Al Adwaa" },
      { type: "text", content: "." },
    ],
  },
  {
    id: "medical-content",
    segments: [
      {
        type: "text",
        content:
          "I also have real experience making content for doctors and the medical field, where clarity and trust matter as much as style.",
      },
    ],
  },
  {
    id: "approach",
    segments: [
      {
        type: "text",
        content:
          "Every project starts with one goal: keep the viewer watching until the very last second. Got footage and an idea? Let's turn it into something people remember.",
      },
    ],
  },
] as const;

// PLACEHOLDER: Replace this illustration with Ahmed's supplied high-resolution portrait.
export const aboutPortraitPath = "/images/hemdan's about.jpg";

// PLACEHOLDER: This image is an illustration, not a photograph of Ahmed.
export const aboutPortraitAltText =
  "Ahemd Hemdan, Video Editor and professional motion graphic editor";
