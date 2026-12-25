import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site";
import { getPlans } from "@/lib/data";

// BROUILLONS : à compléter (champs entre crochets) et à faire relire par un juriste avant l’ouverture.
const PAGES: Record<string, { title: string; sections: [string, string][] }> = {
  conditions: { title: "Conditions d’utilisation", sections: [
    ["Le service", "StoryAI aide à écrire des séries à l’aide d’une intelligence artificielle. Les textes proposés peuvent contenir des erreurs ou des ressemblances involontaires : relis-les avant de les publier."],
    ["Tes contenus", "Tu gardes les droits sur tes idées et sur les textes que tu crées avec StoryAI, dans les limites prévues par la loi. Tu es responsable de ce que tu publies, et du respect des règles d’étiquetage des contenus générés par IA de chaque plateforme."],
    ["Abonnement", "Les offres payantes sont facturées chaque mois par Stripe et reconduites jusqu’à résiliation. Tu résilies en ligne à tout moment ; l’accès continue jusqu’à la fin de la période payée. [Droit de rétractation de 14 jours : préciser la procédure et l’accord d’exécution immédiate.]"],
    ["Usage raisonnable", "Les offres sont destinées à un usage personnel ou professionnel par une seule personne. « Séries illimitées » signifie sans plafond de séries conservées, dans la limite de {stories} créations par mois. L’automatisation, la revente d’accès et le partage de compte sont interdits."],
    ["Contenus interdits", "Sont interdits les contenus illégaux, haineux, sexuels impliquant des mineurs, ou qui visent une personne réelle. Un compte peut être suspendu en cas d’abus."],
    ["Droit applicable", "[Droit applicable, médiateur de la consommation et juridiction compétente à compléter.]"],
  ] },
  confidentialite: { title: "Politique de confidentialité", sections: [
    ["Données collectées", "Ton adresse e-mail, ton nom affiché, tes séries et l’historique de tes générations. Tes données de carte sont saisies chez Stripe : StoryAI ne les reçoit jamais."],
    ["Utilisation", "Elles servent à fournir le service, à facturer et à prévenir les abus. Elles ne sont ni vendues ni utilisées pour de la publicité."],
    ["Sous-traitants", "Supabase héberge la base de données et les comptes, Stripe traite les paiements, Anthropic reçoit le texte de tes séries pour écrire les épisodes. [Préciser hébergeur, régions et garanties de transfert hors UE.]"],
    ["Durée", "Tes données sont conservées tant que ton compte existe. Tu peux le supprimer dans les paramètres : tes séries sont effacées aussitôt. Les pièces comptables sont conservées pendant la durée légale."],
    ["Tes droits", "Tu peux demander l’accès, la rectification, l’effacement ou la portabilité de tes données à [adresse de contact], et saisir la CNIL."],
    ["Cookies", "StoryAI n’utilise que les cookies nécessaires à la connexion."],
  ] },
  mentions: { title: "Mentions légales", sections: [
    ["Éditeur", "[Raison sociale, forme juridique, capital, SIREN, adresse, numéro de TVA, e-mail et téléphone.]"],
    ["Directeur de la publication", "[Nom.]"], ["Hébergement", "[Nom, adresse et téléphone de l’hébergeur.]"],
  ] },
};

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  return { title: PAGES[(await params).slug]?.title };
}

export default async function Legal({ params }: PageProps<"/legal/[slug]">) {
  const { slug } = await params;
  const page = Object.hasOwn(PAGES, slug) ? PAGES[slug] : undefined;
  if (!page) notFound();
  const stories = Math.max(...(await getPlans()).map((p) => p.max_stories_month));
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-16 md:py-24">
        <h1 className="text-4xl">{page.title}</h1>
        <p className="mt-5 rounded-lg border border-warn/40 px-4 py-3 text-[15px]">Document provisoire : les passages entre crochets restent à compléter avant l’ouverture commerciale.</p>
        {page.sections.map(([t, d]) => <section key={t} className="mt-10"><h2 className="text-xl">{t}</h2><p className="mt-2 text-soft">{d.replace("{stories}", String(stories))}</p></section>)}
      </main>
      <SiteFooter />
    </>
  );
}
