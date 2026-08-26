"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "loading" | "ok" | "error";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage(null);

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        setStatus("error");
        setMessage(data?.error ?? "Something went wrong");
        return;
      }

      setStatus("ok");
      setMessage("You're on the list.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Something went wrong");
    }
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby="waitlist">
      <div className="flex flex-col gap-1.5">
        <h2
          id="waitlist"
          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted"
        >
          Waitlist
        </h2>
        <p className="text-[0.95rem] leading-6 text-ink-soft">
          Leave an email for early access. No marketing blast.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-2.5 sm:flex-row sm:items-stretch"
      >
        <label className="sr-only" htmlFor="waitlist-email">
          Email
        </label>
        <input
          id="waitlist-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          disabled={status === "loading"}
          className="w-full flex-1 border border-rule bg-paper-raised px-3.5 py-2.5 text-[0.95rem] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-faint focus:border-accent focus:shadow-[0_0_0_3px_var(--focus-ring)] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="shrink-0 bg-accent px-5 py-2.5 text-[0.95rem] font-semibold tracking-[-0.01em] text-paper-raised transition-colors duration-200 hover:bg-accent-hover disabled:opacity-60"
        >
          {status === "loading" ? "Saving…" : "Join"}
        </button>
      </form>

      {message ? (
        <p
          role="status"
          className={
            status === "error"
              ? "text-sm text-danger"
              : "text-sm text-ink-muted"
          }
        >
          {message}
        </p>
      ) : null}
    </section>
  );
}
