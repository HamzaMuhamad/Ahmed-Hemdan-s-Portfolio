export interface NavigationItem {
  label: string;
  href: string;
  description: string;
}

export const ABOUT_NAVIGATION_REQUEST_EVENT = "about-navigation-request";
export const WORKS_NAVIGATION_REQUEST_EVENT = "works-navigation-request";

export const PRIMARY_NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    label: "Selected Cuts",
    href: "/#next",
    description: "Selected ad cuts & metrics",
  },
  {
    // PLACEHOLDER_LINK: Target #about section on / is not built yet (see GEMINI.md).
    label: "About",
    href: "/#about",
    description: "3-second hook craft & pacing",
  },
  {
    label: "Works",
    href: "/#works",
    description: "Featured video projects",
  },
  {
    label: "Contact",
    href: "/contact",
    description: "Send your editing brief",
  },
] as const;

export const PRIMARY_CALL_TO_ACTION = {
  label: "Book an edit",
  href: "/contact",
} as const;
