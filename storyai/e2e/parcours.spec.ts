import { expect, test, type Page } from "@playwright/test";
import pg from "pg";
// @ts-expect-error module JavaScript sans types
import { DB_URL } from "../dev/local.mjs";

const db = new pg.Pool({ connectionString: DB_URL });
const one = async (sql: string, args: unknown[] = []) => (await db.query(sql, args)).rows[0];
const run = Date.now();
const email = `lea.${run}@test.local`, adminEmail = `admin.${run}@test.local`, password = "motdepasse-solide";
const account = (mail: string) => one("select * from profiles where email = $1", [mail]);
let seriesUrl = "";

async function mailLink(to: string, page: Page) {
  let id = "";
  await expect.poll(async () => {
    const r = await (await page.request.get(`http://localhost:54324/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)).json();
    id = r.messages?.[0]?.ID ?? ""; return id;
  }).not.toBe("");
  const mail = await (await page.request.get(`http://localhost:54324/api/v1/message/${id}`)).json();
  await page.request.delete("http://localhost:54324/api/v1/messages", { data: { IDs: [id] } });
  return /href="([^"]+)"/.exec(mail.HTML)![1]!.replaceAll("&amp;", "&");
}
async function signup(page: Page, mail: string) {
  await page.goto("/signup");
  await page.getByLabel("Prénom ou pseudo").fill("Léa");
  await page.getByLabel("E-mail").fill(mail);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Créer mon compte" }).click();
  await expect(page.getByRole("heading", { name: "Vérifie ta boîte mail" })).toBeVisible();
  await page.goto(await mailLink(mail, page));
  await expect(page).toHaveURL(/\/dashboard/);
}
async function login(page: Page, mail: string) {
  await page.goto("/login");
  await page.getByLabel("E-mail").fill(mail);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/(dashboard|suspended)/);
}
async function stripeTest(page: Page, action: string, form: Record<string, string>) {
  const { stripe_customer_id: customer } = await account(email);
  return page.request.post(`http://localhost:54331/_test/${action}`, { form: { customer, ...form } });
}

test.describe.configure({ mode: "serial" });
test.afterAll(async () => { await db.end(); });

test("vitrine : titre, faux avis signalés, démonstration, pages privées fermées", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Transforme tes idées en séries captivantes grâce à l’IA.");
  await expect(page.getByText("Témoignages fictifs")).toBeVisible();
  await page.getByRole("tab", { name: /Ton storyboard/ }).click();
  await expect(page.getByText("Prompt image")).toBeVisible();
  expect(errors).toEqual([]);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login\?next=%2Fadmin/);
  expect((await page.request.post("/api/generate/story", { data: {} })).status()).toBe(401);
});

test("administrateur : relie les offres à Stripe", async ({ page }) => {
  await signup(page, adminEmail);
  await page.goto("/admin/users");
  await expect(page.getByText("Cette scène a été coupée au montage")).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  await db.query("update profiles set role='admin' where email=$1", [adminEmail]);
  await page.goto("/admin/plans");
  await page.getByRole("button", { name: "Synchroniser avec Stripe" }).click();
  await expect(page.getByText("Offres synchronisées avec Stripe")).toBeVisible();
  await expect(page.getByText("Reliée à Stripe")).toHaveCount(2);
});

test("inscription, création d’une série, génération et sauvegarde d’un épisode", async ({ page }) => {
  await signup(page, email);
  await page.getByRole("link", { name: "Créer ma première série" }).click();
  await page.getByText("Horreur", { exact: true }).first().click();
  await page.getByLabel("Ton idée").fill("Un ascenseur s’arrête à un étage absent");
  await page.getByRole("button", { name: "Créer ma série" }).click();
  await expect(page.getByRole("status").getByText(/En cours d’écriture/)).toBeVisible();
  await expect(page).toHaveURL(/\/series\/[0-9a-f-]{36}$/);
  seriesUrl = page.url();
  await expect(page.getByRole("heading", { name: "Le Septième Étage" })).toBeVisible();

  await page.getByRole("link", { name: "Écrire l’épisode 1" }).click();
  await page.getByRole("button", { name: "Écrire l’épisode" }).click();
  await expect(page.getByLabel(/Accroche/)).toHaveValue(/L’ascenseur s’ouvre/);
  await expect(page.getByLabel("Cliffhanger")).toHaveValue(/Nora se voit/);

  await page.getByLabel("Réplique").first().fill("Le sept n’existe pas.");
  await page.getByRole("button", { name: "Enregistrer", exact: true }).first().click();
  await expect(page.getByText("Épisode enregistré")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Réplique").first()).toHaveValue("Le sept n’existe pas.");
  const { id } = await account(email);
  expect(await one("select status, output_tokens > 0 t from usage_events where user_id=$1 and kind='episode'", [id])).toEqual({ status: "committed", t: true });
});

test("Free : fonctions payantes et quotas refusés par le serveur", async ({ page }) => {
  await login(page, email);
  await page.goto(`${seriesUrl}/episodes/1/storyboard`);
  await expect(page.getByText("Offre Creator")).toBeVisible();
  const seriesId = seriesUrl.split("/").pop()!;
  const post = (path: string, data: object) => page.request.post(`/api/generate/${path}`, { data });
  expect((await post("storyboard", { seriesId, number: 1 })).status()).toBe(403);
  expect((await post("tiktok", { seriesId, number: 1 })).status()).toBe(403);
  expect((await page.request.get(`/api/series/${seriesId}/export?format=md`)).status()).toBe(403);
  expect((await post("story", { idea: "", genre: "drame", tone: "", episodes: 3, seconds: 60 })).status()).toBe(402);
  expect((await page.request.post("/api/generate/episode", { data: { seriesId, number: 2 }, headers: { origin: "https://evil.tld" } })).status()).toBe(403);

  // Une panne et un refus de l’IA ne coûtent rien.
  for (const [note, code] of [["[[panne]]", "AI_FAILED"], ["[[refus]]", "AI_REFUSED"]]) {
    expect(await (await post("episode", { seriesId, number: 2, note })).text()).toContain(code);
  }
  expect(await (await post("episode", { seriesId, number: 2 })).text()).toContain('"done"');
  expect((await post("episode", { seriesId, number: 3 })).status()).toBe(402);
  await page.goto(`${seriesUrl}/episodes/3`);
  await expect(page.getByText("Tu as utilisé tous tes épisodes du mois.")).toBeVisible();
  await page.goto("/series/new");
  await expect(page.getByText("Ton offre est complète")).toBeVisible();
});

test("paiement Creator, storyboard, TikTok, personnages et export", async ({ page }) => {
  await login(page, email);
  await page.goto("/billing");
  await page.getByRole("button", { name: "Choisir Creator" }).click();
  await page.getByRole("button", { name: "Payer" }).click();
  await expect(page.getByText("Ton offre Creator est à jour")).toBeVisible();
  await expect(page.getByText("14,99 € par mois")).toBeVisible();
  const { id } = await account(email);
  expect(await one("select amount_cents from payments where user_id=$1", [id])).toEqual({ amount_cents: 1499 });

  await page.goto(`${seriesUrl}/episodes/1/storyboard`);
  await page.getByRole("button", { name: "Créer le storyboard" }).click();
  await expect(page.getByText("4 plans, 24 s au total")).toBeVisible();
  await expect(page.getByText("Prompt image")).toHaveCount(0);
  await page.getByRole("button", { name: "Modifier le plan 1" }).click();
  await page.getByLabel("Secondes").fill("9");
  await page.getByRole("dialog").getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("4 plans, 27 s au total")).toBeVisible();

  await page.goto(`${seriesUrl}/episodes/1/tiktok`);
  await page.getByRole("button", { name: "Préparer la publication" }).click();
  await expect(page.getByLabel("Hashtags")).toHaveValue(/#suspense/);
  await expect(page.getByText("Accroches pour les 3 premières secondes")).toHaveCount(0);

  await page.goto(`${seriesUrl}/characters`);
  await page.getByLabel("Vêtements").first().fill("Imperméable jaune");
  await page.getByRole("button", { name: "Enregistrer la fiche" }).first().click();
  await expect(page.getByText("Fiche enregistrée")).toBeVisible();
  await page.getByRole("button", { name: "Descendre Nora Vasseur" }).click();
  await expect(page.locator("details summary").first()).toContainText("Elias Morel");

  await page.goto(seriesUrl);
  await page.getByRole("button", { name: "Exporter" }).click();
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: /Markdown/ }).click()]);
  expect(file.suggestedFilename()).toBe("le-septieme-etage.md");
  const text = await (await page.request.get(`/api/series/${seriesUrl.split("/").pop()}/export?format=md`)).text();
  expect(text).toContain("Imperméable jaune");
  expect(text).toContain("Le sept n’existe pas.");
});

test("passage à Pro : prompts cohérents, outils avancés, duplication, projets", async ({ page }) => {
  await login(page, email);
  await page.goto("/billing");
  await page.getByRole("button", { name: "Choisir Pro" }).click();
  await page.getByRole("button", { name: "Confirmer" }).click();
  await expect(page.getByText("Ton offre Pro est à jour")).toBeVisible();
  const { stripe_customer_id: customer } = await account(email);
  expect(await (await page.request.post("http://localhost:54331/_test/subscriptions", { form: { customer } })).json()).toHaveLength(1);

  await page.goto(`${seriesUrl}/episodes/1/storyboard`);
  await page.getByRole("button", { name: "Refaire le storyboard" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Refaire" }).click();
  await expect(page.getByText("Prompt image")).toHaveCount(4);
  await expect(page.getByText(/thin scar on left eyebrow/)).toHaveCount(8);
  await page.goto(`${seriesUrl}/episodes/1/tiktok`);
  await page.getByRole("button", { name: "Proposer autre chose" }).click();
  await expect(page.getByText("Accroches pour les 3 premières secondes")).toBeVisible();

  await page.goto(seriesUrl);
  await page.getByRole("button", { name: "Dupliquer" }).click();
  await expect(page.getByRole("heading", { name: "Le Septième Étage (copie)" })).toBeVisible();
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Actions pour Le Septième Étage (copie)" }).click();
  await page.getByRole("button", { name: "Classer" }).click();
  await page.getByLabel("Nom du projet").fill("Univers Kerr");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: "Univers Kerr" })).toHaveCount(1);
  await page.getByRole("button", { name: "Actions pour Le Septième Étage (copie)" }).click();
  await page.getByRole("button", { name: "Supprimer" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Supprimer" }).click();
  await expect(page.getByText("Série supprimée")).toBeVisible();
});

test("échec de paiement, reprise, résiliation, remboursement, webhook falsifié", async ({ page }) => {
  await login(page, email);
  await stripeTest(page, "status", { status: "past_due" });
  await page.goto("/dashboard");
  await expect(page.getByText("Ton dernier paiement a échoué")).toBeVisible();
  const seriesId = seriesUrl.split("/").pop();
  expect((await page.request.post("/api/generate/storyboard", { data: { seriesId, number: 1 } })).status()).toBe(403);
  await stripeTest(page, "status", { status: "active" });
  await page.goto("/billing");
  await page.getByRole("button", { name: "Gérer le paiement" }).click();
  await page.getByRole("button", { name: "Résilier" }).click();
  await expect(page.getByText("Résiliation programmée")).toBeVisible();
  await stripeTest(page, "refund", {});
  const { id } = await account(email);
  expect(Number((await one("select sum(refunded_cents) s from payments where user_id=$1", [id])).s)).toBeGreaterThan(0);
  await stripeTest(page, "status", { status: "canceled" });
  await page.goto("/dashboard");
  await expect(page.getByText("Free", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Le Septième Étage" }).first()).toBeVisible();
  const forged = await page.request.post("/api/stripe/webhook", { data: "{}", headers: { "stripe-signature": "t=1,v1=00" } });
  expect(forged.status()).toBe(400);
});

test("administrateur : statistiques, crédits, suspension, offres", async ({ page, browser }) => {
  await login(page, adminEmail);
  await page.goto("/admin");
  await expect(page.getByText("Revenu mensuel récurrent")).toBeVisible();
  await page.goto(`/admin/users?q=${encodeURIComponent(email)}`);
  await page.getByRole("button", { name: "Crédits" }).click();
  await page.getByLabel("Épisodes à ajouter ou à retirer").fill("3");
  await page.getByRole("button", { name: "Appliquer" }).click();
  await expect(page.getByText("Crédits mis à jour")).toBeVisible();
  expect((await account(email)).bonus_credits).toBe(3);

  const lea = await (await browser.newContext()).newPage();
  await login(lea, email);
  await page.getByRole("button", { name: "Suspendre" }).click();
  await page.getByLabel("Motif, visible par la personne").fill("Partage de compte");
  await page.getByRole("dialog").getByRole("button", { name: "Suspendre" }).click();
  await expect(page.getByText("Compte suspendu")).toBeVisible();
  await lea.goto("/dashboard");
  await expect(lea.getByText("Motif : Partage de compte")).toBeVisible();
  await page.getByRole("button", { name: "Réactiver" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Réactiver" }).click();
  await expect(page.getByText("Compte réactivé")).toBeVisible();
  await lea.goto("/dashboard");
  await expect(lea.getByRole("heading", { name: "Bonjour Léa" })).toBeVisible();

  await page.goto("/admin/plans");
  const creator = page.getByRole("form", { name: "Offre Creator" });
  const before = (await one("select stripe_price_id p from plans where id='creator'")).p;
  await creator.getByLabel("Prix par mois, en euros").fill("15.99");
  await creator.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.getByText("Offre enregistrée")).toBeVisible();
  expect((await one("select stripe_price_id p from plans where id='creator'")).p).not.toBe(before);
  await lea.goto("/pricing");
  await expect(lea.getByText("15,99 €")).toBeVisible();
  await creator.getByLabel("Prix par mois, en euros").fill("14.99");
  await creator.getByRole("button", { name: "Enregistrer" }).click();
  await expect.poll(async () => (await one("select price_cents c from plans where id='creator'")).c).toBe(1499);
  await page.goto("/admin/payments");
  await expect(page.getByText("Partage de compte").first()).toBeVisible();
});

test("mot de passe oublié, puis suppression du compte", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("E-mail").fill(email);
  await page.getByRole("button", { name: "Recevoir le lien" }).click();
  await expect(page.getByRole("status")).toContainText("un lien vient de partir");
  await page.goto(await mailLink(email, page));
  await page.getByLabel("Nouveau mot de passe").fill(`${password}-2`);
  await page.getByRole("button", { name: "Changer le mot de passe" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.goto("/settings");
  await page.getByRole("button", { name: "Supprimer mon compte" }).click();
  await page.getByLabel(/pour confirmer/).fill(email);
  await page.getByRole("dialog").getByRole("button", { name: "Supprimer" }).click();
  await expect(page).toHaveURL("http://localhost:3000/");
  expect(await account(email)).toBeUndefined();
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});
