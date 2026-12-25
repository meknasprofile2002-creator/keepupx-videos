// npm run make-admin -- email@exemple.com   (nécessite DATABASE_URL dans .env.local)
import pg from "pg";
const email = process.argv[2];
if (!email || !process.env.DATABASE_URL) {
  console.error("Usage : npm run make-admin -- email@exemple.com (DATABASE_URL requis)");
  process.exit(1);
}
const db = new pg.Client(process.env.DATABASE_URL);
await db.connect();
const { rowCount } = await db.query("update public.profiles set role = 'admin' where lower(email) = lower($1)", [email]);
await db.end();
console.log(rowCount ? `${email} est administrateur.` : `Aucun compte pour ${email} : inscris-toi d'abord.`);
process.exit(rowCount ? 0 : 1);
