"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  function resizeTextareaToFitContent(textareaElement: HTMLTextAreaElement) {
    textareaElement.style.height = "auto";
    textareaElement.style.height = `${textareaElement.scrollHeight + textareaElement.offsetHeight - textareaElement.clientHeight}px`;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // PLACEHOLDER: This confirms locally and does not send or store the brief.
    setSubmitted(true);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="contact-form"
    >
      <div className="contact-form-field">
        <label
          htmlFor="name"
          className="contact-form-label"
        >
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className="contact-form-control"
        />
      </div>

      <div className="contact-form-field">
        <label
          htmlFor="email"
          className="contact-form-label"
        >
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="contact-form-control"
        />
      </div>

      <div className="contact-form-field">
        <label
          htmlFor="phone"
          className="contact-form-label"
        >
          Phone
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          className="contact-form-control"
        />
      </div>

      <div className="contact-form-field">
        <label
          htmlFor="budget"
          className="contact-form-label"
        >
          Budget range
        </label>
        <input
          id="budget"
          name="budget"
          type="text"
          placeholder="e.g. $500 – $2,000"
          className="contact-form-control"
        />
      </div>

      <div className="contact-form-field contact-form-field--wide">
        <label
          htmlFor="brief"
          className="contact-form-label"
        >
          What do you need?
        </label>
        <textarea
          id="brief"
          name="brief"
          rows={3}
          required
          placeholder="Type of video, length, deadline, links to references..."
          className="contact-form-control contact-form-textarea"
          onInput={(event) => resizeTextareaToFitContent(event.currentTarget)}
        />
      </div>

      <button
        type="submit"
        className="contact-form-submit contact-form-field--wide"
      >
        Send request
      </button>

      <p
        role="status"
        aria-live="polite"
        className="contact-form-status contact-form-field--wide"
      >
        {submitted ? "Brief received — thank you! I'll reply within 24 hours." : ""}
      </p>
    </form>
  );
}
