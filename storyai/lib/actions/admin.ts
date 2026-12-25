"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { run } from "@/lib/actions/result";
import { assertAdmin } from "@/lib/auth";
import { AppError, dbError } from "@/lib/errors";
import { syncCatalog } from "@/lib/stripe/catalog";
import { stripe } from "@/lib/stripe/client";
import { adminClient } from "@/lib/supabase/server";
import { FEATURE_LABELS, type Feature } from "@/lib/types";

async function log(adminId: string, action: string, target: string | null, details: object) {
  const { error } = await adminClient().from("admin_log").insert({ admin_id: adminId, action, target_user: target, details });
  if (error) throw dbError(error);
}

export async function setSuspended(userId: string, suspended: boolean, reason: string) {
  return run(async () => {
    const admin = await assertAdmin();
    const input = z.object({ userId: z.uuid(), reason: z.string().trim().max(300) }).safeParse({ userId, reason });
    if (!input.success) throw new AppError("INVALID");
    if (userId === admin.id) throw new AppError("FORBIDDEN", "Tu ne peux pas suspendre ton propre compte.");
    const { data, error } = await adminClient().from("profiles")
      .update({ is_suspended: suspended, suspended_reason: suspended ? input.data.reason || null : null }).eq("id", userId).select("id");
    if (error) throw dbError(error);
    if (!data.length) throw new AppError("NOT_FOUND");
    await log(admin.id, suspended ? "suspension" : "réactivation", userId, { motif: input.data.reason });
    revalidatePath("/admin", "layout");
  });
}

export async function adjustCredits(userId: string, delta: number, reason: string) {
  return run(async () => {
    const admin = await assertAdmin();
    const input = z.object({ userId: z.uuid(), delta: z.number().int().min(-10_000).max(10_000).refine((n) => n !== 0), reason: z.string().trim().max(300) })
      .safeParse({ userId, delta, reason });
    if (!input.success) throw new AppError("INVALID");
    const { error } = await adminClient().rpc("admin_adjust_credits", { p_admin: admin.id, p_user: userId, p_delta: delta, p_reason: input.data.reason });
    if (error) throw dbError(error);
    revalidatePath("/admin", "layout");
  });
}

const limit = z.number().int().min(0).max(100_000);
const planInput = z.object({
  name: z.string().trim().min(1).max(40), tagline: z.string().trim().max(200), price_cents: limit,
  max_series: limit.nullable(), max_episodes_month: limit, max_stories_month: limit, max_assists_month: limit,
  max_episodes_per_series: z.number().int().min(1).max(60),
  features: z.array(z.enum(Object.keys(FEATURE_LABELS) as [Feature, ...Feature[]])), is_active: z.boolean(),
});
export type PlanInput = z.infer<typeof planInput>;

export async function savePlan(planId: string, input: PlanInput) {
  return run(async () => {
    const admin = await assertAdmin();
    const parsed = planInput.safeParse(input);
    if (!parsed.success) throw new AppError("INVALID");
    const values = parsed.data;
    if (planId === "free" && (values.price_cents !== 0 || !values.is_active)) {
      throw new AppError("INVALID", "L’offre gratuite doit rester gratuite et active : c’est l’offre par défaut.");
    }
    if (planId !== "free" && values.price_cents < 50) throw new AppError("INVALID", "Stripe exige un prix d’au moins 0,50 €.");
    const db = adminClient();
    const { data, error } = await db.from("plans").update(values).eq("id", planId).select("id,stripe_product_id");
    if (error) throw dbError(error);
    if (!data[0]) throw new AppError("NOT_FOUND");
    await log(admin.id, "offre", null, { offre: planId, ...values });
    revalidatePath("/", "layout");
    if (data[0].stripe_product_id) await sync();
  });
}

async function sync() {
  try {
    await syncCatalog(stripe(), adminClient());
  } catch (error) {
    console.error("[stripe]", error);
    throw new AppError("BILLING", "La synchronisation avec Stripe a échoué. Vérifie la clé Stripe, puis relance-la.");
  }
}

export async function syncStripe() {
  return run(async () => {
    const admin = await assertAdmin();
    await sync();
    await log(admin.id, "synchronisation Stripe", null, {});
    revalidatePath("/", "layout");
  });
}
