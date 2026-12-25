import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const base = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const tones = {
  primary: "bg-violet text-white hover:bg-[#7e60ff]",
  secondary: "border border-line bg-raised text-text hover:border-edge",
  ghost: "text-soft hover:bg-raised hover:text-text",
  danger: "border border-bad/40 text-bad hover:bg-bad/10",
};
const sizes = { sm: "h-9 px-3 text-sm", md: "h-11 px-4 text-[15px]", lg: "h-13 px-6 text-base" };
type Style = { tone?: keyof typeof tones; size?: keyof typeof sizes };
const cls = ({ tone = "primary", size = "md" }: Style, extra = "") => `${base} ${tones[tone]} ${sizes[size]} ${extra}`;

export function Button({ tone, size, className, type = "button", ...props }: ComponentProps<"button"> & Style) {
  return <button type={type} className={cls({ tone, size }, className)} {...props} />;
}
export function ButtonLink({ tone, size, className, ...props }: ComponentProps<typeof Link> & Style) {
  return <Link className={cls({ tone, size }, className)} {...props} />;
}

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-soft">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-mute">{hint}</span>}
    </label>
  );
}

export function Badge({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "good" | "warn" | "bad" | "violet" }) {
  const c = { plain: "border-line text-soft", good: "border-good/40 text-good", warn: "border-warn/40 text-warn", bad: "border-bad/40 text-bad", violet: "border-violet-lit/40 text-violet-lit" }[tone];
  return <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${c}`}>{children}</span>;
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const ratio = max > 0 ? Math.min(1, value / max) : 1;
  return (
    <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)} className="h-1.5 overflow-hidden rounded-full bg-line">
      <div className={`h-full rounded-full ${ratio >= 1 ? "bg-warn" : "bg-violet-lit"}`} style={{ width: `${ratio * 100}%` }} />
    </div>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden><rect width="32" height="32" rx="7" fill="#6d4df2" /><path d="M10 6h12a1.5 1.5 0 0 1 1.5 1.5V26L16 20.500 8.500 26V7.500A1.500 1.500 0 0 1 10 6Z" fill="#fff" /><path d="m14 10 5.500 3.200L14 16.400Z" fill="#6d4df2" /></svg>
      StoryAI
    </Link>
  );
}

export function PageHead({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        {sub && <div className="mt-2 max-w-2xl text-soft">{sub}</div>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

/** Fonction absente de l’offre : dit ce qu’elle apporte et où l’obtenir. */
export function Locked({ title, children, plan }: { title: string; children: ReactNode; plan: "Creator" | "Pro" }) {
  return (
    <div className="panel p-6 md:p-8">
      <Badge tone="violet">Offre {plan}</Badge>
      <h2 className="mt-4 text-2xl">{title}</h2>
      <div className="mt-2 max-w-xl text-soft">{children}</div>
      <ButtonLink href="/billing" className="mt-6">Voir les offres</ButtonLink>
    </div>
  );
}
