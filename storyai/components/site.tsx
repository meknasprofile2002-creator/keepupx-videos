import Link from "next/link";
import { ButtonLink, Logo } from "@/components/ui/kit";
import { getProfile } from "@/lib/auth";

export async function SiteHeader() {
  const profile = await getProfile();
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-ink/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-5 md:px-8">
        <Logo />
        <nav aria-label="Site" className="hidden gap-6 text-[15px] text-soft md:flex">
          <Link href="/#demo" className="hover:text-text">Démonstration</Link>
          <Link href="/#fonctions" className="hover:text-text">Fonctionnalités</Link>
          <Link href="/pricing" className="hover:text-text">Tarifs</Link>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          {profile ? <ButtonLink href="/dashboard" size="sm">Mes séries</ButtonLink> : <>
            <ButtonLink href="/login" tone="ghost" size="sm">Connexion</ButtonLink>
            <ButtonLink href="/signup" size="sm">Commencer</ButtonLink></>}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-4 px-5 py-10 text-[15px] text-mute md:px-8">
        <Logo />
        <nav aria-label="Pied de page" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/pricing" className="hover:text-text">Tarifs</Link>
          <Link href="/legal/conditions" className="hover:text-text">Conditions d’utilisation</Link>
          <Link href="/legal/confidentialite" className="hover:text-text">Confidentialité</Link>
          <Link href="/legal/mentions" className="hover:text-text">Mentions légales</Link>
        </nav>
      </div>
    </footer>
  );
}
