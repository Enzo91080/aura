# API – SmartCafé (Express + MongoDB)

API Node.js/Express pour :
- Auth **JWT** + rôles (**MANAGER**, **STAFF**)
- CRUD menu (**catégories**, **produits**)
- Gestion des **tables**
- Gestion des **commandes** (création côté mobile + suivi / changement de statut côté web)
- Sécurité (Helmet, CORS, rate-limit), validation (Zod), logs (Pino)
- Documentation Swagger

## Prérequis
- Node.js 18+
- MongoDB (recommandé via Docker, voir README racine)

## Configuration
Copie l'exemple :

```bash
cp .env.example .env
```

Variables principales :
- `PORT` (par défaut `4000`)
- `MONGO_URI` (par défaut Mongo en Docker avec auth root/root)
- `JWT_SECRET`
- `CORS_ORIGINS` (web, etc.)

## Installer
```bash
npm install
```

## Seed (comptes de démo)
```bash
npm run seed
```

Comptes :
- Manager : `manager@demo.com` / `manager123`
- Staff   : `staff@demo.com` / `staff123`

## Lancer
Dev :
```bash
npm run dev
```

Prod :
```bash
npm start
```

## URLs
- API : http://localhost:4000
- Swagger : http://localhost:4000/docs
