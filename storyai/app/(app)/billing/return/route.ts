import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { syncCustomer } from "@/lib/stripe/billing";

/** Retour de Stripe : on relit l’abonnement tout de suite, sans attendre le webhook. */
export async function GET() {
  const profile = await getProfile();
  if (!profile) redirect("/login?next=/billing");
  let state = "";
  if (profile.stripe_customer_id) {
    try {
      await syncCustomer(profile.stripe_customer_id);
      state = "?ok=1";
    } catch (error) {
      console.error("[stripe] retour", error);
      state = "?wait=1";
    }
  }
  redirect(profile.is_suspended ? "/suspended" : `/billing${state}`);
}
