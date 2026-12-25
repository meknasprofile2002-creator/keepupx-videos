// Vérifie nos appels contre stripe-mock, qui valide les paramètres avec la
// spécification OpenAPI officielle : docker run -p 12111:12111 stripe/stripe-mock
import Stripe from "stripe";
import { describe, expect, it, vi } from "vitest";

const up = await fetch("http://127.0.0.1:12111/v1/prices", { headers: { Authorization: "Bearer sk_test_123" } }).then((r) => r.ok).catch(() => false);
const client = new Stripe("sk_test_123", { host: "127.0.0.1", port: 12111, protocol: "http" });

const rows: Record<string, unknown> = {
  plans: { id: "creator", name: "Creator", tagline: "x", price_cents: 1499, currency: "eur", is_active: true, stripe_product_id: null, stripe_price_id: "price_1", sort: 1 },
};
function table(name: string) {
  const list = { data: name === "plans" ? [rows.plans] : null, error: null };
  const one = { data: name === "subscriptions" ? null : name === "app_settings" ? { value: "bpc_1" } : rows.plans, error: null };
  const chain: Record<string, unknown> = { then: (ok: (v: unknown) => unknown) => Promise.resolve(list).then(ok), maybeSingle: async () => one };
  for (const m of ["select", "eq", "gt", "order", "update", "upsert", "limit"]) chain[m] = () => chain;
  return chain;
}
const db = { from: table, rpc: async () => ({ data: null, error: null }) };
vi.mock("@/lib/stripe/client", () => ({ stripe: () => client }));
vi.mock("@/lib/supabase/server", () => ({ adminClient: () => db }));
vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://exemple.fr");

describe.skipIf(!up)("contrat avec l'API Stripe", () => {
  it("synchronise le catalogue et le portail", async () => {
    const { syncCatalog } = await import("@/lib/stripe/catalog");
    await syncCatalog(client, db as never);
  });
  it("ouvre un paiement, un portail et résilie", async () => {
    const { planChangeUrl, portalUrl, cancelEverything } = await import("@/lib/stripe/billing");
    const profile = { id: "u1", email: "a@b.fr", display_name: "A", stripe_customer_id: null } as never;
    // stripe-mock ne garde pas d'état et ne renvoie pas toujours d'URL : seule la validité des paramètres compte.
    const accept = (e: Error & { code?: string }) => { if (e.code !== "BILLING") throw e; };
    await planChangeUrl(profile, "creator").catch(accept);
    await portalUrl({ ...(profile as object), stripe_customer_id: "cus_1" } as never);
    await cancelEverything("cus_1");
  });
  it("accepte la confirmation de changement d'offre et la recherche de facture", async () => {
    const s = await client.billingPortal.sessions.create({ customer: "cus_1", configuration: "bpc_1", return_url: "https://exemple.fr", flow_data: { type: "subscription_update_confirm",
      subscription_update_confirm: { subscription: "sub_1", items: [{ id: "si_1", price: "price_1", quantity: 1 }] }, after_completion: { type: "redirect", redirect: { return_url: "https://exemple.fr" } } } });
    expect(s.object).toBe("billing_portal.session");
    await client.invoicePayments.list({ payment: { type: "payment_intent", payment_intent: "pi_1" }, limit: 1 });
  });
});
