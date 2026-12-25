import { PlanForm, SyncButton } from "@/components/admin-forms";
import { requireAdmin } from "@/lib/admin";
import { getPlans } from "@/lib/data";
import { adminClient } from "@/lib/supabase/server";

export default async function Plans() {
  await requireAdmin();
  const [plans, ids] = await Promise.all([getPlans(), adminClient().from("plans").select("id,stripe_price_id")]);
  const linked = (id: string) => Boolean(ids.data?.find((p) => p.id === id)?.stripe_price_id);
  const missing = plans.some((p) => p.price_cents > 0 && !linked(p.id));
  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-2xl text-soft">{missing ? "Les offres payantes ne sont pas encore reliées à Stripe : personne ne peut s’abonner. Lance la synchronisation pour créer les produits et les prix."
          : "Un changement de limite s’applique tout de suite à tous les abonnés. Un changement de prix ne concerne que les nouveaux : les abonnés actuels gardent leur tarif."}</p>
        <SyncButton />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">{plans.map((p) => <PlanForm key={p.id} plan={p} linked={linked(p.id)} />)}</div>
    </>
  );
}
