"use client";

import Link from "next/link";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import {
  ABOUT_NAVIGATION_REQUEST_EVENT,
  CLIENTS_NAVIGATION_REQUEST_EVENT,
  PRIMARY_CALL_TO_ACTION,
  PRIMARY_NAVIGATION_ITEMS,
} from "@/data/navigation";
import { BASE_PATH, withBasePath } from "@/lib/siteConfig";

const MOBILE_BREAKPOINT_PX = 720;
const CLIENT_DISPLAY_NAME = "Ahmad Hamdan";
const TYPING_START_DELAY_MS = 260;
const TYPING_CHARACTER_INTERVAL_MS = 68;
const SCROLL_DURATION_SECONDS = 1.2;

type LenisLike = { scrollTo: (target: number, options?: object) => void };

/**
 * Returns the real document position of a section.
 * Pinned scenes move while they are pinned, so we measure their
 * spacer/anchor wrapper instead of the element itself.
 */
function getSectionScrollTop(sectionId: string): number | undefined {
  const section = document.getElementById(sectionId);
  if (!section) return undefined;

  const anchor =
    section.closest<HTMLElement>("[data-scroll-anchor], .pin-spacer") ??
    section;

  return anchor.getBoundingClientRect().top + window.scrollY;
}

/** Uses Lenis when it is available (window.lenis), native smooth scroll otherwise. */
function scrollToTop(top: number) {
  const lenis = (window as unknown as { lenis?: LenisLike }).lenis;
  if (lenis) {
    lenis.scrollTo(top, { duration: SCROLL_DURATION_SECONDS });
  } else {
    window.scrollTo({ top, behavior: "smooth" });
  }
}

function dispatchPinnedSceneNavigationRequest(
  event: MouseEvent<HTMLAnchorElement>,
  navigationHref: string,
) {
  // Only handle in-page section links like "/#about".
  if (!navigationHref.startsWith("/#")) return;

  // On another page, let <Link> navigate home first.
  if (window.location.pathname !== (BASE_PATH ? `${BASE_PATH}/` : "/")) return;

  event.preventDefault();
  const sectionId = navigationHref.slice(2);

  // Avoid duplicate history entries when the hash is already in the URL.
  if (window.location.hash !== `#${sectionId}`) {
    window.history.pushState(null, "", withBasePath(navigationHref));
  }

  const eventName =
    navigationHref === "/#about"
      ? ABOUT_NAVIGATION_REQUEST_EVENT
      : navigationHref === "/#clients"
        ? CLIENTS_NAVIGATION_REQUEST_EVENT
        : undefined;

  // Pinned scenes handle their own scrolling through these events.
  if (eventName) {
    window.dispatchEvent(new Event(eventName));
    return;
  }

  // Every other section: scroll to its real position.
  const top = getSectionScrollTop(sectionId);
  if (top !== undefined) scrollToTop(top);
}

export function Navbar() {
  const navigationPlayheadIndicatorRef = useRef<HTMLDivElement>(null);
  const mobileMenuToggleButtonRef = useRef<HTMLButtonElement>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [typedCharacterCount, setTypedCharacterCount] = useState(0);

  function moveDesktopPlayhead(targetLink: HTMLAnchorElement) {
    const playheadIndicator = navigationPlayheadIndicatorRef.current;
    if (!playheadIndicator) return;
    playheadIndicator.style.opacity = "1";
    playheadIndicator.style.transform = `translateX(${targetLink.offsetLeft + targetLink.offsetWidth / 2}px)`;
  }

  function hideDesktopPlayhead() {
    const playheadIndicator = navigationPlayheadIndicatorRef.current;
    if (!playheadIndicator) return;
    playheadIndicator.style.opacity = "0";
  }

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  function toggleMobileMenu() {
    setIsMobileMenuOpen((previouslyOpen) => !previouslyOpen);
  }

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        mobileMenuToggleButtonRef.current?.focus();
      }
    }

    function handleViewportResize() {
      if (window.innerWidth > MOBILE_BREAKPOINT_PX) {
        setIsMobileMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleViewportResize, { passive: true });

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleViewportResize);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      setTypedCharacterCount(0);
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedCharacterCount(CLIENT_DISPLAY_NAME.length);
      return;
    }

    setTypedCharacterCount(0);
    let intervalId: number | undefined;
    const startTimeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setTypedCharacterCount((currentCount) => {
          if (currentCount >= CLIENT_DISPLAY_NAME.length) {
            if (intervalId !== undefined) window.clearInterval(intervalId);
            return currentCount;
          }
          return currentCount + 1;
        });
      }, TYPING_CHARACTER_INTERVAL_MS);
    }, TYPING_START_DELAY_MS);

    return () => {
      window.clearTimeout(startTimeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [isMobileMenuOpen]);

  const isTypingInProgress =
    isMobileMenuOpen && typedCharacterCount < CLIENT_DISPLAY_NAME.length;

  return (
    <div
      className={`site-navigation-layer${isMobileMenuOpen ? " is-mobile-menu-open" : ""}`}
    >
      <div
        className={`mobile-mega-menu-backdrop ${isMobileMenuOpen ? "is-open" : ""}`}
        onClick={closeMobileMenu}
        aria-hidden="true"
      />

      <nav
        className="site-navigation-shell"
        aria-label="Main"
        onMouseLeave={hideDesktopPlayhead}
      >
        <div className="site-navigation-bar">
          <Link
            className="site-navigation-brand"
            href="/"
            aria-label="Laqta, Ahmad Hamdan"
            onClick={closeMobileMenu}
          >
            <Image
              className="max-w-13"
              src={withBasePath("/images/EnglishLogo.png")}
              alt="Laqta Logo"
              width={52}
              height={52}
              priority
            />
          </Link>

          <div className="site-navigation-links">
            {PRIMARY_NAVIGATION_ITEMS.map((navigationItem) => (
              <Link
                key={navigationItem.label}
                href={navigationItem.href}
                onClick={(event) => {
                  dispatchPinnedSceneNavigationRequest(
                    event,
                    navigationItem.href,
                  );
                }}
                onMouseEnter={(event) => moveDesktopPlayhead(event.currentTarget)}
                onFocus={(event) => moveDesktopPlayhead(event.currentTarget)}
                onBlur={hideDesktopPlayhead}
              >
                {navigationItem.label}
              </Link>
            ))}
            <div
              className="navigation-playhead-indicator"
              ref={navigationPlayheadIndicatorRef}
              aria-hidden="true"
            />
          </div>

          <div className="site-navigation-actions">
            <Link
              className="navigation-cta-button btn"
              href={PRIMARY_CALL_TO_ACTION.href}
              onClick={closeMobileMenu}
            >
              {PRIMARY_CALL_TO_ACTION.label}
            </Link>

            <button
              ref={mobileMenuToggleButtonRef}
              type="button"
              className={`mobile-menu-toggle ${isMobileMenuOpen ? "is-open" : ""}`}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-mega-menu"
              aria-label={
                isMobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              onClick={toggleMobileMenu}
            >
              <span className="mobile-menu-toggle-lines" aria-hidden="true">
                <span className="mobile-menu-toggle-line" />
                <span className="mobile-menu-toggle-line" />
                <span className="mobile-menu-toggle-line" />
              </span>
            </button>
          </div>
        </div>

        <div
          id="mobile-mega-menu"
          className={`mobile-mega-menu ${isMobileMenuOpen ? "is-open" : ""}`}
          aria-hidden={!isMobileMenuOpen}
          inert={!isMobileMenuOpen}
        >
          <div className="mobile-mega-menu-grid">
            {PRIMARY_NAVIGATION_ITEMS.map((navigationItem, itemIndex) => (
              <Link
                key={navigationItem.label}
                href={navigationItem.href}
                className="mobile-mega-menu-card"
                style={
                  {
                    "--mega-menu-item-index": itemIndex,
                  } as CSSProperties
                }
                onClick={(event) => {
                  closeMobileMenu();
                  dispatchPinnedSceneNavigationRequest(
                    event,
                    navigationItem.href,
                  );
                }}
              >
                <div className="mobile-mega-menu-card-top">
                  <strong className="mobile-mega-menu-title">
                    {navigationItem.label}
                  </strong>
                  <span
                    className="mono mobile-mega-menu-arrow"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </div>
                <span className="mobile-mega-menu-description">
                  {navigationItem.description}
                </span>
              </Link>
            ))}
          </div>

          <div className="mobile-mega-menu-footer">
            <p className="mobile-mega-menu-typed-client">
              <span aria-hidden="true">
                {CLIENT_DISPLAY_NAME.slice(0, typedCharacterCount)}
              </span>
              <span
                className={`google-typing-caret ${isTypingInProgress ? "is-typing" : ""}`}
                aria-hidden="true"
              />
            </p>
          </div>
        </div>
      </nav>
    </div>
  );
}