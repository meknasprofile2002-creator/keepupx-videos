// Services externes simulés pour le développement et les tests. Jamais en production.
//   :54321  passerelle Supabase (/auth/v1 -> GoTrue réel, /rest/v1 -> PostgREST réel)
//   :54331  Stripe simulé (état en mémoire, page de paiement, webhooks signés)
//   :54332  API de modèle de langage simulée (réponses en français, flux SSE)
import { createHmac, randomBytes } from "node:crypto";
import http from "node:http";
import { ANON_KEY, WEBHOOK_SECRET } from "./local.mjs";

const APP = process.env.APP_URL ?? "http://localhost:3000";
const read = async (req) => { const c = []; for await (const x of req) c.push(x); return Buffer.concat(c); };
const json = (res, status, body) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };

// ------------------------------------------------------------ Passerelle Supabase
const ROUTES = [["/auth/v1", 54329], ["/rest/v1", 54330]];
http.createServer((req, res) => {
  const cors = { "access-control-allow-origin": req.headers.origin ?? "*", "access-control-allow-headers": req.headers["access-control-request-headers"] ?? "*", "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS" };
  if (req.method === "OPTIONS") { res.writeHead(204, cors); return res.end(); }
  const route = ROUTES.find(([p]) => req.url.startsWith(p));
  if (!route) return json(res, 404, { message: "not found" });
  const headers = { ...req.headers };
  if (!headers.authorization) headers.authorization = `Bearer ${headers.apikey ?? ANON_KEY}`;
  const up = http.request({ host: "127.0.0.1", port: route[1], method: req.method, path: req.url.slice(route[0].length) || "/", headers }, (r) => {
    const h = { ...r.headers };
    for (const k of Object.keys(h)) if (k.startsWith("access-control")) delete h[k];
    res.writeHead(r.statusCode, { ...h, ...cors }); r.pipe(res);
  });
  up.on("error", () => json(res, 502, { message: "bad gateway" }));
  req.pipe(up);
}).listen(54321);

// ------------------------------------------------------------ Stripe
const uid = (p) => `${p}_${randomBytes(8).toString("hex")}`;
const now = () => Math.floor(Date.now() / 1000);
const db = { customer: {}, product: {}, price: {}, checkout: {}, subscription: {}, portal: {}, portalcfg: {}, invoice: {}, charge: {}, idem: {} };

function form(text) {
  const root = {};
  for (const [key, value] of new URLSearchParams(text)) {
    const path = key.replace(/\]/g, "").split("[");
    let node = root;
    path.forEach((p, i) => { if (i === path.length - 1) node[p] = value; else node = node[p] ??= {}; });
  }
  return root;
}
const list = (data) => ({ object: "list", data, has_more: false, url: "" });

async function webhook(type, object) {
  const payload = JSON.stringify({ id: uid("evt"), object: "event", type, created: now(), data: { object }, livemode: false });
  const t = now();
  const v1 = createHmac("sha256", WEBHOOK_SECRET).update(`${t}.${payload}`).digest("hex");
  const r = await fetch(`${APP}/api/stripe/webhook`, { method: "POST", body: payload, headers: { "stripe-signature": `t=${t},v1=${v1}`, "content-type": "application/json" } }).catch((e) => ({ status: String(e) }));
  console.log("webhook", type, r.status);
}
function setItem(sub, priceId) {
  sub.items = list([{ id: sub.items?.data[0].id ?? uid("si"), object: "subscription_item", quantity: 1, price: db.price[priceId], current_period_end: sub._end, current_period_start: now() }]);
}
async function bill(sub, amount) {
  const intent = uid("pi");
  const invoice = { id: uid("in"), object: "invoice", customer: sub.customer, amount_paid: amount, currency: "eur", created: now(), status: "paid", status_transitions: { paid_at: now() }, parent: { subscription_details: { subscription: sub.id } }, _intent: intent };
  db.invoice[invoice.id] = invoice;
  db.charge[intent] = { id: uid("ch"), object: "charge", customer: sub.customer, amount, amount_refunded: 0, payment_intent: intent };
  await webhook("invoice.paid", invoice);
}
const page = (res, title, body) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(`<!doctype html><meta name=viewport content="width=device-width"><title>Stripe simulé</title><style>body{font:16px system-ui;max-width:420px;margin:12vh auto;padding:0 20px}button{font:inherit;padding:12px 18px;margin:6px 6px 0 0}</style><p>STRIPE SIMULÉ — aucun paiement réel</p><h1>${title}</h1><form method=post>${body}</form>`);
};
const go = (res, url) => { res.writeHead(303, { location: url }); res.end(); };
const eur = (c) => `${(c / 100).toFixed(2).replace(".", ",")} €`;

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost:54331");
  const body = form((await read(req)).toString());
  const query = form(url.search.slice(1));
  const p = url.pathname.split("/").filter(Boolean);
  const missing = () => json(res, 404, { error: { type: "invalid_request_error", code: "resource_missing", message: `introuvable : ${req.method} ${url.pathname}` } });

  // Pages hébergées
  if (p[0] === "pay") {
    const s = db.checkout[p[1]];
    if (!s) return missing();
    if (s.status !== "open") return page(res, "Session expirée", "");
    const price = db.price[s._price];
    if (req.method === "GET") return page(res, `${db.product[price.product].name} — ${eur(price.unit_amount)} / mois`, `<button name=do value=pay>Payer</button><button name=do value=cancel>Annuler</button>`);
    if (body.do !== "pay") return go(res, s.cancel_url);
    s.status = "complete";
    const sub = { id: uid("sub"), object: "subscription", customer: s.customer, status: "active", created: now(), cancel_at_period_end: false, cancel_at: null, _end: now() + 30 * 86400 };
    db.subscription[sub.id] = sub; setItem(sub, s._price); s.subscription = sub.id;
    await webhook("customer.subscription.created", sub);
    await bill(sub, price.unit_amount);
    await webhook("checkout.session.completed", s);
    return go(res, s.success_url);
  }
  if (p[0] === "portal") {
    const s = db.portal[p[1]];
    if (!s) return missing();
    const flow = s._flow;
    const sub = Object.values(db.subscription).find((x) => x.customer === s.customer && x.status !== "canceled");
    if (flow?.type === "subscription_update_confirm") {
      const target = db.price[flow.subscription_update_confirm.items[0].price];
      if (req.method === "GET") return page(res, `Passer à ${db.product[target.product].name} — ${eur(target.unit_amount)} / mois`, `<button name=do value=confirm>Confirmer</button>`);
      const diff = target.unit_amount - sub.items.data[0].price.unit_amount;
      setItem(sub, target.id);
      await webhook("customer.subscription.updated", sub);
      if (diff > 0) await bill(sub, diff);
      return go(res, flow.after_completion.redirect.return_url);
    }
    if (req.method === "GET") return page(res, "Portail client", `<button name=do value=cancel>Résilier</button><button name=do value=resume>Reprendre</button><button name=do value=back>Retour</button>`);
    if (body.do !== "back" && sub) { sub.cancel_at_period_end = body.do === "cancel"; await webhook("customer.subscription.updated", sub); }
    return go(res, s.return_url);
  }
  // Pilotage des tests
  if (p[0] === "_test") {
    const sub = Object.values(db.subscription).filter((x) => x.customer === body.customer).at(-1);
    if (p[1] === "status") { sub.status = body.status; await webhook(body.status === "canceled" ? "customer.subscription.deleted" : "customer.subscription.updated", sub); }
    if (p[1] === "refund") { const c = Object.values(db.charge).find((x) => x.customer === body.customer); c.amount_refunded = c.amount; await webhook("charge.refunded", c); }
    if (p[1] === "subscriptions") return json(res, 200, Object.values(db.subscription).filter((x) => x.customer === body.customer));
    return json(res, 200, {});
  }

  if (!req.headers.authorization?.startsWith("Bearer sk_test_local")) return json(res, 401, { error: { type: "invalid_request_error", message: "clé absente" } });
  const [, kind, id, verb] = p;
  const idem = req.headers["idempotency-key"];
  if (req.method === "POST" && idem && db.idem[idem]) return json(res, 200, db.idem[idem]);
  const reply = (o) => { if (idem) db.idem[idem] = o; return json(res, 200, o); };
  const isPost = req.method === "POST";

  if (kind === "customers" && isPost) { const o = { id: uid("cus"), object: "customer", ...body }; db.customer[o.id] = o; return reply(o); }
  if (kind === "products" && isPost) { if (id && !db.product[id]) return missing(); const o = id ? Object.assign(db.product[id] ??= { id }, body) : { id: uid("prod"), object: "product", ...body }; db.product[o.id] = o; return reply(o); }
  if (kind === "prices") {
    if (!isPost) return db.price[id] ? json(res, 200, db.price[id]) : missing();
    const o = { id: uid("price"), object: "price", ...body, unit_amount: Number(body.unit_amount) }; db.price[o.id] = o; return reply(o);
  }
  if (kind === "subscriptions") {
    if (id && !db.subscription[id]) return missing();
    if (req.method === "DELETE") { db.subscription[id].status = "canceled"; json(res, 200, db.subscription[id]); return webhook("customer.subscription.deleted", db.subscription[id]); }
    if (id) return json(res, 200, db.subscription[id]);
    return json(res, 200, list(Object.values(db.subscription).filter((s) => s.customer === query.customer)));
  }
  if (kind === "invoice_payments") {
    const inv = Object.values(db.invoice).find((i) => i._intent === query.payment?.payment_intent);
    return json(res, 200, list(inv ? [{ id: uid("inpay"), invoice: inv.id }] : []));
  }
  if (kind === "checkout") {
    const sid = p[3];
    if (sid && p[4] === "expire") { db.checkout[sid].status = "expired"; return reply(db.checkout[sid]); }
    if (!isPost) return json(res, 200, list(Object.values(db.checkout).filter((s) => s.customer === query.customer && (!query.status || s.status === query.status))));
    const o = { id: uid("cs"), object: "checkout.session", status: "open", customer: body.customer, success_url: body.success_url, cancel_url: body.cancel_url, _price: body.line_items[0].price };
    o.url = `http://localhost:54331/pay/${o.id}`; db.checkout[o.id] = o; return reply(o);
  }
  if (kind === "billing_portal") {
    const cfg = p[3];
    if (cfg && !db.portalcfg[cfg]) return missing();
    if (id === "configurations") { const o = { id: cfg ?? uid("bpc"), object: "billing_portal.configuration", ...body }; db.portalcfg[o.id] = o; return reply(o); }
    const o = { id: uid("bps"), object: "billing_portal.session", customer: body.customer, return_url: body.return_url, _flow: body.flow_data };
    o.url = `http://localhost:54331/portal/${o.id}`; db.portal[o.id] = o; return reply(o);
  }
  void verb;
  missing();
}).listen(54331);

// ------------------------------------------------------------ Modèle de langage
const CAST = [
  ["Nora Vasseur", "Gardienne de nuit", "nora"], ["Elias Morel", "Technicien disparu", "elias"], ["Madame Kerr", "Propriétaire de l’immeuble", "kerr"],
].map(([name, role, k]) => ({
  name, role, appearance: `${name} : la trentaine, regard fixe, cicatrice fine au sourcil gauche.`, clothing: "Parka bleu nuit, bottines noires, trousseau de clés.",
  personality: "Méthodique, sceptique, incapable de laisser une porte entrouverte.", backstory: "A grandi au septième étage, celui qui n’existe plus sur les plans.",
  voice: "Voix basse, phrases courtes, répond par des questions.", visual_tag: `${k}: adult, short dark hair, thin scar on left eyebrow, midnight blue parka, black boots, ring of keys`,
}));
function answer(schema, prompt) {
  const keys = Object.keys(schema.properties ?? {});
  if (keys.includes("logline")) {
    const n = Number(/Exactement (\d+)/.exec(prompt)?.[1] ?? 3);
    return { title: "Le Septième Étage", alt_titles: ["Entre deux étages", "La Ronde de nuit", "Porte 7"], logline: "Une gardienne de nuit découvre un étage qui n’existe que de 3 h 07 à 3 h 14.",
      synopsis: "Chaque nuit, l’ascenseur de la tour Kerr s’arrête sept minutes à un étage absent des plans. Nora y retrouve la voix d’un technicien disparu.",
      arc_beginning: "Nora entend quelqu’un frapper derrière un mur plein.", arc_middle: "Elle comprend que l’étage garde ceux qui y dorment.", arc_end: "Elle prend la place d’Elias pour fermer la porte.",
      visual_style: "Cold teal night light, warm lift interior, 35mm grain", characters: CAST,
      episodes: Array.from({ length: n }, (_, i) => ({ title: ["3 h 07", "La voix d’Elias", "Sept minutes", "Le registre", "Porte fermée"][i] ?? `Nuit ${i + 1}`, outline: `Nuit ${i + 1} : Nora s’approche du septième étage et découvre un nouvel indice.` })) };
  }
  if (keys.includes("beats")) {
    const n = /épisode (\d+), « (.+?) »/.exec(prompt);
    return { title: n?.[2] ?? "Épisode", hook: "L’ascenseur s’ouvre sur un étage plongé dans le noir. Une main tient la porte.",
      beats: [
        { heading: "INT. HALL — NUIT", visual: "Hall vide, néon qui clignote, Nora seule derrière son comptoir.", camera: "Plan large fixe, puis lent travelling avant.", action: "L’horloge passe à 3 h 07. L’ascenseur descend sans avoir été appelé.", dialogue: [{ character: "Nora Vasseur", line: "Personne n’habite au sept.", delivery: "à voix basse" }] },
        { heading: "INT. ASCENSEUR — NUIT", visual: "Cabine chaude, un bouton 7 apparaît entre le 6 et le 8.", camera: "Gros plan sur le doigt, bascule vers le visage.", action: "Nora appuie. La lumière tombe.", dialogue: [{ character: "Elias Morel", line: "Ne sors pas. Quoi que je te dise.", delivery: "voix dans l’interphone" }] },
        { heading: "INT. SEPTIÈME ÉTAGE — NUIT", visual: "Couloir identique au hall, mais inversé.", camera: "Caméra épaule, derrière Nora.", action: "Elle avance d’un pas. La porte se referme.", dialogue: [] },
      ], cliffhanger: "Au bout du couloir, Nora se voit elle-même, assise au comptoir.", recap: "Nora a appuyé sur le bouton 7. Elias lui a interdit de sortir. La porte s’est refermée derrière elle." };
  }
  if (keys.includes("scenes")) {
    const pro = Boolean(schema.properties.scenes.items.properties?.image_prompt ?? JSON.stringify(schema).includes("image_prompt"));
    return { scenes: ["La main", "3 h 07", "Le bouton", "Le double"].map((title, i) => ({ title, description: "Nora face à l’ascenseur, seule source de lumière.", camera: "Travelling avant lent", sound: "Bourdonnement du néon, silence, un coup sourd", dialogue: i === 1 ? "NORA : Personne n’habite au sept." : "", seconds: 6,
      ...(pro ? { characters: ["Nora Vasseur"], image_prompt: "Nora Vasseur stands before an open lift, teal night light, 35mm, shallow depth of field", video_prompt: "Slow push-in, the lift light flickers, Nora Vasseur turns her head" } : {}) })) };
  }
  return { description: "Elle n’aurait jamais dû appuyer sur ce bouton.", hashtags: ["#septiemeetage", "#seriehorreur", "#storytime", "#suspense", "#fyp"], titles: ["Cet étage n’existe pas", "3 h 07, chaque nuit", "Ne sors pas"],
    ...(keys.includes("hooks") ? { hooks: ["« Personne n’habite au sept. »", "Un bouton apparaît entre le 6 et le 8."], pacing: "Coupe la scène 1 dès que l’horloge change.", duration: "Vise 45 secondes : la scène 3 peut perdre deux plans.", cliffhangers: ["Le téléphone du comptoir sonne : c’est son propre numéro."] } : {}) };
}
http.createServer(async (req, res) => {
  const body = JSON.parse((await read(req)).toString() || "{}");
  const prompt = JSON.stringify(body.messages ?? "").replace(/\\n/g, "\n");
  if (prompt.includes("[[panne]]")) return json(res, 400, { type: "error", error: { type: "invalid_request_error", message: "panne simulée" } });
  const refused = prompt.includes("[[refus]]");
  const text = refused ? "" : JSON.stringify(answer(body.output_config.format.schema, prompt));
  res.writeHead(200, { "content-type": "text/event-stream" });
  const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
  ev("message_start", { message: { id: uid("msg"), type: "message", role: "assistant", model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: Math.round(prompt.length / 4), output_tokens: 1 } } });
  ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
  const size = Math.ceil(text.length / 12) || 1;
  const wait = Number(process.env.AI_DELAY ?? 100);
  for (let i = 0; i < text.length; i += size) { ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: text.slice(i, i + size) } }); await new Promise((r) => setTimeout(r, wait)); }
  ev("content_block_stop", { index: 0 });
  ev("message_delta", { delta: { stop_reason: refused ? "refusal" : "end_turn", stop_sequence: null }, usage: { output_tokens: Math.round(text.length / 4) } });
  ev("message_stop", {});
  res.end();
}).listen(54332);
console.log("Services simulés prêts : Supabase :54321, Stripe :54331, IA :54332");
