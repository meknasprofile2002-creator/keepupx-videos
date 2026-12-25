import "server-only";
import Stripe from "stripe";
import { env } from "@/lib/env";

let instance: Stripe | undefined;

export function stripe(): Stripe {
  if (instance) return instance;
  const key = env.stripeKey;
  // Serveur Stripe simulé (dev/fake-services.mjs) : jamais avec une vraie clé.
  const base = key.startsWith("sk_test_local") && process.env.STRIPE_API_BASE ? new URL(process.env.STRIPE_API_BASE) : null;
  instance = new Stripe(key, {
    maxNetworkRetries: 2, timeout: 20_000, appInfo: { name: "StoryAI" },
    ...(base ? { host: base.hostname, port: base.port, protocol: base.protocol.replace(":", "") as "http" | "https" } : {}),
  });
  return instance;
}
