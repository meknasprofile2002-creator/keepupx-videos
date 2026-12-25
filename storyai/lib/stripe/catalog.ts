import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import Stripe from "stripe";
import { dbError } from "@/lib/errors";
import { env } from "@/lib/env";

type Row = { id: string; name: string; tagline: string; price_cents: number; currency: string; is_active: boolean;
  stripe_product_id: string | null; stripe_price_id: string | null };

/** null si l’objet n’existe pas dans ce compte, par exemple après le passage des clés de test aux clés réelles. */
async function orMissing<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof Stripe.errors.StripeInvalidRequestError && error.code === "resource_missing") return null;
    throw error;
  }
}

/**
 * Aligne Stripe sur la table `plans` : produits, prix et portail client.
 * Rejouable sans risque. Un prix Stripe étant immuable, changer de tarif crée un
 * nouveau prix ; les abonnés en cours gardent l’ancien.
 */
export async function syncCatalog(stripe: Stripe, db: SupabaseClient): Promise<void> {
  const { data, error } = await db.from("plans").select("*").gt("price_cents", 0).order("sort");
  if (error) throw dbError(error);
  const forSale: { product: string; price: string }[] = [];

  for (const plan of data as Row[]) {
    const details = { name: `StoryAI ${plan.name}`, ...(plan.tagline ? { description: plan.tagline } : {}) };
    const existing = plan.stripe_product_id ? await orMissing(stripe.products.update(plan.stripe_product_id, details)) : null;
    const product = (existing ?? await stripe.products.create({ ...details, metadata: { plan_id: plan.id } })).id;

    let price = plan.stripe_price_id;
    const current = existing && price ? await orMissing(stripe.prices.retrieve(price)) : null;
    if (!current || current.unit_amount !== plan.price_cents || current.currency !== plan.currency) {
      price = (await stripe.prices.create({
        product, unit_amount: plan.price_cents, currency: plan.currency, recurring: { interval: "month" },
        tax_behavior: "inclusive", metadata: { plan_id: plan.id },
      })).id;
    }
    const saved = await db.from("plans").update({ stripe_product_id: product, stripe_price_id: price }).eq("id", plan.id);
    if (saved.error) throw dbError(saved.error);
    if (plan.is_active) forSale.push({ product, price: price! });
  }

  const features = {
    customer_update: { enabled: true, allowed_updates: ["address", "tax_id", "email"] as ("address" | "tax_id" | "email")[] },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    subscription_cancel: { enabled: true, mode: "at_period_end" as const },
    subscription_update: {
      enabled: forSale.length > 0, default_allowed_updates: ["price"] as "price"[], proration_behavior: "always_invoice" as const,
      products: forSale.map((p) => ({ product: p.product, prices: [p.price] })),
    },
  };
  const setting = await db.from("app_settings").select("value").eq("key", "stripe_portal").maybeSingle();
  if (setting.error) throw dbError(setting.error);
  const portal = setting.data ? await orMissing(stripe.billingPortal.configurations.update(setting.data.value, { features })) : null;
  if (!portal) {
    const created = await stripe.billingPortal.configurations.create({
      features, business_profile: { privacy_policy_url: `${env.siteUrl}/legal/confidentialite`, terms_of_service_url: `${env.siteUrl}/legal/conditions` },
    });
    const saved = await db.from("app_settings").upsert({ key: "stripe_portal", value: created.id });
    if (saved.error) throw dbError(saved.error);
  }
}
