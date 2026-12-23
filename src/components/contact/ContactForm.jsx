"use client";

import { useState } from "react";
import { FiCheckCircle, FiSend } from "react-icons/fi";

// Right column inside the unified Contact card: inquiry form
export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (subject.trim().length < 3) {
      setError("Please enter a subject for your message.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Please write a message of at least 10 characters.");
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(
        "Thank you for reaching out! Our team has received your message and will reply soon."
      );
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    }, 350);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex h-full flex-col justify-between bg-surface p-6 sm:p-8 lg:p-10"
    >
      <div>
        <div className="text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
            Send a Message
          </p>
          <h2 className="mt-1.5 text-2xl font-bold text-foreground">
            How Can We Assist You?
          </h2>
        </div>

        <div className="mt-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-subject"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Appointment inquiry or rescheduling"
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your question or details here..."
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-500">
              {error}
            </p>
          )}

          {success && (
            <div className="flex items-start gap-2 rounded-xl border border-secondary/30 bg-secondary-soft px-3.5 py-3 text-xs font-medium text-secondary sm:text-sm">
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-60 sm:w-auto cursor-pointer"
        >
          <FiSend className="h-4 w-4" />
          <span>{submitting ? "Sending..." : "Send Message"}</span>
        </button>
      </div>
    </form>
  );
}
