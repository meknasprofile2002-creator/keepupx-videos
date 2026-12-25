import Link from "next/link";
import { UserActions } from "@/components/admin-forms";
import { Badge, Button } from "@/components/ui/kit";
import { requireAdmin, STATUS_LABELS } from "@/lib/admin";
import { dbError } from "@/lib/errors";
import { day } from "@/lib/format";
import { adminClient } from "@/lib/supabase/server";

const SIZE = 50;

export default async function Users({ searchParams }: PageProps<"/admin/users">) {
  const admin = await requireAdmin();
  const q = await searchParams;
  const search = typeof q.q === "string" ? q.q.trim().slice(0, 100) : "";
  const page = Math.max(1, Math.trunc(Number(q.page)) || 1);
  let query = adminClient().from("profiles")
    .select("id,email,display_name,role,is_suspended,suspended_reason,bonus_credits,created_at,subscriptions(plan_id,status),series(count)", { count: "exact" })
    .order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1);
  if (search) query = query.ilike("email", `%${search.replace(/[\\%_]/g, "\\$&")}%`);
  const { data, error, count } = await query;
  if (error) throw dbError(error);
  const users = data as unknown as (Omit<(typeof data)[number], "subscriptions" | "series"> & { subscriptions: { plan_id: string; status: string } | null; series: { count: number }[] })[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / SIZE));
  const href = (p: number) => `/admin/users?page=${p}${search ? `&q=${encodeURIComponent(search)}` : ""}`;
  return (
    <>
      <form className="mb-5 flex max-w-md gap-2"><input className="field" type="search" name="q" defaultValue={search} placeholder="Chercher un e-mail" aria-label="Chercher un e-mail" /><Button type="submit" tone="secondary">Chercher</Button></form>
      <p className="mb-3 text-sm text-mute">{count} compte(s)</p>
      <div className="panel relative overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-[15px]">
          <thead className="text-sm text-mute"><tr className="border-b border-line">{["Compte", "Offre", "Séries", "Crédits offerts", "Inscription", ""].map((h) => <th key={h} className="px-4 py-3 font-medium">{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3"><span className="block">{u.email}</span><span className="flex gap-2 text-sm text-mute">{u.display_name}{u.role === "admin" && <Badge tone="violet">Admin</Badge>}{u.is_suspended && <Badge tone="bad">Suspendu</Badge>}</span></td>
                <td className="px-4 py-3 capitalize">{u.subscriptions && u.subscriptions.status !== "canceled" ? <>{u.subscriptions.plan_id}{u.subscriptions.status !== "active" && <span className="block text-sm normal-case text-warn">{STATUS_LABELS[u.subscriptions.status] ?? u.subscriptions.status}</span>}</> : "Free"}</td>
                <td className="px-4 py-3 tabular-nums">{u.series[0]?.count ?? 0}</td><td className="px-4 py-3 tabular-nums">{u.bonus_credits}</td><td className="whitespace-nowrap px-4 py-3 text-soft">{day(u.created_at)}</td>
                <td className="px-4 py-3"><UserActions id={u.id} email={u.email} suspended={u.is_suspended} self={u.id === admin.id} /></td>
              </tr>
            ))}
            {!users.length && <tr><td colSpan={6} className="px-4 py-8 text-soft">Aucun compte trouvé.</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && <nav aria-label="Pages" className="mt-4 flex items-center gap-4 text-[15px]">{page > 1 && <Link className="text-violet-lit" href={href(page - 1)}>← Précédent</Link>}<span className="text-mute">Page {page} sur {pages}</span>{page < pages && <Link className="text-violet-lit" href={href(page + 1)}>Suivant →</Link>}</nav>}
    </>
  );
}
