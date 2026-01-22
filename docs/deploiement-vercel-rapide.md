# ⚡ Déploiement Vercel - Checklist rapide

Guide rapide pour déployer SmartCafé sur Vercel en 20 minutes.

## ✅ Checklist

### 1. MongoDB Atlas (5 min)
- [ ] Créer un compte sur https://www.mongodb.com/cloud/atlas/register
- [ ] Créer un cluster M0 (gratuit)
- [ ] Network Access : Autoriser `0.0.0.0/0`
- [ ] Database Access : Créer un utilisateur (username/password)
- [ ] Récupérer l'URI de connexion (remplacer `<password>`)

### 2. API sur Vercel (10 min)
- [ ] Aller sur https://vercel.com/ et se connecter avec GitHub
- [ ] "Add New Project" → Importer le repo GitHub
- [ ] **Root Directory** : `api` ⚠️
- [ ] Framework : Other
- [ ] Variables d'environnement :
  ```
  NODE_ENV=production
  MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/smartcafe?retryWrites=true&w=majority
  JWT_SECRET=(générer avec: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
  CORS_ORIGINS=https://votre-app-web.vercel.app
  ```
- [ ] Déployer
- [ ] Noter l'URL de l'API : `https://xxx.vercel.app`

### 3. Web sur Vercel (5 min)
- [ ] "Add New Project" → Même repo GitHub
- [ ] **Root Directory** : `web` ⚠️
- [ ] Framework : Vite (détecté automatiquement)
- [ ] Variable d'environnement :
  ```
  VITE_API_URL=https://votre-api.vercel.app
  ```
- [ ] Déployer
- [ ] Noter l'URL du Web : `https://xxx.vercel.app`

### 4. Mettre à jour CORS (2 min)
- [ ] Retourner sur le projet API dans Vercel
- [ ] Settings → Environment Variables
- [ ] Modifier `CORS_ORIGINS` avec l'URL du Web
- [ ] Vercel redéploie automatiquement

### 5. Mobile (optionnel)
- [ ] Mettre à jour `mobile/.env` :
  ```
  EXPO_PUBLIC_API_URL=https://votre-api.vercel.app
  ```

## 🧪 Tests

1. **API Health** : `https://votre-api.vercel.app/health` → `{"ok":true}`
2. **Swagger** : `https://votre-api.vercel.app/docs`
3. **Web** : `https://votre-app-web.vercel.app`
4. **Login** : `manager@demo.com` / `manager123`

## ⚠️ Points importants

- ✅ **Root Directory** : `api` pour l'API, `web` pour le Web
- ✅ MongoDB URI : Remplacer `<password>` par le vrai mot de passe
- ✅ JWT_SECRET : Minimum 64 caractères, générer aléatoirement
- ✅ CORS : Mettre à jour après avoir l'URL du Web

## 🐛 Problèmes courants

**API ne démarre pas** → Vérifier les variables d'environnement dans Vercel

**Web ne se connecte pas** → Vérifier `VITE_API_URL` et les CORS

**Erreur CORS** → Ajouter l'URL exacte du Web dans `CORS_ORIGINS`

## 📚 Documentation complète

Voir [hebergement-vercel.md](./hebergement-vercel.md) pour les détails.
