// Valeurs de la pile locale (docker-compose.yml). Toutes factices.
import { createHmac } from "node:crypto";

export const JWT_SECRET = "storyai-local-jwt-secret-not-for-production-0123456789";
export const DB_URL = "postgres://postgres:postgres@127.0.0.1:54322/postgres";
export const ADMIN_DB_URL = "postgres://supabase_admin:postgres@127.0.0.1:54322/postgres";
export const WEBHOOK_SECRET = "whsec_local_storyai";

const b64 = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
export function sign(payload) {
  const body = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ iss: "supabase", iat: 1735689600, exp: 2051222400, ...payload })}`;
  return `${body}.${createHmac("sha256", JWT_SECRET).update(body).digest("base64url")}`;
}
export const ANON_KEY = sign({ role: "anon" });
export const SERVICE_KEY = sign({ role: "service_role" });

export const env = {
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY,
  STRIPE_SECRET_KEY: "sk_test_local",
  STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
  STRIPE_API_BASE: "http://localhost:54331",
  AI_API_KEY: "local-fake-key",
  AI_BASE_URL: "http://localhost:54332",
  DATABASE_URL: DB_URL,
};
