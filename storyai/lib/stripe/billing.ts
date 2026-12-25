import "server-only";
import type Stripe from "stripe";
import { AppError, dbError } from "@/lib/errors";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe/client";
import { adminClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? null));

/** Statuts pour lesquels un abonnement existe encore chez Stripe : on le modifie, on n’en crée pas un second. */
export const LIVE_STATUSES = ["active", "trialing", "past_due", "unpaid", "paused"];

async function ensureCustomer(profile: Profile): Promise<string> {
  if (profile.stripe_customer_id) return profile.stripe_customer_id;
  // La clé d’idempotence évite deux clients si l’on clique deux fois.
  const customer = await stripe().customers.create(
    { email: profile.email, ...(profile.display_name ? { name: profile.display_name } : {}), metadata: { user_id: profile.id } },
    { idempotencyKey: `customer-${profile.id}` },
  );
  const { error } = await adminClient().from("profiles").update({ stripe_customer_id: customer.id }).eq("id", profile.id);
  if (error) throw dbError(error);
  return customer.id;
}

async function planPrice(planId: string): Promise<string> {
  const { data, error } = await adminClient().from("plans").select("stripe_price_id,is_active,price_cents").eq("id", planId).maybeSingle();
  if (error) throw dbError(error);
  if (!data?.stripe_price_id || !data.is_active || data.price_cents === 0) throw new AppError("PLAN_UNAVAILABLE");
  return data.stripe_price_id;
}

async function portalConfiguration(): Promise<string | undefined> {
  const { data } = await adminClient().from("app_settings").select("value").eq("key", "stripe_portal").maybeSingle();
  return data?.value;
}

/** URL Stripe pour souscrire (premier abonnement) ou changer d’offre (abonnement existant). */
export async function planChangeUrl(profile: Profile, planId: string): Promise<string> {
  const price = await planPrice(planId);
  const customer = await ensureCustomer(profile);
  await syncCustomer(customer);
  const { data: current } = await adminClient().from("subscriptions").select("*").eq("user_id", profile.id).maybeSingle();

  if (current && LIVE_STATUSES.includes(current.status)) {
    // Impayé ou résiliation programmée : le portail général permet de régulariser ou de reprendre.
    if (current.status !== "active" && current.status !== "trialing") return portalUrl(profile);
    const subscription = await stripe().subscriptions.retrieve(current.stripe_subscription_id);
    const item = subscription.items.data[0];
    if (!item || item.price.id === price) return portalUrl(profile);
    // Page de confirmation Stripe : montre le prorata et gère l’authentification 3-D Secure.
    const session = await stripe().billingPortal.sessions.create({
      customer, configuration: await portalConfiguration(), return_url: `${env.siteUrl}/billing`,
      flow_data: {
        type: "subscription_update_confirm",
        subscription_update_confirm: { subscription: subscription.id, items: [{ id: item.id, price, quantity: 1 }] },
        after_completion: { type: "redirect", redirect: { return_url: `${env.siteUrl}/billing/return` } },
      },
    });
    return session.url;
  }

  // Ferme les paiements restés ouverts dans un autre onglet : jamais deux abonnements.
  const open = await stripe().checkout.sessions.list({ customer, status: "open", limit: 20 });
  await Promise.all(open.data.map((s) => stripe().checkout.sessions.expire(s.id)));
  const session = await stripe().checkout.sessions.create({
    mode: "subscription", customer, client_reference_id: profile.id,
    line_items: [{ price, quantity: 1 }],
    allow_promotion_codes: true, locale: "fr", billing_address_collection: "auto",
    ...(env.automaticTax ? { automatic_tax: { enabled: true }, customer_update: { address: "auto" as const } } : {}),
    subscription_data: { metadata: { user_id: profile.id } },
    success_url: `${env.siteUrl}/billing/return`,
    cancel_url: `${env.siteUrl}/billing`,
  });
  if (!session.url) throw new AppError("BILLING");
  return session.url;
}

export async function portalUrl(profile: Profile): Promise<string> {
  if (!profile.stripe_customer_id) throw new AppError("NOT_FOUND");
  const session = await stripe().billingPortal.sessions.create({
    customer: profile.stripe_customer_id, configuration: await portalConfiguration(), return_url: `${env.siteUrl}/billing/return`,
  });
  return session.url;
}

/**
 * Recopie l’état d’un client depuis Stripe. On relit toujours Stripe au lieu de croire
 * le contenu du webhook : l’ordre et la répétition des événements n’ont plus d’importance.
 */
export async function syncCustomer(customerId: string): Promise<void> {
  const db = adminClient();
  const { data: profile, error } = await db.from("profiles").select("id").eq("stripe_customer_id", customerId).maybeSingle();
  if (error) throw dbError(error);
  if (!profile) return; // compte supprimé, ou client créé hors de StoryAI

  const readAt = new Date().toISOString();
  const [{ data: subscriptions }, plans] = await Promise.all([
    stripe().subscriptions.list({ customer: customerId, status: "all", limit: 20 }),
    db.from("plans").select("id,stripe_product_id,sort"),
  ]);
  if (plans.error) throw dbError(plans.error);

  const candidates = subscriptions.flatMap((sub) => {
    const item = sub.items.data[0];
    const plan = plans.data.find((p) => p.stripe_product_id && p.stripe_product_id === idOf(item?.price.product as string | { id: string }));
    return item && plan ? [{ sub, item, plan }] : [];
  });
  const rank = (s: Stripe.Subscription) => (["active", "trialing"].includes(s.status) ? 2 : LIVE_STATUSES.includes(s.status) ? 1 : 0);
  const best = candidates.sort((a, b) => rank(b.sub) - rank(a.sub) || b.plan.sort - a.plan.sort || b.sub.created - a.sub.created)[0];
  if (!best) return;

  const applied = await db.rpc("apply_subscription", {
    p_user: profile.id, p_synced_at: readAt,
    p_sub: {
      id: best.sub.id, plan_id: best.plan.id, status: best.sub.status, price_cents: best.item.price.unit_amount ?? 0,
      current_period_end: new Date(best.item.current_period_end * 1000).toISOString(),
      cancel_at_period_end: best.sub.cancel_at_period_end || best.sub.cancel_at !== null,
    },
  });
  if (applied.error) throw dbError(applied.error);
}

async function recordInvoice(invoice: Stripe.Invoice): Promise<void> {
  const customerId = idOf(invoice.customer);
  if (!customerId || !invoice.id || invoice.amount_paid <= 0) return;
  const db = adminClient();
  const { data: profile } = await db.from("profiles").select("id").eq("stripe_customer_id", customerId).maybeSingle();
  if (!profile) return;
  const { data: sub } = await db.from("subscriptions").select("plan_id").eq("user_id", profile.id).maybeSingle();
  const { error } = await db.from("payments").upsert({
    stripe_invoice_id: invoice.id, user_id: profile.id, plan_id: sub?.plan_id ?? null, amount_cents: invoice.amount_paid,
    currency: invoice.currency, paid_at: new Date((invoice.status_transitions.paid_at ?? invoice.created) * 1000).toISOString(),
  }, { onConflict: "stripe_invoice_id", ignoreDuplicates: true });
  if (error) throw dbError(error);
}

async function recordRefund(charge: Stripe.Charge): Promise<void> {
  const intent = idOf(charge.payment_intent);
  if (!intent) return;
  const { data } = await stripe().invoicePayments.list({ payment: { type: "payment_intent", payment_intent: intent }, limit: 1 });
  const invoice = idOf(data[0]?.invoice);
  if (!invoice) return;
  const { error } = await adminClient().from("payments").update({ refunded_cents: charge.amount_refunded }).eq("stripe_invoice_id", invoice);
  if (error) throw dbError(error);
}

export async function handleEvent(event: Stripe.Event): Promise<void> {
  const db = adminClient();
  const { data: seen, error } = await db.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (error) throw dbError(error);
  if (seen) return;

  switch (event.type) {
    case "checkout.session.completed":
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "customer.subscription.paused":
    case "customer.subscription.resumed":
    case "invoice.payment_failed": {
      const customer = idOf(event.data.object.customer);
      if (customer) await syncCustomer(customer);
      break;
    }
    case "invoice.paid": {
      const customer = idOf(event.data.object.customer);
      if (customer) await syncCustomer(customer);
      await recordInvoice(event.data.object);
      break;
    }
    case "charge.refunded":
      await recordRefund(event.data.object);
      break;
  }
  // Marqué traité seulement après succès : en cas d’échec, Stripe renverra l’événement.
  const { error: marked } = await db.from("stripe_events").upsert({ id: event.id, type: event.type }, { ignoreDuplicates: true });
  if (marked) throw dbError(marked);
}

/** Avant suppression d’un compte : plus aucun prélèvement ne doit partir. */
export async function cancelEverything(customerId: string): Promise<void> {
  const { data } = await stripe().subscriptions.list({ customer: customerId, status: "all", limit: 100 });
  for (const sub of data) if (LIVE_STATUSES.includes(sub.status) || sub.status === "incomplete") await stripe().subscriptions.cancel(sub.id);
  const open = await stripe().checkout.sessions.list({ customer: customerId, status: "open", limit: 100 });
  for (const session of open.data) await stripe().checkout.sessions.expire(session.id);
}
