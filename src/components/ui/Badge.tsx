import type { ReactNode } from "react";

export type BadgeTone = "new" | "confirmed" | "completed" | "cancelled" | "neutral";

// Бүх хослол AA: ink/accent-tint 10.98, ink/primary-tint 10.60,
// white/primary 5.06, ink/line 8.80, ink/white 13.15
const tones: Record<BadgeTone, string> = {
  new: "bg-accent-tint text-ink",
  confirmed: "bg-primary-tint text-ink",
  completed: "bg-primary text-white",
  cancelled: "bg-line text-ink",
  neutral: "border border-line bg-white text-ink",
};

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-input px-2.5 py-0.5 text-body font-medium whitespace-nowrap ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
