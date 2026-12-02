/** A 1px hairline in the current ink. `data-rule` lets useRuleReveal draw it in on scroll. */
export function Rule({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-rule
      className={`block h-px w-full bg-[color-mix(in_srgb,var(--page-ink)_26%,transparent)] ${className}`}
    />
  );
}
