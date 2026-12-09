"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { PRIMARY_NAVIGATION_ITEMS } from "../../data/navigation";
import { withBasePath } from "@/lib/siteConfig";

const footerNameWords = [
  {
    word: "Ahmad",
    letters: [
      { character: "A", key: "ahmad-letter-a" },
      { character: "h", key: "ahmad-letter-h" },
      { character: "m", key: "ahmad-letter-m" },
      { character: "e", key: "ahmad-letter-lowercase-e" },
      { character: "d", key: "ahmad-letter-d" },
    ],
  },
  {
    word: "Hamdan",
    letters: [
      { character: "H", key: "hamdan-letter-h" },
      { character: "e", key: "hamdan-letter-first-e" },
      { character: "m", key: "hamdan-letter-m" },
      { character: "d", key: "hamdan-letter-d" },
      { character: "a", key: "hamdan-letter-second-a" },
      { character: "n", key: "hamdan-letter-n" },
    ],
  },
] as const;

// PLACEHOLDER: Replace these links with Ahmad's approved social profile URLs.
const footerSocialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/hamdoo_2002_5/" },
  { label: "Facebook", href: "https://www.facebook.com/Hamdoon20025" },
  { label: "WhatsApp", href: "https://wa.me/201129673624?text=Hi%20Ahmad%2C%20I%20want%20to%20start%20a%20project" },
];

export default function PortfolioFooter() {
  const footerSectionRef = useRef<HTMLElement>(null);
  const footerNameRef = useRef<HTMLHeadingElement>(null);
  const backToTopButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const footerSection = footerSectionRef.current;
    const footerName = footerNameRef.current;
    const backToTopButton = backToTopButtonRef.current;
    if (!footerSection || !footerName || !backToTopButton) return;

    const fitFooterNameToViewport = () => {
      const isMobileLayout = window.matchMedia("(max-width: 720px)").matches;
      const availableNameWidth = footerName.clientWidth;
      if (availableNameWidth <= 0) return;

      const maximumFontSize = window.innerHeight * (isMobileLayout ? 0.165 : 0.3);
      const initialFontSize = Math.min(maximumFontSize, isMobileLayout ? 164 : 320);
      const footerNameFont = getComputedStyle(footerName);
      const canvas = document.createElement("canvas");
      const drawingContext = canvas.getContext("2d");
      if (!drawingContext) return;

      drawingContext.font = `500 ${initialFontSize}px ${footerNameFont.fontFamily}`;
      const measuredWordWidths = footerNameWords.map(({ word }) => drawingContext.measureText(word).width);
      const approximateLetterSpacing = initialFontSize * 0.065;
      const characterCount = footerNameWords.reduce((total, { word }) => total + word.length, 0);
      const estimatedNameWidth = isMobileLayout
        ? Math.max(...measuredWordWidths)
          - approximateLetterSpacing * Math.max(...footerNameWords.map(({ word }) => word.length))
        : measuredWordWidths.reduce((total, wordWidth) => total + wordWidth, 0)
          - approximateLetterSpacing * characterCount
          + initialFontSize * 0.16;

      let fittedFontSize = Math.max(
        24,
        Math.min(initialFontSize, initialFontSize * availableNameWidth / Math.max(estimatedNameWidth, 1)),
      );
      footerName.style.fontSize = `${fittedFontSize}px`;

      for (let fittingPass = 0; fittingPass < 3; fittingPass += 1) {
        const renderedWordWidths = Array.from(
          footerName.querySelectorAll<HTMLElement>(".footer-name-word"),
          (footerNameWord) => footerNameWord.getBoundingClientRect().width,
        );
        const renderedNameWidth = isMobileLayout
          ? Math.max(...renderedWordWidths)
          : renderedWordWidths.reduce((total, wordWidth) => total + wordWidth, 0)
            + Number.parseFloat(footerNameFont.columnGap);
        if (renderedNameWidth <= availableNameWidth) break;

        fittedFontSize *= (availableNameWidth / renderedNameWidth) * 0.98;
        footerName.style.fontSize = `${fittedFontSize}px`;
      }
    };

    const updateBackToTopVisibility = () => {
      const shouldShowButton = window.scrollY >= window.innerHeight * 0.6;
      const footerBounds = footerSection.getBoundingClientRect();
      const isFooterVisible =
        footerBounds.top < window.innerHeight && footerBounds.bottom > 0;
      backToTopButton.classList.toggle("is-visible", shouldShowButton);
      backToTopButton.classList.toggle("is-over-footer", isFooterVisible);
      backToTopButton.setAttribute("aria-hidden", String(!shouldShowButton));
      backToTopButton.tabIndex = shouldShowButton ? 0 : -1;
    };

    fitFooterNameToViewport();
    window.addEventListener("resize", fitFooterNameToViewport, { passive: true });
    document.fonts?.ready.then(fitFooterNameToViewport);

    window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
    updateBackToTopVisibility();

    const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotionPreference.matches) {
      return () => {
        window.removeEventListener("resize", fitFooterNameToViewport);
        window.removeEventListener("scroll", updateBackToTopVisibility);
      };
    }

    let isDisposed = false;
    let transitionObserver: IntersectionObserver | undefined;
    let revertFooterMotion: (() => void) | undefined;

    const initializeFooterMotion = async () => {
      try {
        const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (isDisposed || reducedMotionPreference.matches) return;

        gsap.registerPlugin(ScrollTrigger);
        const footerSocialButtons = footerSection.querySelectorAll(".footer-social-link");
        const footerBottomRow = footerSection.querySelector(".footer-bottom-row");
        const footerLensMark = footerSection.querySelector(".footer-lens-mark");
        if (!footerBottomRow || !footerLensMark) return;

        const footerMotionContext = gsap.context(() => {
          const footerScrollTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: footerSection,
              start: "top 80%",
              end: "top 20%",
              scrub: 0.6  ,
            },
          });

          footerScrollTimeline
            .fromTo(
              footerName.querySelectorAll(".footer-name-letter"),
              { autoAlpha: 0, y: 58 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.7,
                stagger: 0.045,
                ease: "power3.out",
              },
              0,
            )
            .fromTo(
              footerSocialButtons,
              { autoAlpha: 0, y: 22 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.45,
                stagger: 0.1,
                ease: "power2.out",
              },
              0.42,
            )
            .fromTo(
              footerBottomRow,
              { autoAlpha: 0, y: 18 },
              { autoAlpha: 1, y: 0, duration: 0.36, ease: "power2.out" },
              0.72,
            );

          gsap.to(footerLensMark, {
            rotation: 360,
            ease: "none",
            scrollTrigger: {
              trigger: footerSection,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          });
        }, footerSection);
        revertFooterMotion = () => footerMotionContext.revert();
      } catch (error) {
        console.error("Unable to load footer motion; keeping the footer visible without animation.", error);
      }
    };

    const handleReducedMotionPreferenceChange = () => {
      if (!reducedMotionPreference.matches) return;
      transitionObserver?.disconnect();
      revertFooterMotion?.();
      revertFooterMotion = undefined;
    };

    reducedMotionPreference.addEventListener("change", handleReducedMotionPreferenceChange);
    transitionObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          transitionObserver?.disconnect();
          void initializeFooterMotion();
        }
      },
      { rootMargin: "200px" },
    );
    transitionObserver.observe(footerSection);

    return () => {
      isDisposed = true;
      transitionObserver?.disconnect();
      revertFooterMotion?.();
      reducedMotionPreference.removeEventListener("change", handleReducedMotionPreferenceChange);
      window.removeEventListener("resize", fitFooterNameToViewport);
      window.removeEventListener("scroll", updateBackToTopVisibility);
    };
  }, []);

  const handleBackToTop = () => {
    const isReducedMotionPreferred = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo({
      top: 0,
      behavior: isReducedMotionPreferred ? "auto" : "smooth",
    });
    document.documentElement.style.scrollBehavior = previousScrollBehavior;
  };

  return (
    <>
      <footer ref={footerSectionRef} className="portfolio-footer" id="contact-footer">
        <svg
          className="portfolio-footer-top-curve"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 72 C360 28 1080 28 1440 72 L1440 120 L0 120 Z" />
        </svg>
        <div className="portfolio-footer-top-row">
          <img
            className="portfolio-footer-logo w-25"
            src={withBasePath("/images/EnglishLogo.png")}
            alt="Laqta Logo"
          />

          <nav className="portfolio-footer-navigation" aria-label="Footer navigation">
            {PRIMARY_NAVIGATION_ITEMS.map((navigationItem) => (
              <Link href={navigationItem.href} key={navigationItem.label}>
                {navigationItem.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="portfolio-footer-main">
          <h2
            className="footer-name"
            ref={footerNameRef}
            aria-label="Ahmad Hamdan"
          >
            {footerNameWords.map(({ word, letters }) => (
              <span className="footer-name-word" key={word}>
                {letters.map(({ character, key }) => (
                  <span
                    className="footer-name-letter"
                    key={key}
                    aria-hidden="true"
                  >
                    {character}
                  </span>
                ))}
              </span>
            ))}
          </h2>
          <nav className="footer-social-links" aria-label="Social profiles">
            {footerSocialLinks.map((socialLink) => (
              <a
                className="footer-social-link"
                href={socialLink.href}
                key={socialLink.label}
                target="_blank"
                rel="noreferrer"
              >
                <span>{socialLink.label}</span>
                <span className="footer-social-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-bottom-row">
          <p className="flex gap-1 items-center">© 2026 Ahmed Hemdan · 
            <img
              className="w-10"
              src={withBasePath("/images/EnglishLogo.png")}
              alt="Laqta Logo"
            />
          </p>



          {/* PLACEHOLDER: Replace the developer name and link with approved credit details. */}
          <p>
            Site by{" "}
            <a className="footer-developer-credit" target="_blank" href="https://github.com/HamzaMuhamad">
              Hamzawe <span aria-hidden="true">↗</span>
            </a>
          </p>
        </div>
      </footer>

      <button
        className="back-to-top"
        type="button"
        aria-label="Back to top"
        aria-hidden="true"
        tabIndex={-1}
        onClick={handleBackToTop}
        ref={backToTopButtonRef}
      >
        <span aria-hidden="true">↑</span>
      </button>
    </>
  );
}
