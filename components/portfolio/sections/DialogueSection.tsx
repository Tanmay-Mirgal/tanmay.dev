"use client";

import { useRef, useState } from "react";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { AnimatePresence, motion } from "motion/react";
import { api } from "@/convex/_generated/api";
import { KineticTextMask } from "@/components/ui/KineticTextMask";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Rule } from "@/components/ui/Rule";
import { EMAIL, LINKS } from "@/lib/links";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OPEN = [0.16, 1, 0.3, 1] as const;

type Status = "idle" | "sending" | "sent";
interface Errors {
  email?: string;
  message?: string;
  form?: string;
}

const field =
  "mt-3 w-full border-0 border-b border-[color-mix(in_srgb,var(--page-ink)_40%,transparent)] bg-transparent px-0 pb-3 pt-1 text-[1.15rem] leading-[1.5] text-[var(--page-ink)] outline-none transition-colors duration-500 [transition-timing-function:var(--ease-gallery)] placeholder:text-[color-mix(in_srgb,var(--page-ink)_35%,transparent)] focus:border-[var(--accent-vermilion)]";

const Label = ({ htmlFor, n, children }: { htmlFor: string; n: string; children: string }) => (
  <label htmlFor={htmlFor} className="t-catalog flex items-center gap-3 opacity-70">
    <span>{n}</span>
    <span>{children}</span>
  </label>
);

/**
 * 04 / Dialogue. Back in the charcoal room, with the sculpture turning slowly behind. The
 * form posts to the Convex `messages` table through `sendMessage`, which validates again on
 * the server, rate-limits per address and ignores honeypot hits.
 */
export function DialogueSection() {
  const send = useMutation(api.messages.sendMessage);
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  const flash = (text: string) => {
    setToast(text);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      flash("Email copied");
    } catch {
      flash("Couldn't copy. The address is on the page.");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    const next: Errors = {};
    if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email address.";
    if (message.trim().length < 10) next.message = "Write at least a sentence so I know what you have in mind.";
    setErrors(next);
    if (next.email || next.message) return;

    setStatus("sending");
    try {
      await send({
        email,
        message,
        ...(subject.trim() ? { subject } : {}),
        ...(website ? { website } : {}),
      });
      setStatus("sent");
    } catch (err) {
      setStatus("idle");
      setErrors({
        form:
          err instanceof ConvexError && typeof err.data === "string"
            ? err.data
            : `Couldn't send that. Email me directly at ${EMAIL}.`,
      });
    }
  };

  const reset = () => {
    setStatus("idle");
    setErrors({});
    setEmail("");
    setSubject("");
    setMessage("");
  };

  return (
    <section
      id="dialogue"
      data-room="void"
      aria-labelledby="dialogue-title"
      className="relative flex min-h-[100svh] flex-col pt-[var(--section-y)]"
    >
      <div className="shell flex-1">
        <p className="t-catalog mb-[clamp(2rem,5vw,4rem)] flex items-center gap-3 opacity-70">
          <span>[ 05 ]</span>
          <span aria-hidden="true" className="h-px w-10 bg-current" />
          <span id="dialogue-title">Technical dialogue</span>
        </p>

        <KineticTextMask
          as="h2"
          by="lines"
          text="Let's build *something that holds up.*"
          className="t-display max-w-[14ch] italic"
        />

        <div className="mt-[var(--block-gap)] grid gap-x-[clamp(2rem,6vw,8rem)] gap-y-16 lg:grid-cols-12">
          {/* The note */}
          <div className="min-h-[26rem] lg:col-span-6">
            <AnimatePresence mode="wait" initial={false}>
              {status !== "sent" ? (
                <motion.form
                  key="form"
                  onSubmit={submit}
                  noValidate
                  initial={{ y: 24, clipPath: "inset(0 0 100% 0)" }}
                  animate={{ y: 0, clipPath: "inset(0 0 -20% 0)" }}
                  exit={{ y: -24, clipPath: "inset(100% 0 0 0)" }}
                  transition={{ duration: 0.8, ease: OPEN }}
                  className="space-y-[clamp(2rem,4vw,2.75rem)]"
                >
                  <div>
                    <Label htmlFor="fromEmail" n="[ a ]">
                      Your email
                    </Label>
                    <input
                      id="fromEmail"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@studio.com"
                      autoComplete="email"
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "err-email" : undefined}
                      className={field}
                    />
                    {errors.email && (
                      <p id="err-email" role="alert" className="t-catalog mt-3 normal-case tracking-normal text-[var(--accent-vermilion)]">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="subject" n="[ b ]">
                      Subject (optional)
                    </Label>
                    <input
                      id="subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="A project, a role, a question"
                      autoComplete="off"
                      maxLength={150}
                      className={field}
                    />
                  </div>

                  <div>
                    <Label htmlFor="payload" n="[ c ]">
                      Your note
                    </Label>
                    <textarea
                      id="payload"
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="A few lines about what you have in mind"
                      maxLength={4000}
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? "err-message" : undefined}
                      className={`${field} resize-none`}
                    />
                    {errors.message && (
                      <p id="err-message" role="alert" className="t-catalog mt-3 normal-case tracking-normal text-[var(--accent-vermilion)]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {/* Honeypot: invisible to people, tempting to bots */}
                  <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                    <label>
                      Website
                      <input type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                    </label>
                  </div>

                  {errors.form && (
                    <p role="alert" className="max-w-[48ch] border-l border-[var(--accent-vermilion)] pl-4 text-[0.95rem] text-[var(--accent-vermilion)]">
                      {errors.form}
                    </p>
                  )}

                  <MagneticButton type="submit" diameter={148} cursor="SEND" disabled={status === "sending"}>
                    {status === "sending" ? "Sending" : "Transmit Note"}
                  </MagneticButton>
                </motion.form>
              ) : (
                <motion.div
                  key="sent"
                  role="status"
                  initial={{ y: 24, clipPath: "inset(0 0 100% 0)" }}
                  animate={{ y: 0, clipPath: "inset(0 0 -20% 0)" }}
                  exit={{ y: -24, clipPath: "inset(100% 0 0 0)" }}
                  transition={{ duration: 0.8, ease: OPEN }}
                  className="max-w-[34rem] space-y-6"
                >
                  <p className="t-serif text-[clamp(2.6rem,5vw,4.6rem)] italic leading-[1]">Note received.</p>
                  <p className="text-[1.02rem] leading-[1.7] opacity-80">
                    It&rsquo;s stored and I&rsquo;ll read it. If it&rsquo;s urgent, write to{" "}
                    <a href={`mailto:${EMAIL}`} className="u-link">
                      {EMAIL}
                    </a>{" "}
                    directly.
                  </p>
                  <button type="button" onClick={reset} className="t-catalog u-link py-2">
                    Write another
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Direct lines; the sculpture turns behind this column on wide screens */}
          <div className="lg:col-span-5 lg:col-start-8">
            <p className="t-catalog mb-4 opacity-70">Or write directly</p>
            <button
              type="button"
              onClick={copyEmail}
              data-cursor="COPY"
              aria-label={`Copy email address ${EMAIL}`}
              className="t-serif block break-all text-left text-[clamp(1.5rem,3vw,2.6rem)] italic leading-[1.1] transition-colors duration-500 [transition-timing-function:var(--ease-gallery)] hover:text-[var(--accent-vermilion)]"
            >
              {EMAIL}
            </button>
            <p className="t-catalog mt-3 opacity-55">Click to copy</p>

            <ul className="mt-[clamp(2.5rem,5vw,3.5rem)]">
              <Rule />
              {(
                [
                  ["GitHub", LINKS.github],
                  ["LinkedIn", LINKS.linkedin],
                  ["LeetCode", LINKS.leetcode],
                  ["Résumé", LINKS.resume],
                  ["CV", LINKS.cv],
                ] as const
              ).map(([name, href]) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between py-4">
                    <span className="t-syne text-[0.85rem] !leading-none transition-transform duration-700 [transition-timing-function:var(--ease-gallery)] group-hover:translate-x-2">
                      {name}
                    </span>
                    <span aria-hidden="true" className="t-catalog">
                      ↗
                    </span>
                  </a>
                  <Rule />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <footer className="shell mt-[var(--block-gap)] pb-28 sm:pb-8">
        <Rule />
        <div className="flex flex-col gap-3 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-catalog opacity-60">© 2026 Tanmay Mirgal</p>
          <p className="t-catalog opacity-60">Next.js / Convex / Three.js / GSAP</p>
          <a href="#top" className="t-catalog u-link w-fit py-1">
            Back to the index ↑
          </a>
        </div>
      </footer>

      {/* Toast */}
      <div aria-live="polite" className="pointer-events-none fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 sm:bottom-6">
        <AnimatePresence>
          {toast && (
            <motion.p
              initial={{ y: 24, clipPath: "inset(0 0 100% 0)" }}
              animate={{ y: 0, clipPath: "inset(0 0 0% 0)" }}
              exit={{ y: 24, clipPath: "inset(100% 0 0 0)" }}
              transition={{ duration: 0.6, ease: OPEN }}
              className="t-catalog bg-[#F2EDE4] px-5 py-3 text-[#0E0D0C]"
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
