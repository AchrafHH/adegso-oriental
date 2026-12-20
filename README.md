# ADEGSO ORIENTAL

Plateforme e-commerce bilingue (français / arabe) du magasin **ADEGSO ORIENTAL** à Oujda, Maroc.

Un seul site, un seul catalogue et un seul panier pour les univers **ADEGSO** et **QAWI**.

## Fonctionnalités

- Accueil, catalogue, fiches produits, panier mixte
- Commande invitée et commande avec compte
- Paiement à la livraison
- Commande WhatsApp avec trace enregistrée
- Suivi sécurisé par jeton
- Back-office mobile : produits, stocks, commandes, fabricants, promotions, livraisons, paramètres
- Interface français / arabe avec affichage RTL

Les frais de livraison restent configurables dans l'administration. Tant qu'aucun tarif n'est défini, le magasin les confirme avant validation.

## Démarrage

```bash
npm install
npm run dev
```

Le back-office est disponible sur `/admin`. Au premier accès, créez le compte administrateur. Sur téléphone, utilisez la barre du bas et le menu Plus.

Sans clés Supabase, l'application fonctionne avec une base locale dans le navigateur. Pour un projet Supabase neuf, exécutez `supabase/migrations/002_production.sql`. Le fichier `001_init.sql` est le brouillon initial.

## Configuration

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Sur Netlify, ajoutez ces deux variables d'environnement. Dans Supabase, activez l'authentification e-mail, puis créez le premier administrateur depuis `/admin`.

```bash
npm test
```

## Hébergement prévu

- Frontend : Netlify
- Backend : Supabase
- Code : GitHub
