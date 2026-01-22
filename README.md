# SmartCafé – Clean architecture (API / Web / Mobile)

Ce ZIP contient 3 projets **séparés** (pas de monorepo) :

- `api/` : Node.js + Express + MongoDB (JWT + rôles + Swagger)
- `web/` : React + Vite + **Ant Design** (gérance)
- `mobile/` : Expo React Native (commande client)

## 0) Prérequis
- Node.js 18+
- Docker (recommandé) pour MongoDB

## 1) Démarrer MongoDB (Docker)
À la racine :

```bash
docker compose up -d
```

Mongo est exposé sur `localhost:27017` **avec auth** : `root/root`.

## 2) API

### Installer
```bash
cd api
npm install
cp .env.example .env
```

### Seed (comptes de démo)
```bash
npm run seed
```

Comptes :
- Manager : `manager@demo.com` / `manager123`
- Staff   : `staff@demo.com` / `staff123`

### Lancer
```bash
npm run dev
```

URLs :
- API : http://localhost:4000
- Swagger : http://localhost:4000/docs

## 3) Web (gérance)

```bash
cd web
npm install
cp .env.example .env
npm run dev
```

Web : http://localhost:5173

## 4) Mobile (commande)

```bash
cd mobile
npm install
cp .env.example .env
npm start
```

⚠️ Expo Go (téléphone) : `localhost` ne pointe pas vers ton PC.
Dans `mobile/.env`, mets l'IP de ton PC :

```env
EXPO_PUBLIC_API_URL=http://192.168.1.23:4000
```

Puis relance en clean :
```bash
npx expo start -c
```

## 5) Ordre conseillé (démo)
1. `docker compose up -d`
2. `api` : `npm run seed` puis `npm run dev`
3. `web` : `npm run dev`
4. `mobile` : `npm start`

## 6) Hébergement sur Vercel 🚀

Pour déployer votre application en production sur Vercel (100% gratuit) :

- 📖 **[Guide complet Vercel](./docs/hebergement-vercel.md)** : Instructions détaillées étape par étape
- ⚡ **[Déploiement rapide](./docs/deploiement-vercel-rapide.md)** : Checklist pour déployer en 20 minutes

**Services utilisés (tous gratuits) :**
- **API** : Vercel Serverless Functions
- **Web** : Vercel (optimisé pour Vite)
- **Base de données** : MongoDB Atlas (cluster M0 gratuit)
- **Mobile** : Expo (gratuit)

## 7) Dossier docs
Le dossier `docs/` contient des guides d'hébergement et des notes.
