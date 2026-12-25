import { Demo } from "@/components/demo";
import { PlanCards } from "@/components/plans";
import { Poster } from "@/components/poster";
import { SiteFooter, SiteHeader } from "@/components/site";
import { Badge, ButtonLink } from "@/components/ui/kit";
import { getPlans } from "@/lib/data";
import { SHOWCASE } from "@/lib/showcase";

const CTA = "Créer ma première série gratuitement";

function Column({ picks, back }: { picks: number[]; back?: boolean }) {
  const list = picks.map((i) => SHOWCASE[i]!);
  return (
    <div className="overflow-hidden"><div className={back ? "drift-back" : "drift"}>
      {[...list, ...list].map((s, i) => <div key={i} className="pb-4"><Poster title={s.title} genre={s.genre} /></div>)}
    </div></div>
  );
}

const FEATURES = [
  ["Des personnages qui ne changent pas de visage", "Apparence, tenue, voix, passé : chaque fiche est relue avant chaque épisode. Pour les images, leur description est recopiée au mot près dans tous les prompts."],
  ["Une histoire qui sait où elle va", "Début, développement et fin sont posés avant le premier épisode. L’IA se souvient de ce qui a été révélé, et de qui sait quoi."],
  ["Trois secondes pour accrocher, une fin pour revenir", "Chaque épisode s’ouvre sur une anomalie et se ferme sur un cliffhanger né de l’intrigue."],
  ["Un script que tu peux tourner", "Lieux, lumière, mouvements de caméra, intentions de jeu. StoryAI estime le temps parlé et t’avertit si l’épisode déborde."],
  ["La publication préparée", "Description, hashtags et titres à l’écran. Avec Pro : accroches alternatives, conseils de rythme et fins de rechange."],
  ["Tout reste à toi, tout se modifie", "Réécris une réplique, déplace une scène, duplique une série pour tester une autre fin, exporte tes scripts."],
] as const;

// Personnages inventés : à remplacer par de vrais avis, avec l’accord de leurs auteurs.
const QUOTES = [
  ["Je bloquais toujours à l’épisode 3. Avec le plan de saison, je sais ce que je tourne jusqu’au dernier.", "Camille, crée des séries d’horreur sur TikTok"],
  ["Mon héroïne a enfin la même parka du premier au dixième plan.", "Yanis, réalise des Shorts générés par IA"],
  ["J’écris le dimanche, je publie toute la semaine.", "Inès, crée des romances sur Reels"],
] as const;

export default async function Home() {
  const plans = (await getPlans()).filter((p) => p.is_active);
  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:px-8 lg:h-[min(820px,calc(100dvh-4rem))] lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="pt-14 lg:py-10">
            <h1 className="text-[clamp(2.5rem,5.6vw,4.75rem)] leading-[1.02] tracking-[-0.035em]">Transforme tes idées en séries captivantes grâce à l’IA.</h1>
            <p className="mt-6 max-w-xl text-lg text-soft md:text-xl">Crée tes personnages, écris tes épisodes et construis ton propre univers cinématographique en quelques minutes.</p>
            <div className="mt-9"><ButtonLink href="/signup" size="lg" className="w-full sm:w-auto">{CTA}</ButtonLink></div>
            <p className="mt-4 text-[15px] text-mute">Sans carte bancaire. Pensé pour TikTok, Reels et Shorts.</p>
          </div>
          <div aria-hidden className="grid h-[420px] grid-cols-3 gap-4 overflow-hidden lg:h-full"><Column picks={[0, 2, 4, 6]} /><Column picks={[3, 5, 1, 0]} back /><Column picks={[1, 6, 3, 5]} /></div>
        </section>

        <section id="demo" className="scroll-mt-16 border-t border-line bg-[#0c0c13]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
            <h2 className="max-w-2xl text-3xl md:text-5xl">D’une phrase à un épisode prêt à tourner</h2>
            <p className="mb-12 mt-4 max-w-xl text-lg text-soft">Suis « Le Septième Étage » de l’idée au storyboard.</p>
            <Demo />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <h2 className="max-w-2xl text-3xl md:text-5xl">Sept genres, sept départs possibles</h2>
          <p className="mt-4 max-w-xl text-lg text-soft">Des exemples de concepts que tu peux reprendre comme point de départ.</p>
          <ul className="-mx-5 mt-12 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 md:-mx-8 md:scroll-px-8 md:px-8" tabIndex={0} aria-label="Exemples de séries">
            {SHOWCASE.map((s) => <li key={s.title} className="w-48 shrink-0 snap-start md:w-56"><Poster title={s.title} genre={s.genre} /><p className="mt-3 text-[15px] text-soft">{s.pitch}</p></li>)}
          </ul>
        </section>

        <section id="fonctions" className="scroll-mt-16 border-y border-line">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
            <h2 className="max-w-3xl text-3xl md:text-5xl">Le travail d’une salle d’auteurs, sans connaître le métier</h2>
            <dl className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(([t, d]) => <div key={t}><dt className="text-xl font-semibold leading-snug tracking-tight">{t}</dt><dd className="mt-3 text-soft">{d}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="flex flex-wrap items-center gap-4"><h2 className="text-3xl md:text-5xl">Ce qu’ils pourraient en dire</h2><Badge tone="warn">Témoignages fictifs</Badge></div>
          <p className="mt-4 max-w-2xl text-soft">StoryAI vient d’ouvrir. Ces avis sont des exemples écrits pour la démonstration, les personnes citées n’existent pas. Nous les remplacerons par de vrais retours.</p>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {QUOTES.map(([q, who]) => <figure key={who} className="border-t border-line pt-6"><blockquote className="text-xl leading-snug">« {q} »</blockquote><figcaption className="mt-5 text-[15px] text-mute">{who}<span className="block text-warn">Personnage fictif</span></figcaption></figure>)}
          </div>
        </section>

        <section id="tarifs" className="scroll-mt-16 border-t border-line bg-[#0c0c13]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
            <h2 className="mb-12 text-3xl md:text-5xl">Commence gratuitement</h2>
            <PlanCards plans={plans} action={(p) => <ButtonLink className="w-full" tone={p.id === "creator" ? "primary" : "secondary"} href={p.id === "free" ? "/signup" : "/signup?next=/billing"}>{p.id === "free" ? "Créer mon compte" : `Choisir ${p.name}`}</ButtonLink>} />
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-24 text-center md:py-32">
          <h2 className="mx-auto max-w-3xl text-4xl md:text-6xl">Ton épisode 1 peut exister ce soir</h2>
          <ButtonLink href="/signup" size="lg" className="mt-10 w-full sm:w-auto">{CTA}</ButtonLink>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
