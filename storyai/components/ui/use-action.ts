"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "@/components/ui/toast";
import type { ActionResult } from "@/lib/actions/result";

/** Exécute une action serveur, affiche l’erreur éventuelle, puis continue en cas de succès. */
export function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  function act<T>(work: () => Promise<ActionResult<T>>, onDone?: (data: T) => void, success?: string) {
    start(async () => {
      let result: ActionResult<T>;
      try {
        result = await work();
      } catch {
        toast.bad("Connexion interrompue. Vérifie ta connexion et réessaie.");
        return;
      }
      if (!result.ok) {
        toast.bad(result.message);
        if (result.code === "UNAUTHENTICATED") router.push("/login");
        return;
      }
      if (success) toast.ok(success);
      onDone?.(result.data);
    });
  }
  return { act, pending };
}
