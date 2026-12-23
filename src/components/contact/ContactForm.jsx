"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { FiCheckCircle, FiSend } from "react-icons/fi";

// Right column inside the unified Contact card: managed with React Hook Form
export default function ContactForm() {
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  // Handle validated form submission
  const onSubmit = async () => {
    setSuccessMessage("");
    await new Promise((resolve) => setTimeout(resolve, 350));
    setSuccessMessage(
      "Thank you for reaching out! Our team has received your message and will reply soon."
    );
    reset();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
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
            {/* Full Name */}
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
                placeholder="Your name"
                {...register("name", {
                  required: "Full name is required.",
                  minLength: {
                    value: 2,
                    message: "Name must be at least 2 characters.",
                  },
                })}
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email Address */}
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
                placeholder="you@example.com"
                {...register("email", {
                  required: "Email address is required.",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Please enter a valid email address.",
                  },
                })}
                className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-medium text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>

          {/* Subject */}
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
              placeholder="e.g. Appointment inquiry or rescheduling"
              {...register("subject", {
                required: "Subject is required.",
                minLength: {
                  value: 3,
                  message: "Subject must be at least 3 characters.",
                },
              })}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            {errors.subject && (
              <p className="mt-1 text-xs font-medium text-red-500">
                {errors.subject.message}
              </p>
            )}
          </div>

          {/* Message */}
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
              placeholder="Write your question or details here..."
              {...register("message", {
                required: "Message is required.",
                minLength: {
                  value: 10,
                  message: "Message must be at least 10 characters.",
                },
              })}
              className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            {errors.message && (
              <p className="mt-1 text-xs font-medium text-red-500">
                {errors.message.message}
              </p>
            )}
          </div>

          {successMessage && (
            <div className="flex items-start gap-2 rounded-xl border border-secondary/30 bg-secondary-soft px-3.5 py-3 text-xs font-medium text-secondary sm:text-sm">
              <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover disabled:opacity-60 sm:w-auto cursor-pointer"
        >
          <FiSend className="h-4 w-4" />
          <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
        </button>
      </div>
    </form>
  );
}
