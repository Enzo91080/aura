# Web – Gérance (Ant Design)

Interface web de gérance (Menu + Commandes) en **React + Vite** avec **Ant Design**.

## Prérequis
- Node.js 18+
- API démarrée sur `http://localhost:4000`

## Configuration
Copie `.env.example` en `.env` si besoin.

```bash
cp .env.example .env
```

Puis vérifie :
```env
VITE_API_URL=http://localhost:4000
```

## Lancer
```bash
npm install
npm run dev
```

## Pages
- `/login` : connexion (comptes seedés)
- `/menu` : CRUD catégories/produits (Manager)
- `/orders` : liste commandes + changement statut (Staff/Manager)

## Comptes (seed)
- Manager: `manager@demo.com` / `manager123`
- Staff: `staff@demo.com` / `staff123`
