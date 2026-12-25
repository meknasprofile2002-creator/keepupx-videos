import "server-only";
import { unstable_rethrow } from "next/navigation";
import { toAppError } from "@/lib/errors";

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; message: string; code: string };

/** Transforme les erreurs en résultat affichable ; laisse passer redirect() et notFound(). */
export async function run<T>(work: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await work() };
  } catch (error) {
    unstable_rethrow(error);
    const { code, message } = toAppError(error);
    return { ok: false, code, message };
  }
}
