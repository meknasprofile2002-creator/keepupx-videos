import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, PageHead } from "@/components/ui/kit";
import { requireProfile } from "@/lib/auth";
import { dbError } from "@/lib/errors";
import { adminClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Personnages" };

export default async function AllCharacters() {
  const profile = await requireProfile();
  const { data, error } = await adminClient().from("series").select("id,title,characters(id,name,role,position)")
    .eq("user_id", profile.id).order("updated_at", { ascending: false });
  if (error) throw dbError(error);
  return (
    <>
      <PageHead title="Personnages" sub="Toute ta distribution, série par série." />
      {data.length === 0 && <div className="panel p-8"><p className="text-soft">Tes personnages apparaîtront ici dès ta première série.</p><ButtonLink href="/series/new" className="mt-5">Créer une série</ButtonLink></div>}
      <div className="space-y-10">
        {data.map((s) => (
          <section key={s.id}>
            <div className="mb-3 flex items-baseline justify-between gap-4"><h2 className="text-xl">{s.title}</h2><Link href={`/series/${s.id}/characters`} className="shrink-0 text-sm font-medium text-violet-lit hover:underline">Ouvrir les fiches</Link></div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {s.characters.sort((a, b) => a.position - b.position).map((c) => (
                <li key={c.id} className="panel flex items-center gap-4 p-4">
                  <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-lg bg-raised font-poster text-2xl font-extrabold text-violet-lit">{c.name.charAt(0).toUpperCase()}</span>
                  <div className="min-w-0"><p className="truncate font-medium">{c.name}</p><p className="truncate text-[15px] text-mute">{c.role}</p></div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
