// Quotas et sécurité testés contre la vraie base (npm run stack:up).
import { randomUUID } from "node:crypto";
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error module JavaScript sans types
import { ADMIN_DB_URL, ANON_KEY, DB_URL, sign } from "../dev/local.mjs";

const REST = "http://127.0.0.1:54330";
const pool = new pg.Pool({ connectionString: DB_URL, max: 12 });
const root = new pg.Pool({ connectionString: ADMIN_DB_URL, max: 2 });
const q = async (sql: string, args: unknown[] = []) => (await pool.query(sql, args)).rows;
const users: string[] = [];

async function user(plan?: "creator" | "pro", status = "active") {
  const id = randomUUID();
  users.push(id);
  await root.query("insert into auth.users (id, email, aud, role) values ($1, $2, 'authenticated', 'authenticated')", [id, `${id}@test.local`]);
  if (plan) await q("insert into subscriptions (user_id, stripe_subscription_id, plan_id, status, synced_at, current_period_end) values ($1,$2,$3,$4, now(), now() + interval '20 days')", [id, `sub_${id}`, plan, status]);
  return id;
}
const reserve = async (id: string, kind = "episode", subject: string = randomUUID()) => (await q("select reserve_usage($1,$2,$3) id", [id, kind, subject]))[0].id as string;
const settle = (id: string, ok: boolean) => q("select settle_usage($1,$2)", [id, ok]);
const story = async (id: string, title = "Série") => (await q("select create_series($1,$2,$3,$4) id", [id,
  JSON.stringify({ title, genre: "drame", episode_seconds: 60, idea: "", tone: "", logline: "", synopsis: "", arc_beginning: "", arc_middle: "", arc_end: "", visual_style: "", alt_titles: [] }),
  JSON.stringify([{ name: "Nora", role: "r", appearance: "a", clothing: "c", personality: "p", backstory: "b", voice: "v", visual_tag: "t" }]),
  JSON.stringify([{ title: "Un", outline: "o" }, { title: "Deux", outline: "o" }])]))[0].id as string;
const rest = (path: string, id: string | null, init: RequestInit = {}) => fetch(`${REST}/${path}`, {
  ...init, headers: { Authorization: `Bearer ${id ? sign({ role: "authenticated", sub: id, aud: "authenticated" }) : ANON_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" } });

beforeAll(async () => { await q("select 1"); });
afterAll(async () => { await root.query("delete from auth.users where id = any($1)", [users]); await pool.end(); await root.end(); });

describe("quotas", () => {
  it("Free : 2 épisodes par mois, puis refus", async () => {
    const id = await user();
    await settle(await reserve(id), true); await settle(await reserve(id), true);
    await expect(reserve(id)).rejects.toThrow("QUOTA_EPISODE");
  });
  it("tient face à 10 requêtes simultanées", async () => {
    const id = await user();
    const results = await Promise.allSettled(Array.from({ length: 10 }, () => reserve(id)));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(2);
  });
  it("rend le crédit si la génération échoue, une seule fois", async () => {
    const id = await user();
    await q("update profiles set bonus_credits = 1 where id = $1", [id]);
    await settle(await reserve(id), true); await settle(await reserve(id), true);
    const bonus = await reserve(id);
    expect((await q("select bonus_credits b from profiles where id=$1", [id]))[0].b).toBe(0);
    await settle(bonus, false); await settle(bonus, false);
    expect((await q("select bonus_credits b from profiles where id=$1", [id]))[0].b).toBe(1);
  });
  it("libère les réservations abandonnées", async () => {
    const id = await user();
    await reserve(id); await reserve(id);
    await q("update usage_events set created_at = now() - interval '16 minutes' where user_id=$1", [id]);
    await expect(reserve(id)).resolves.toBeTruthy();
  });
  it("refuse deux générations du même épisode en même temps", async () => {
    const id = await user("creator");
    await reserve(id, "episode", "e1");
    await expect(reserve(id, "episode", "e1")).rejects.toThrow("BUSY");
  });
  it("repart à zéro chaque mois", async () => {
    const id = await user();
    await settle(await reserve(id), true); await settle(await reserve(id), true);
    await q("update usage_events set created_at = month_start() - interval '1 second' where user_id=$1", [id]);
    await expect(reserve(id)).resolves.toBeTruthy();
  });
  it("applique 30 et 100 épisodes aux offres payantes", async () => {
    for (const [plan, max] of [["creator", 30], ["pro", 100]] as const) {
      const id = await user(plan);
      await q("insert into usage_events (user_id,kind,subject,source,status) select $1,'episode','x','plan','committed' from generate_series(1,$2::int)", [id, max - 1]);
      await settle(await reserve(id), true);
      await expect(reserve(id)).rejects.toThrow("QUOTA_EPISODE");
    }
  });
  it("Free : une seule série, y compris par duplication ou créations simultanées", async () => {
    const id = await user();
    const parallel = await Promise.allSettled([reserve(id, "story", "a"), reserve(id, "story", "b")]);
    expect(parallel.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    await q("update usage_events set status='refunded' where user_id=$1", [id]);
    const s = await story(id);
    await expect(reserve(id, "story", "c")).rejects.toThrow("SERIES_LIMIT");
    await expect(q("select duplicate_series($1,$2)", [id, s])).rejects.toThrow("SERIES_LIMIT");
  });
  it("un paiement en échec ou un abonnement expiré ramène à Free", async () => {
    const late = await user("pro", "past_due");
    expect((await q("select effective_plan_id($1) p", [late]))[0].p).toBe("free");
    const old = await user("pro");
    await q("update subscriptions set current_period_end = now() - interval '4 days' where user_id=$1", [old]);
    expect((await q("select effective_plan_id($1) p", [old]))[0].p).toBe("free");
  });
  it("un compte suspendu ne génère plus", async () => {
    const id = await user("pro");
    await q("update profiles set is_suspended = true where id=$1", [id]);
    await expect(reserve(id)).rejects.toThrow("SUSPENDED");
  });
});

describe("séries", () => {
  it("duplique tout le contenu, et rien d'autrui", async () => {
    const id = await user("creator"), other = await user("creator");
    const s = await story(id);
    const [ep] = await q("select id from episodes where series_id=$1 and number=1", [s]);
    await q("select replace_scenes($1,$2,$3)", [id, ep.id, JSON.stringify([{ title: "Plan", description: "d", camera: "c", sound: "s", dialogue: "", seconds: 5.4 }])]);
    const copy = (await q("select duplicate_series($1,$2) id", [id, s]))[0].id;
    expect(await q("select (select count(*)::int from characters where series_id=$1) c, (select count(*)::int from episodes where series_id=$1) e, (select count(*)::int from scenes s join episodes e on e.id=s.episode_id where e.series_id=$1) s", [copy])).toEqual([{ c: 1, e: 2, s: 1 }]);
    await expect(q("select duplicate_series($1,$2)", [other, s])).rejects.toThrow("NOT_FOUND");
    await expect(q("select add_episode($1,$2,'x','')", [other, s])).rejects.toThrow("NOT_FOUND");
  });
  it("une lecture Stripe ancienne n'écrase pas une récente", async () => {
    const id = await user();
    const sub = (plan: string) => JSON.stringify({ id: `sub_${id}`, plan_id: plan, status: "active", price_cents: 1, current_period_end: "2099-01-01", cancel_at_period_end: false });
    await q("select apply_subscription($1,$2,now())", [id, sub("pro")]);
    await q("select apply_subscription($1,$2,now() - interval '1 minute')", [id, sub("creator")]);
    expect((await q("select plan_id from subscriptions where user_id=$1", [id]))[0].plan_id).toBe("pro");
  });
});

describe("accès direct à l'API Supabase avec un jeton d'utilisateur", () => {
  it("ne permet pas de s'attribuer un rôle, des crédits ou une offre", async () => {
    const id = await user();
    for (const [path, method, body] of [
      [`profiles?id=eq.${id}`, "PATCH", { role: "admin" }], [`profiles?id=eq.${id}`, "PATCH", { bonus_credits: 999 }],
      [`profiles?id=eq.${id}`, "PATCH", { is_suspended: false }],
      ["subscriptions", "POST", { user_id: id, stripe_subscription_id: "x", plan_id: "pro", status: "active", synced_at: "2026-01-01" }],
      [`usage_events?user_id=eq.${id}`, "DELETE", undefined], ["plans?id=eq.free", "PATCH", { max_episodes_month: 9999 }],
      ["series", "POST", { user_id: id, title: "pirate", genre: "drame", episode_seconds: 60 }],
      ["rpc/admin_adjust_credits", "POST", { p_admin: id, p_user: id, p_delta: 99, p_reason: "" }], ["rpc/admin_stats", "POST", {}],
      ["rpc/reserve_usage", "POST", { p_user: id, p_kind: "episode", p_subject: "x" }], ["rpc/get_entitlements", "POST", { p_user: id }],
      ["rpc/create_series", "POST", { p_user: id, p_series: {}, p_characters: [], p_episodes: [] }],
      ["admin_log", "GET", undefined], ["app_settings", "GET", undefined], ["stripe_events", "GET", undefined],
    ] as const) {
      const r = await rest(path, id, { method, ...(body ? { body: JSON.stringify(body) } : {}) });
      const text = await r.text();
      expect(r.status >= 400, `${method} ${path} -> ${r.status} ${text}`).toBe(true);
      expect(text, `${method} ${path}`).toMatch(/permission denied|42501|PGRST202/);
    }
  });
  it("cloisonne les données entre comptes, et un visiteur ne voit que les offres", async () => {
    const id = await user("creator"), other = await user("creator");
    const s = await story(id);
    expect(await (await rest(`series?id=eq.${s}`, id)).json()).toHaveLength(1);
    for (const t of ["series", "episodes", "characters"]) expect(await (await rest(`${t}?user_id=eq.${id}`, other)).json()).toEqual([]);
    expect(await (await rest(`profiles?id=eq.${id}`, other)).json()).toEqual([]);
    expect(await (await rest(`series?id=eq.${s}`, other, { method: "PATCH", body: '{"title":"volé"}' })).json()).toEqual([]);
    expect(await (await rest(`series?id=eq.${s}`, other, { method: "DELETE" })).json()).toEqual([]);
    expect((await rest("series", null)).status).toBe(401);
    expect(await (await rest("plans?select=id", null)).json()).toHaveLength(3);
    const planted = await rest("characters", other, { method: "POST", body: JSON.stringify({ series_id: s, user_id: other, name: "Intrus" }) });
    expect(planted.status).toBe(403);
  });
  it("les fiches restent fermées en Free et tout se ferme après suspension", async () => {
    const free = await user(), pro = await user("pro");
    await story(free); const s = await story(pro);
    expect(await (await rest("characters", free)).json()).toEqual([]);
    expect(await (await rest("characters", pro)).json()).toHaveLength(1);
    await q("update profiles set is_suspended = true where id=$1", [pro]);
    expect(await (await rest(`series?id=eq.${s}`, pro)).json()).toEqual([]);
  });
});
