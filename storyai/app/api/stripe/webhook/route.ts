import type Stripe from "stripe";
import { env } from "@/lib/env";
import { handleEvent } from "@/lib/stripe/billing";
import { stripe } from "@/lib/stripe/client";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Signature absente", { status: 400 });
  let event: Stripe.Event;
  try {
    event = await stripe().webhooks.constructEventAsync(await request.text(), signature, env.stripeWebhookSecret);
  } catch {
    return new Response("Signature invalide", { status: 400 });
  }
  try {
    await handleEvent(event);
  } catch (error) {
    console.error("[stripe]", event.type, event.id, error);
    return new Response("Échec du traitement", { status: 500 });
  }
  return Response.json({ received: true });
}
