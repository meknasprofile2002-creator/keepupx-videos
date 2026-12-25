import { ButtonLink, Logo } from "@/components/ui/kit";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-5 py-24">
      <Logo />
      <h1 className="mt-12 text-4xl">Cette scène a été coupée au montage</h1>
      <p className="mt-3 text-soft">La page n’existe pas, ou elle a été supprimée.</p>
      <ButtonLink href="/dashboard" className="mt-8">Retrouver mes séries</ButtonLink>
    </main>
  );
}
