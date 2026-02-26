# BMI - Plateforme de gestion et e-commerce

## Vue d'ensemble
Application complete avec deux modules:
- Gestion des equipements (admin, gestionnaire, technicien)
- E-commerce (admin, client)

## Fonctionnalites principales
- Authentification Firebase avec roles
- Dashboards par role (Admin, Gestionnaire, Technicien, Client)
- Gestion des equipements, maintenances et pannes
- Profil utilisateur (consultation, mise a jour, suppression)
- Boutique: produits, categories, panier, commandes, paiement simule
- Upload et affichage des images (equipements et produits)

## Stack technique
- Frontend: Nuxt 4, Vue 3, Tailwind CSS, Iconify, Chart.js
- Backend: Node.js, Express, Firebase Admin/Firestore, Neon Postgres

## Structure du projet
- [backend/](backend/): API Express
- [frontend/](frontend/): application Nuxt

## Prerequis
- Node.js 18+ (recommande)
- Un projet Firebase (Auth + Firestore)
- Une base Neon Postgres

## Installation

### 1) Backend
```bash
cd backend
npm install
```

Creer [backend/.env.local](backend/.env.local) avec:
```env
# Firebase admin
FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json
# ou
FIREBASE_SERVICE_ACCOUNT={"type":"service_account",...}

# Firebase client
FIREBASE_API_KEY=...
FIREBASE_AUTH_DOMAIN=...
FIREBASE_PROJECT_ID=...

# Neon Postgres
NEON_DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
```

Placer votre fichier service account (JSON) dans [backend/serviceAccountKey.json](backend/serviceAccountKey.json).

Lancer le backend:
```bash
npm run dev
```
Le serveur demarre sur `http://localhost:3000`.

### 2) Frontend
```bash
cd frontend
npm install
```

Creer un fichier [.env](frontend/.env) (ou configurer vos variables d'environnement):
```env
NUXT_PUBLIC_API_BASE=http://localhost:3000/api
```

Lancer le frontend:
```bash
npm run dev
```
Le serveur Nuxt demarre par defaut sur `http://localhost:3001`.

## Roles et acces
- ADMIN: dashboards, users, e-commerce admin
- GESTIONNAIRE: equipements, maintenances, pannes
- TECHNICIEN: interventions, pannes
- CLIENT: boutique, panier, commandes

## Notes sur les images
- Les images sont stockees en binaire dans Neon (tables `equipment_images` et `product_images`).
- Les URLs images sont publiques pour l'affichage via le navigateur.

## Scripts utiles
Backend:
- `npm run dev` (nodemon)
- `npm start`

Frontend:
- `npm run dev`
- `npm run build`
- `npm run preview`

## Deploiement
Adapter `NUXT_PUBLIC_API_BASE` et vos variables Firebase/Neon selon l'environnement.

## Licence
Projet prive (a definir).