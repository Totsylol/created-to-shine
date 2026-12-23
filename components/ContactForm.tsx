"use client";

import { useState, type FormEvent } from "react";

const CONTACT_RECIPIENT = "createdtoshineministries@gmail.com";
const [contactName, contactDomain] = CONTACT_RECIPIENT.split("@");

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    setFeedback("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      const result = await response.json();
      if (!response.ok) {
        setStatus("error");
        setFeedback(result.message || "Unable to send your message. Please try again.");
        return;
      }
      form.reset();
      setStatus("success");
      setFeedback("Thank you! Your message was sent. We'll get back to you soon.");
    } catch {
      setStatus("error");
      setFeedback("Unable to send your message. Please try again or email us directly.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-navy">
          Name
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          maxLength={100}
          type="text"
          required
          className="mt-1.5 min-h-11 w-full rounded-md border border-gold/40 bg-cream px-3 py-2 text-base text-ink outline-none focus:border-navy"
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-navy">
          Email
        </label>
        <input
          id="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          type="email"
          required
          className="mt-1.5 min-h-11 w-full rounded-md border border-gold/40 bg-cream px-3 py-2 text-base text-ink outline-none focus:border-navy"
        />
      </div>
      <div>
        <label htmlFor="message" className="block text-sm font-medium text-navy">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          maxLength={5000}
          required
          rows={5}
          className="mt-1.5 min-h-11 resize-y w-full rounded-md border border-gold/40 bg-cream px-3 py-2 text-base text-ink outline-none focus:border-navy"
        />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Leave this field blank</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="text-xs leading-relaxed text-ink/75">
        Please do not include private medical information or other sensitive details.
      </p>
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-gold px-5 py-2.5 text-base sm:w-auto font-semibold text-navy transition-colors hover:bg-gold-light disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send Message"}
      </button>
      {feedback && (
        <p role={status === "error" ? "alert" : "status"} className={status === "error" ? "text-sm text-red-800" : "text-sm text-navy"}>
          {feedback}
        </p>
      )}
      <p className="text-sm text-ink/80">
        Prefer email?{" "}
        <a className="wrap-anywhere font-medium text-navy underline" href={`mailto:${CONTACT_RECIPIENT}`}>
          {contactName}@<wbr />{contactDomain}
        </a>
      </p>
    </form>
  );
}
