import Link from "next/link";
import { EpisodeTabs } from "@/components/episode-tabs";
import { getEpisode, getSeries, listEpisodes } from "@/lib/data";

export default async function EpisodeLayout({ children, params }: LayoutProps<"/series/[id]/episodes/[n]">) {
  const { id, n } = await params;
  const [series, episode, all] = await Promise.all([getSeries(id), getEpisode(id, n), listEpisodes(id)]);
  const at = all.findIndex((e) => e.id === episode.id);
  const prev = all[at - 1], next = all[at + 1];
  const nav = "rounded-md border border-line px-3 py-1.5 text-soft hover:border-edge hover:text-text";
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-4 text-sm">
        <Link href={`/series/${id}`} className="truncate text-mute hover:text-text">← {series.title}</Link>
        <div className="flex shrink-0 gap-2">
          {prev && <Link className={nav} href={`/series/${id}/episodes/${prev.number}`}>Ép. {prev.number}</Link>}
          {next && <Link className={nav} href={`/series/${id}/episodes/${next.number}`}>Ép. {next.number} →</Link>}
        </div>
      </div>
      <div className="flex items-start gap-4">
        <span aria-hidden className="font-poster text-5xl font-extrabold leading-[0.85] text-violet-lit md:text-6xl">{episode.number}</span>
        <h1 className="min-w-0 text-3xl md:text-4xl"><span className="sr-only">Épisode {episode.number} : </span>{episode.title}</h1>
      </div>
      <EpisodeTabs base={`/series/${id}/episodes/${n}`} />
      {children}
    </>
  );
}
