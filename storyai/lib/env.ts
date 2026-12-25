import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variable d’environnement manquante : ${name} (voir .env.example)`);
  return value;
}

/** Lues à l’usage et non au démarrage : le build ne nécessite aucun secret. */
export const env = {
  get siteUrl() { return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""); },
  get supabaseUrl() { return required("NEXT_PUBLIC_SUPABASE_URL"); },
  get supabaseAnonKey() { return required("NEXT_PUBLIC_SUPABASE_ANON_KEY"); },
  get supabaseServiceKey() { return required("SUPABASE_SERVICE_ROLE_KEY"); },
  get stripeKey() { return required("STRIPE_SECRET_KEY"); },
  get stripeWebhookSecret() { return required("STRIPE_WEBHOOK_SECRET"); },
  get automaticTax() { return process.env.STRIPE_AUTOMATIC_TAX === "true"; },
  get aiKey() { return required("AI_API_KEY"); },
  get aiModel() { return process.env.AI_MODEL || "claude-opus-5-6"; },
  get aiBaseUrl() { return process.env.AI_BASE_URL || "https://api.anthropic.com"; },
};
