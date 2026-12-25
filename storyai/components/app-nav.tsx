"use client";
import { Clapperboard, CreditCard, LogOut, Plus, Settings, Shield, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/kit";
import { browserClient } from "@/lib/supabase/browser";

export async function logout() {
  await browserClient().auth.signOut({ scope: "local" });
  window.location.assign("/");
}

export function AppNav({ email, isAdmin, credits }: { email: string; isAdmin: boolean; credits: number }) {
  const path = usePathname();
  const items = [
    { href: "/dashboard", label: "Séries", icon: Clapperboard, on: path.startsWith("/dashboard") || path.startsWith("/series") },
    { href: "/characters", label: "Personnages", icon: Users, on: path.startsWith("/characters") },
    { href: "/billing", label: "Abonnement", icon: CreditCard, on: path.startsWith("/billing") },
    { href: "/settings", label: "Compte", icon: Settings, on: path.startsWith("/settings") },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: Shield, on: path.startsWith("/admin") }] : []),
  ];
  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line p-4 md:flex">
        <div className="px-2 py-2"><Logo href="/dashboard" /></div>
        <Link href="/series/new" className="mt-6 flex h-11 items-center gap-2 rounded-lg bg-violet px-3 text-[15px] font-medium text-white transition-colors hover:bg-[#7e60ff]"><Plus className="size-4" />Nouvelle série</Link>
        <nav className="mt-4 flex flex-col gap-0.5" aria-label="Navigation principale">
          {items.map(({ href, label, icon: Icon, on }) => (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[15px] transition-colors ${on ? "bg-raised text-text" : "text-soft hover:bg-panel hover:text-text"}`}><Icon className="size-[18px]" />{label}</Link>
          ))}
        </nav>
        <div className="mt-auto space-y-3 border-t border-line pt-4">
          <Link href="/billing" className="block px-3 text-sm text-soft hover:text-text"><span className="font-semibold text-text tabular-nums">{credits}</span> {credits > 1 ? "épisodes restants" : "épisode restant"}</Link>
          <div className="flex items-center justify-between gap-2 px-3 text-sm text-mute">
            <span className="truncate" title={email}>{email}</span>
            <button type="button" onClick={logout} aria-label="Se déconnecter" title="Se déconnecter" className="-m-2 p-2 hover:text-text"><LogOut className="size-4" /></button>
          </div>
        </div>
      </aside>
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-ink px-4 md:hidden">
        <Logo href="/dashboard" />
        <Link href="/series/new" aria-label="Nouvelle série" className="grid size-10 place-items-center rounded-lg bg-violet text-white"><Plus className="size-5" /></Link>
      </header>
      <nav aria-label="Navigation principale" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-ink pb-[env(safe-area-inset-bottom)] md:hidden">
        {items.map(({ href, label, icon: Icon, on }) => (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`flex h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] ${on ? "text-text" : "text-mute"}`}><Icon className={`size-5 ${on ? "text-violet-lit" : ""}`} /><span className="max-w-full truncate">{label}</span></Link>
        ))}
      </nav>
    </>
  );
}
