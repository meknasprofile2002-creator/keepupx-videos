import "server-only";
import type { z } from "zod";
import { env } from "@/lib/env";
import { AppError } from "@/lib/errors";

/** Corps JSON validé, en refusant les requêtes émises depuis un autre site. */
export async function readBody<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  const origin = request.headers.get("origin");
  if (origin && origin !== env.siteUrl && origin !== new URL(request.url).origin) throw new AppError("FORBIDDEN");
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) throw new AppError("INVALID");
  return parsed.data;
}
