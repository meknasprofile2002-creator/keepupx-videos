import type { Metadata } from "next";
import Link from "next/link";
import { CharacterEditor } from "@/components/characters";
import { Locked, PageHead } from "@/components/ui/kit";
import { getEntitlements, has, requireProfile } from "@/lib/auth";
import { getSeries, listCast, listCharacters } from "@/lib/data";

export const metadata: Metadata = { title: "Personnages" };

export default async function CharactersPage({ params }: PageProps<"/series/[id]/characters">) {
  const { id } = await params;
  const profile = await requireProfile();
  const [series, e] = await Promise.all([getSeries(id), getEntitlements(profile.id)]);
  const open = has(e, "characters");
  const [characters, cast] = await Promise.all([open ? listCharacters(id) : [], open ? [] : listCast(profile.id, id)]);
  return (
    <>
      <Link href={`/series/${id}`} className="mb-4 inline-block text-sm text-mute hover:text-text">← {series.title}</Link>
      <PageHead title="Personnages" sub="Ces fiches sont relues par l’IA à chaque épisode. C’est ce qui garde les visages, les tenues et les voix identiques." />
      {open ? <CharacterEditor seriesId={id} characters={characters} /> : (
        <div className="space-y-8">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{cast.map((c) => <li key={c.id} className="panel p-5"><p className="font-medium">{c.name}</p><p className="text-[15px] text-mute">{c.role}</p></li>)}</ul>
          <Locked title="Ouvre les fiches complètes" plan="Creator">Apparence, vêtements, personnalité, histoire et voix de chaque personnage : lis-les, modifie-les et ajoute les tiens. Les fiches de cette série sont déjà écrites.</Locked>
        </div>
      )}
    </>
  );
}
