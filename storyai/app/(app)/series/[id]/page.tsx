import type { Metadata } from "next";
import Link from "next/link";
import { Poster } from "@/components/poster";
import { AddEpisode, SeriesDetails, SeriesTools } from "@/components/series-tools";
import { Badge, ButtonLink } from "@/components/ui/kit";
import { getEntitlements, has, requireProfile } from "@/lib/auth";
import { getSeries, listCast, listEpisodes } from "@/lib/data";
import { seconds } from "@/lib/format";
import { GENRE_LABELS } from "@/lib/types";

export async function generateMetadata({ params }: PageProps<"/series/[id]">): Promise<Metadata> {
  return { title: (await getSeries((await params).id)).title };
}

export default async function SeriesPage({ params }: PageProps<"/series/[id]">) {
  const { id } = await params;
  const profile = await requireProfile();
  const [series, episodes, cast, e] = await Promise.all([getSeries(id), listEpisodes(id), listCast(profile.id, id), getEntitlements(profile.id)]);
  const next = episodes.find((ep) => !ep.is_written);
  return (
    <>
      <header className="mb-10 grid grid-cols-[104px_1fr] gap-5 md:grid-cols-[200px_1fr] md:gap-8">
        <Poster title={series.title} genre={series.genre} className="self-start" />
        <div className="min-w-0">
          <p className="text-sm text-mute">{GENRE_LABELS[series.genre]}, {episodes.length} épisode{episodes.length > 1 ? "s" : ""} de {seconds(series.episode_seconds)}</p>
          <h1 className="mt-1 text-3xl md:text-5xl">{series.title}</h1>
          <p className="mt-3 max-w-2xl text-soft md:text-lg">{series.logline}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {next ? <ButtonLink href={`/series/${id}/episodes/${next.number}`}>Écrire l’épisode {next.number}</ButtonLink>
              : <ButtonLink href={`/series/${id}/episodes/1`}>Ouvrir l’épisode 1</ButtonLink>}
            <ButtonLink href={`/series/${id}/characters`} tone="secondary">Personnages</ButtonLink>
            <SeriesTools id={id} canExport={has(e, "export")} />
          </div>
        </div>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
        <section>
          <h2 className="mb-4 text-xl">Épisodes</h2>
          <ol className="panel divide-y divide-line">
            {episodes.map((ep) => (
              <li key={ep.id}>
                <Link href={`/series/${id}/episodes/${ep.number}`} className="grid grid-cols-[2.5rem_1fr_auto] items-start gap-3 p-4 transition-colors hover:bg-raised md:px-5">
                  <span className="font-poster text-3xl font-extrabold leading-none text-mute">{ep.number}</span>
                  <span className="min-w-0"><span className="block font-medium">{ep.title}</span><span className="mt-0.5 line-clamp-2 text-[15px] text-mute">{ep.outline}</span></span>
                  {ep.is_written ? <Badge tone="good">Écrit</Badge> : <Badge>À écrire</Badge>}
                </Link>
              </li>
            ))}
          </ol>
          <AddEpisode seriesId={id} disabled={episodes.length >= e.plan.max_episodes_per_series} max={e.plan.max_episodes_per_series} />
        </section>
        <aside>
          <h2 className="mb-4 text-xl">Distribution</h2>
          <ul className="space-y-3">
            {cast.map((c) => <li key={c.id}><p className="font-medium">{c.name}</p><p className="text-[15px] text-mute">{c.role}</p></li>)}
          </ul>
          <Link href={`/series/${id}/characters`} className="mt-4 inline-block text-sm font-medium text-violet-lit hover:underline">Voir les fiches</Link>
        </aside>
      </div>
      <SeriesDetails key={series.updated_at} series={series} />
    </>
  );
}
