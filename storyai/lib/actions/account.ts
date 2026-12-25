"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { run } from "@/lib/actions/result";
import { assertProfile, getProfile } from "@/lib/auth";
import { AppError, dbError } from "@/lib/errors";
import { cancelEverything, planChangeUrl, portalUrl } from "@/lib/stripe/billing";
import { adminClient, userClient } from "@/lib/supabase/server";

export async function saveProfile(displayName: string) {
  return run(async () => {
    const profile = await assertProfile();
    const name = z.string().trim().max(80).safeParse(displayName);
    if (!name.success) throw new AppError("INVALID");
    const { error } = await (await userClient()).from("profiles").update({ display_name: name.data }).eq("id", profile.id);
    if (error) throw dbError(error);
    revalidatePath("/", "layout");
  });
}

/** Résilie d’abord chez Stripe : si cela échoue, le compte n’est pas supprimé. */
export async function deleteAccount(confirmation: string) {
  return run(async () => {
    const profile = await getProfile();
    if (!profile) throw new AppError("UNAUTHENTICATED");
    if (confirmation.trim().toLowerCase() !== profile.email.toLowerCase()) {
      throw new AppError("INVALID", "L’adresse saisie ne correspond pas à ton compte.");
    }
    if (profile.stripe_customer_id) await billing(() => cancelEverything(profile.stripe_customer_id!));
    const { error } = await adminClient().auth.admin.deleteUser(profile.id);
    if (error) throw error;
    await (await userClient()).auth.signOut({ scope: "local" });
  });
}

async function billing<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof AppError) throw error;
    console.error("[stripe]", error);
    throw new AppError("BILLING");
  }
}

export async function choosePlan(planId: string) {
  return run(async () => {
    const profile = await assertProfile();
    if (!z.enum(["creator", "pro"]).safeParse(planId).success) throw new AppError("INVALID");
    return billing(() => planChangeUrl(profile, planId));
  });
}

/** Volontairement ouvert aux comptes suspendus : chacun doit pouvoir résilier. */
export async function openPortal() {
  return run(async () => {
    const profile = await getProfile();
    if (!profile) throw new AppError("UNAUTHENTICATED");
    return billing(() => portalUrl(profile));
  });
}
