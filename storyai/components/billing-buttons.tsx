"use client";
import { Button } from "@/components/ui/kit";
import { useAction } from "@/components/ui/use-action";
import { choosePlan, openPortal } from "@/lib/actions/account";

export function ChoosePlan({ planId, children }: { planId: string; children: React.ReactNode }) {
  const { act, pending } = useAction();
  return <Button className="w-full" disabled={pending} tone={planId === "creator" ? "primary" : "secondary"} onClick={() => act(() => choosePlan(planId), (url) => window.location.assign(url))}>{pending ? "Ouverture…" : children}</Button>;
}
export function PortalButton({ children = "Gérer le paiement et les factures" }: { children?: React.ReactNode }) {
  const { act, pending } = useAction();
  return <Button tone="secondary" disabled={pending} onClick={() => act(openPortal, (url) => window.location.assign(url))}>{pending ? "Ouverture…" : children}</Button>;
}
