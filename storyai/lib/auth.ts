import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { AppError, dbError } from "@/lib/errors";
import { adminClient, userClient } from "@/lib/supabase/server";
import type { Entitlements, Feature, Profile } from "@/lib/types";

/** Compte connecté, relu en base à chaque requête : une suspension prend effet immédiatement. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const { data } = await (await userClient()).auth.getClaims();
  if (!data) return null;
  const { data: profile, error } = await adminClient().from("profiles").select("*").eq("id", data.claims.sub).maybeSingle();
  if (error) throw dbError(error);
  return profile;
});

/** Pour les pages : redirige. */
export async function requireProfile(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.is_suspended) redirect("/suspended");
  return profile;
}

/** Pour les actions et l’API : lève une erreur. */
export async function assertProfile(): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) throw new AppError("UNAUTHENTICATED");
  if (profile.is_suspended) throw new AppError("SUSPENDED");
  return profile;
}

export async function assertAdmin(): Promise<Profile> {
  const profile = await assertProfile();
  if (profile.role !== "admin") throw new AppError("FORBIDDEN");
  return profile;
}

export const getEntitlements = cache(async (userId: string): Promise<Entitlements> => {
  const { data, error } = await adminClient().rpc("get_entitlements", { p_user: userId });
  if (error) throw dbError(error);
  return data as Entitlements;
});

export const has = (e: Entitlements, feature: Feature) => e.plan.features.includes(feature);

export async function assertFeature(userId: string, feature: Feature): Promise<Entitlements> {
  const entitlements = await getEntitlements(userId);
  if (!has(entitlements, feature)) throw new AppError("FEATURE");
  return entitlements;
}
