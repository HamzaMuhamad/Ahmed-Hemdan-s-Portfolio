import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE_BASE_URL, withBasePath } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Request sent",
  description:
    "Your project brief has been sent to Ahmed Hemdan. He'll get back to you soon.",
  alternates: {
    canonical: `${SITE_BASE_URL}/contact/success/`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function ContactSuccessPage() {
  return (
    <div className="contact-page contact-success-page">
      <div className="contact-page-photo" aria-hidden="true" />

      <main
        className="contact-page-main contact-success-main"
        id="main-content"
      >
        <section
          className="contact-success-content"
          aria-labelledby="contact-success-heading"
        >
          <div className="contact-success-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <path
                d="m8 16.5 5.2 5.2L24.5 10"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="contact-success-eyebrow">Brief received</p>
          <h1 id="contact-success-heading">Thanks for reaching out.</h1>
          <p className="contact-success-message">
            Your project brief has been sent successfully. Ahmed will get back
            to you soon.
          </p>
          <div className="contact-success-actions">
            <Link className="contact-success-primary" href="/">
              Back to the portfolio
            </Link>
            <Link className="contact-success-secondary" href="/contact/">
              Send another brief
            </Link>
          </div>
        </section>
      </main>

      <footer className="contact-page-footer">
        <Link className="contact-footer-brand" href="/" aria-label="Laqta home">
          <Image
            className="w-10"
            src={withBasePath("/images/EnglishLogo.png")}
            alt="Laqta Logo"
            width={40}
            height={40}
          />
          <span className="contact-footer-name">Ahmad Hamdan</span>
        </Link>
        <Link className="contact-footer-back-link" href="/">
          ← Back to portfolio
        </Link>
        <p>© 2026 Ahmad Hamdan. All rights reserved.</p>
      </footer>
    </div>
  );
}
