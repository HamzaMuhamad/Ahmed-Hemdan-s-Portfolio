"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type ContactSubmissionStatus = "idle" | "sending" | "error";

interface ContactSubmissionResponse {
  ok: boolean;
}

function isContactSubmissionResponse(
  responseBody: unknown,
): responseBody is ContactSubmissionResponse {
  return (
    typeof responseBody === "object" &&
    responseBody !== null &&
    "ok" in responseBody &&
    responseBody.ok === true
  );
}

export function ContactForm() {
  const router = useRouter();
  const [submissionStatus, setSubmissionStatus] =
    useState<ContactSubmissionStatus>("idle");

  function resizeTextareaToFitContent(textareaElement: HTMLTextAreaElement) {
    textareaElement.style.height = "auto";
    textareaElement.style.height = `${textareaElement.scrollHeight + textareaElement.offsetHeight - textareaElement.clientHeight}px`;
  }

  function handleFormChange() {
    setSubmissionStatus((currentStatus) =>
      currentStatus === "sending" ? currentStatus : "idle",
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionStatus === "sending") return;

    const submittedForm = event.currentTarget;
    const formData = new FormData(submittedForm);
    const requestBody = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      budget: String(formData.get("budget") ?? ""),
      message: String(formData.get("message") ?? ""),
      website: String(formData.get("website") ?? ""),
    };

    setSubmissionStatus("sending");

    try {
      const contactApiUrl =
        process.env.NEXT_PUBLIC_CONTACT_API_URL || "/api/contact";
      const response = await fetch(contactApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      let responseBody: unknown;
      try {
        responseBody = await response.json();
      } catch {
        setSubmissionStatus("error");
        return;
      }

      if (!response.ok || !isContactSubmissionResponse(responseBody)) {
        setSubmissionStatus("error");
        return;
      }

      router.push("/contact/success/");
    } catch {
      setSubmissionStatus("error");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onChange={handleFormChange}
      className="contact-form"
    >
      <div className="contact-form-field">
        <label htmlFor="name" className="contact-form-label">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={100}
          required
          className="contact-form-control"
        />
      </div>

      <div className="contact-form-field">
        <label htmlFor="email" className="contact-form-label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          className="contact-form-control"
        />
      </div>

      <div className="contact-form-field">
        <label htmlFor="phone" className="contact-form-label">
          Phone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={30}
          required
          className="contact-form-control"
        />
      </div>

      <div className="contact-form-field">
        <label htmlFor="budget" className="contact-form-label">
          Budget range
        </label>
        <input
          id="budget"
          name="budget"
          type="text"
          maxLength={100}
          placeholder="e.g. $500 – $2,000"
          className="contact-form-control"
        />
      </div>

      <div className="contact-form-field contact-form-field--wide">
        <label htmlFor="message" className="contact-form-label">
          What do you need?
        </label>
        <textarea
          id="message"
          name="message"
          rows={3}
          maxLength={1000}
          required
          placeholder="Type of video, length, deadline, links to references..."
          className="contact-form-control contact-form-textarea"
          onInput={(event) => resizeTextareaToFitContent(event.currentTarget)}
        />
      </div>

      <div className="contact-form-honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <button
        type="submit"
        className="contact-form-submit contact-form-field--wide"
        disabled={submissionStatus === "sending"}
      >
        {submissionStatus === "sending" ? "Sending..." : "Send request"}
      </button>

      <p
        role="status"
        aria-live="polite"
        className={`contact-form-status contact-form-field--wide${submissionStatus === "error" ? " contact-form-status--error" : ""}`}
      >
        {submissionStatus === "error" &&
          "We couldn't send your request. Please try again or contact Ahmed by email."}
      </p>
    </form>
  );
}
