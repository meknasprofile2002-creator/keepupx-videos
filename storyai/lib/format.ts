import type { Entitlements } from "@/lib/types";

export const euros = (cents: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
export const day = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" }).format(new Date(iso));
export const count = (n: number, one: string, many = `${one}s`) => `${new Intl.NumberFormat("fr-FR").format(n)} ${Math.abs(n) > 1 ? many : one}`;
export const creditsLeft = (e: Entitlements) => Math.max(0, e.plan.max_episodes_month - e.episodes_used) + e.bonus_credits;
export const seconds = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60}` : ""}`);
