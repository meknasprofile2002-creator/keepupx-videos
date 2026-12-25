import type { Metadata } from "next";
import { PlanCards } from "@/components/plans";
import { SiteFooter, SiteHeader } from "@/components/site";
import { ButtonLink } from "@/components/ui/kit";
import { getProfile } from "@/lib/auth";
import { getPlans } from "@/lib/data";

export const metadata: Metadata = { title: "Tarifs", description: "Une offre gratuite pour écrire tes premiers épisodes, deux abonnements pour publier chaque semaine." };

const FAQ = [
  ["Qu’est-ce qu’un épisode dans mon quota ?", "Chaque écriture ou réécriture d’un épisode par l’IA compte pour un. Tes modifications à la main sont illimitées, et une génération qui échoue n’est jamais décomptée."],
  ["Que se passe-t-il si je résilie ?", "Tu gardes ton offre jusqu’à la fin du mois payé, puis tu passes en Free. Tes séries restent accessibles, même si tu dépasses la limite : tu ne peux simplement plus en créer."],
  ["Est-ce que StoryAI génère les images et les vidéos ?", "Pas encore. L’offre Pro écrit les prompts, à coller dans l’outil d’image ou de vidéo de ton choix."],
  ["Quand mes compteurs sont-ils remis à zéro ?", "Le premier jour de chaque mois. Les épisodes non utilisés ne se reportent pas."],
] as const;

export default async function Pricing() {
  const [plans, profile] = await Promise.all([getPlans(), getProfile()]);
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
        <h1 className="text-4xl md:text-6xl">Tarifs</h1>
        <p className="mb-12 mt-4 max-w-xl text-lg text-soft">Écris gratuitement, abonne-toi quand tu publies régulièrement.</p>
        <PlanCards plans={plans.filter((p) => p.is_active)} action={(p) => <ButtonLink className="w-full" tone={p.id === "creator" ? "primary" : "secondary"}
          href={profile ? (p.id === "free" ? "/dashboard" : "/billing") : p.id === "free" ? "/signup" : "/signup?next=/billing"}>{p.id === "free" ? (profile ? "Mes séries" : "Créer mon compte") : `Choisir ${p.name}`}</ButtonLink>} />
        <section className="mt-24 max-w-3xl"><h2 className="mb-6 text-3xl">Questions fréquentes</h2>
          {FAQ.map(([q, a]) => <details key={q} className="border-t border-line py-5"><summary className="text-lg font-medium">{q}</summary><p className="mt-3 text-soft">{a}</p></details>)}
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
