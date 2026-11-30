export interface NavigationItem {
  label: string;
  href: string;
  description: string;
}

export const ABOUT_NAVIGATION_REQUEST_EVENT = "about-navigation-request";
export const CLIENTS_NAVIGATION_REQUEST_EVENT = "clients-navigation-request";

export const PRIMARY_NAVIGATION_ITEMS: readonly NavigationItem[] = [
  {
    label: "Work",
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
    // PLACEHOLDER_LINK: Target #clients section on / is not built yet (see GEMINI.md).
    label: "Clients",
    href: "/#clients",
    description: "Brand collaborations & proof",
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
