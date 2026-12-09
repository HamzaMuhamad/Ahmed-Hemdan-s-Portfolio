import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { SITE_BASE_URL, withBasePath } from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Book a video ad edit with Ahmed Hemdan (Laqta). Send your brief or reach out directly.",
  alternates: {
    canonical: `${SITE_BASE_URL}/contact/`,
  },
};

// PLACEHOLDER: Replace these destinations with Ahmed's approved contact details.
const contactEmailHref = "mailto:ahmedhemdan011176@gmail.com";
const providerWhatsAppNumber =
  process.env.NEXT_PUBLIC_PROVIDER_WHATSAPP_NUMBER?.replace(/\D/g, "") ?? "";
const contactPhoneHref = /^\d{8,15}$/.test(providerWhatsAppNumber)
  ? `tel:+${providerWhatsAppNumber}`
  : undefined;
const contactWhatsAppHref = /^\d{8,15}$/.test(providerWhatsAppNumber)
  ? `https://wa.me/${providerWhatsAppNumber}`
  : undefined;

function CallIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3.08 5.18 2 2 0 0 1 5.07 3h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L9 10.7a16 16 0 0 0 4.3 4.3l1.24-1.24a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92Z" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M20.2 11.6a8.2 8.2 0 0 1-12.1 7.2L4 20l1.2-3.9a8.2 8.2 0 1 1 15-4.5Z" />
      <path
        fill="currentColor"
        stroke="none"
        d="M8.2 7.8c.2-.4.4-.5.8-.5h.6c.2 0 .4.1.5.3l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.2.2-.2.3-.1.5.4.7 1 1.3 1.7 1.7.2.1.3.1.5-.1l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.2.1.3.3.3.5v.6c0 .4-.1.6-.5.8-.5.2-1.3.2-2.7-.4-1.7-.8-3.1-2.2-3.9-3.9-.6-1.4-.6-2.2-.4-2.7Z"
      />
    </svg>
  );
}

function EmailIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <div className="contact-page">
      <div className="contact-page-photo" aria-hidden="true" />

      <main className="contact-page-main" id="main-content">
        <div className="contact-page-content">
          <header className="contact-page-header">
            <h1>Tell me about your project.</h1>
            <p>Fill in the brief and I&apos;ll get back to you within 24 hours.</p>
          </header>

          <nav className="contact-icon-links" aria-label="Quick contact links">
            {contactPhoneHref ? (
              <Link
                className="contact-icon-link"
                href={contactPhoneHref}
                title="Call Ahmed"
                aria-label="Call Ahmed"
              >
                <CallIcon />
              </Link>
            ) : (
              <span
                className="contact-icon-link"
                aria-hidden="true"
              >
                <CallIcon />
              </span>
            )}
            {contactWhatsAppHref ? (
              <Link
                className="contact-icon-link"
                href={contactWhatsAppHref}
                title="Chat with Ahmed on WhatsApp"
                aria-label="Chat with Ahmed on WhatsApp"
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
              </Link>
            ) : (
              <span
                className="contact-icon-link"
                aria-hidden="true"
              >
                <WhatsAppIcon />
              </span>
            )}
            <a
              className="contact-icon-link"
              href={contactEmailHref}
              title="Email — briefs & files"
              aria-label="Email — briefs and files"
            >
              <EmailIcon />
            </a>
          </nav>

          <ContactForm />
        </div>
      </main>

      <footer className="contact-page-footer">
        <Link className="contact-footer-brand" href="/" aria-label="Laqta home">
          <img
            className="w-10"
            src={withBasePath("/images/EnglishLogo.png")}
            alt="Laqta Logo"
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
