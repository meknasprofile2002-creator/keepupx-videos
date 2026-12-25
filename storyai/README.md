# StoryAI

Plateforme SaaS qui transforme une idée en série verticale (TikTok, Reels, Shorts) : intrigue, personnages, épisodes, storyboard, publication.

Next.js 16, Tailwind CSS 4, Supabase (Postgres, Auth, RLS), Stripe Billing, API Claude.

## Essayer en local, sans aucun compte

Il faut Node 20.9+ et Docker.

```bash
npm install
npm run stack:up      # vraie base et vraie authentification Supabase, e-mails sur http://localhost:54324
npm run fakes         # terminal 2 : Stripe et IA simulés
npm run dev           # terminal 3 : http://localhost:3000
npm run make-admin -- ton@email.fr   # après ton inscription
```

Ouvre ensuite **Admin > Offres > Synchroniser avec Stripe** : sans cette étape, personne ne peut s'abonner. À refaire quand `npm run fakes` redémarre, car son état est en mémoire.

L'IA simulée renvoie toujours la même histoire. Pour la vraie, mets `AI_API_KEY` dans `.env.local` et retire `AI_BASE_URL`.

## Mettre en ligne

1. **Supabase** : crée un projet, puis `npx supabase link` et `npx supabase db push` (ou colle `supabase/migrations/*.sql` dans l'éditeur SQL).
   - *Authentication > URL Configuration* : ton domaine en *Site URL*, et `https://ton-domaine.fr/auth/callback**` en *Redirect URLs*.
   - *Authentication > SMTP* : branche un vrai service d'envoi, celui par défaut est limité à quelques e-mails par heure.
   - Conseillé : dans les modèles d'e-mail, utilise le lien `{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=signup` (`type=recovery`, `type=email_change` pour les autres). Il marche même si l'e-mail est ouvert sur un autre appareil.
2. **Hébergeur** (Vercel, par exemple) : dossier racine `storyai`, variables de `.env.example`. Les générations durent souvent une à deux minutes : la durée maximale des fonctions doit atteindre 300 s.
3. **Stripe** : ajoute un webhook vers `https://ton-domaine.fr/api/stripe/webhook` avec `checkout.session.completed`, `customer.subscription.*`, `invoice.paid`, `invoice.payment_failed`, `charge.refunded`.
4. Inscris-toi, lance `npm run make-admin`, puis **Admin > Offres > Synchroniser avec Stripe**. Cela crée les produits, les prix et le portail client.
5. Complète les passages entre crochets de `app/legal/[slug]/page.tsx` et fais-les relire.

En passant des clés Stripe de test aux clés réelles, relance la synchronisation et vide `profiles.stripe_customer_id` des comptes de test.

## Comment les règles sont appliquées

- **Quotas** : `reserve_usage` (SQL) réserve un crédit avant l'appel à l'IA, sous verrou ; `settle_usage` le valide ou le rend. Toutes les limites sont dans la table `plans`, modifiable depuis l'administration.
- **Données** : le navigateur ne peut que lire ses lignes et modifier des colonnes de contenu (RLS et droits par colonne). Rôles, crédits et abonnements ne changent que côté serveur.
- **Abonnements** : chaque webhook déclenche une relecture chez Stripe. Un paiement en échec ramène aux limites Free.
- **Secrets** : seules l'URL et la clé *anon* de Supabase arrivent dans le navigateur, elles sont publiques par conception.

## Où trouver quoi

| Dossier | Contenu |
|---|---|
| `app/`, `components/` | pages, routes d'API, interface |
| `lib/ai/` | `writers.ts` : prompts et formats ; `provider.ts` : seul fichier lié au modèle de langage |
| `lib/generation.ts` | cycle réserver, générer, enregistrer, débiter |
| `lib/stripe/` | paiement, synchronisation, catalogue |
| `lib/media/provider.ts` | interface à implémenter pour générer de vraies images et vidéos (table `media_jobs` prête) |
| `supabase/migrations/` | schéma, sécurité, fonctions |
| `dev/` | pile locale et services simulés |

## Tests

```bash
npm test              # unités, quotas et sécurité sur la vraie base (stack:up requis)
npm run build && npm run test:e2e   # parcours complets dans un navigateur
docker run --rm -p 12111:12111 stripe/stripe-mock   # facultatif : valide nos appels contre la spécification Stripe
```
