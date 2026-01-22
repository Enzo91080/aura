# 🚀 Guide d'hébergement Vercel - SmartCafé

Guide complet pour héberger votre application SmartCafé sur Vercel (100% gratuit).

## 📋 Table des matières

1. [Prérequis](#prérequis)
2. [Hébergement de l'API](#hébergement-de-lapi)
3. [Hébergement du Web](#hébergement-du-web)
4. [Configuration MongoDB Atlas](#configuration-mongodb-atlas)
5. [Configuration finale](#configuration-finale)
6. [Dépannage](#dépannage)

---

## 🔧 Prérequis

### 1. Créer les comptes nécessaires (tous gratuits)

- **Vercel** : https://vercel.com/signup (gratuit, avec GitHub)
- **MongoDB Atlas** : https://www.mongodb.com/cloud/atlas/register (cluster M0 gratuit)
- **GitHub** : https://github.com (si vous n'avez pas de compte)

### 2. Préparer le code sur GitHub

Assurez-vous que votre code est sur GitHub :

```bash
# Si ce n'est pas déjà fait
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/votre-username/smartcafe.git
git push -u origin master
```

---

## 🗄️ Configuration MongoDB Atlas

### Étape 1 : Créer un cluster MongoDB

1. Allez sur https://www.mongodb.com/cloud/atlas/register
2. Créez un compte gratuit
3. Créez un cluster **M0 (Free)** dans la région la plus proche
4. Attendez que le cluster soit créé (2-3 minutes)

### Étape 2 : Configurer l'accès réseau

1. Cliquez sur **"Network Access"** dans le menu de gauche
2. Cliquez sur **"Add IP Address"**
3. Cliquez sur **"Allow Access from Anywhere"** (ou ajoutez `0.0.0.0/0`)
4. Cliquez sur **"Confirm"**

### Étape 3 : Créer un utilisateur de base de données

1. Cliquez sur **"Database Access"** dans le menu de gauche
2. Cliquez sur **"Add New Database User"**
3. Choisissez **"Password"** comme méthode d'authentification
4. Entrez un nom d'utilisateur (ex: `smartcafe`)
5. Générez un mot de passe fort (ou créez-en un) et **SAVEZ-LE**
6. Donnez le rôle **"Atlas admin"** ou **"Read and write to any database"**
7. Cliquez sur **"Add User"**

### Étape 4 : Récupérer l'URI de connexion

1. Cliquez sur **"Connect"** sur votre cluster
2. Choisissez **"Connect your application"**
3. Sélectionnez **"Node.js"** et la version **"5.5 or later"**
4. Copiez l'URI de connexion (format : `mongodb+srv://username:password@cluster.mongodb.net/`)
5. **Remplacez `<password>` par votre mot de passe** (sans les chevrons)
6. Ajoutez le nom de la base de données à la fin : `?retryWrites=true&w=majority` → `smartcafe?retryWrites=true&w=majority`

**Exemple d'URI final :**
```
mongodb+srv://smartcafe:MonMotDePasse123@cluster0.xxxxx.mongodb.net/smartcafe?retryWrites=true&w=majority
```

---

## 📡 Hébergement de l'API

### Étape 1 : Préparer l'API pour Vercel

L'API est déjà configurée avec le fichier `api/vercel.json` et `api/api/index.js`.

### Étape 2 : Déployer l'API sur Vercel

1. Allez sur https://vercel.com/
2. Créez un compte ou connectez-vous (avec GitHub)
3. Cliquez sur **"Add New Project"**
4. Importez votre repository GitHub
5. **Configuration du projet :**
   - **Framework Preset** : Other
   - **Root Directory** : `api` (important !)
   - **Build Command** : (laissez vide ou `npm install`)
   - **Output Directory** : (laissez vide)
   - **Install Command** : `npm install`
6. Cliquez sur **"Environment Variables"** et ajoutez :

   ```
   NODE_ENV=production
   PORT=3000
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/smartcafe?retryWrites=true&w=majority
   JWT_SECRET=votre_secret_jwt_tres_long_et_aleatoire_minimum_64_caracteres
   CORS_ORIGINS=https://votre-app-web.vercel.app
   RATE_LIMIT_WINDOW_MS=60000
   RATE_LIMIT_MAX=120
   LOG_LEVEL=info
   ```

   ⚠️ **Important** : 
   - Remplacez `MONGO_URI` par votre URI MongoDB Atlas
   - Générez un `JWT_SECRET` long et aléatoire (voir ci-dessous)
   - Pour `CORS_ORIGINS`, vous pourrez mettre à jour après avoir déployé le Web

7. Cliquez sur **"Deploy"**
8. Attendez le déploiement (2-3 minutes)
9. **Notez l'URL de votre API** (ex: `https://smartcafe-api.vercel.app`)

### Étape 3 : Générer un JWT_SECRET

Exécutez cette commande dans votre terminal :

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copiez le résultat et utilisez-le comme `JWT_SECRET`.

### Étape 4 : Exécuter le seed (optionnel)

Pour créer les comptes de démo, vous pouvez :

**Option A : Via Vercel CLI (recommandé)**

1. Installez Vercel CLI :
   ```bash
   npm install -g vercel
   ```

2. Connectez-vous :
   ```bash
   vercel login
   ```

3. Dans le dossier `api/` :
   ```bash
   cd api
   vercel env pull .env.local
   ```

4. Exécutez le seed :
   ```bash
   npm run seed
   ```

**Option B : Via MongoDB Atlas**

1. Connectez-vous à MongoDB Atlas
2. Utilisez MongoDB Compass ou l'interface web
3. Créez manuellement les utilisateurs (voir `api/scripts/seed.js`)

---

## 🌐 Hébergement du Web

### Étape 1 : Déployer le Web sur Vercel

1. Sur Vercel, cliquez sur **"Add New Project"** (nouveau projet)
2. Importez le même repository GitHub
3. **Configuration du projet :**
   - **Framework Preset** : Vite
   - **Root Directory** : `web` (important !)
   - **Build Command** : `npm run build` (détecté automatiquement)
   - **Output Directory** : `dist` (détecté automatiquement)
   - **Install Command** : `npm install` (détecté automatiquement)
4. Cliquez sur **"Environment Variables"** et ajoutez :

   ```
   VITE_API_URL=https://votre-api.vercel.app
   ```

   ⚠️ Remplacez `https://votre-api.vercel.app` par l'URL réelle de votre API déployée.

5. Cliquez sur **"Deploy"**
6. Attendez le déploiement (1-2 minutes)
7. **Notez l'URL de votre site web** (ex: `https://smartcafe-web.vercel.app`)

### Étape 2 : Mettre à jour les CORS de l'API

1. Retournez sur le projet API dans Vercel
2. Allez dans **"Settings"** → **"Environment Variables"**
3. Modifiez `CORS_ORIGINS` pour inclure l'URL de votre site web :

   ```
   CORS_ORIGINS=https://smartcafe-web.vercel.app
   ```

   Si vous avez plusieurs origines, séparez-les par des virgules :

   ```
   CORS_ORIGINS=https://smartcafe-web.vercel.app,https://smartcafe-web-git-main.vercel.app
   ```

4. Vercel redéploiera automatiquement avec les nouvelles variables

---

## 📱 Configuration du Mobile

Le mobile reste avec Expo. Mettez à jour le fichier `mobile/.env` :

```env
EXPO_PUBLIC_API_URL=https://votre-api.vercel.app
```

Remplacez par l'URL réelle de votre API Vercel.

---

## ✅ Vérification finale

### 1. Tester l'API

Visitez : `https://votre-api.vercel.app/health`

Vous devriez voir : `{"ok":true}`

### 2. Tester la documentation Swagger

Visitez : `https://votre-api.vercel.app/docs`

Vous devriez voir l'interface Swagger.

### 3. Tester le Web

Visitez : `https://votre-app-web.vercel.app`

Vous devriez voir votre application web.

### 4. Tester la connexion Web → API

1. Ouvrez votre site web
2. Essayez de vous connecter avec :
   - Manager : `manager@demo.com` / `manager123`
   - Staff : `staff@demo.com` / `staff123`

---

## 🔄 Mise à jour après déploiement

### Mettre à jour le code

1. Faites vos modifications localement
2. Committez et poussez sur GitHub :
   ```bash
   git add .
   git commit -m "Vos modifications"
   git push
   ```
3. Vercel redéploiera automatiquement

### Mettre à jour les variables d'environnement

1. Allez sur Vercel → Votre projet → **Settings** → **Environment Variables**
2. Modifiez les variables nécessaires
3. Vercel redéploiera automatiquement

---

## 🛠️ Dépannage

### L'API ne démarre pas

**Vérifiez :**
- ✅ Les variables d'environnement sont bien définies
- ✅ `MONGO_URI` est correct (avec le mot de passe remplacé)
- ✅ `JWT_SECRET` est défini
- ✅ Consultez les logs dans Vercel → **Deployments** → Cliquez sur le déploiement → **Logs**

### Le Web ne se connecte pas à l'API

**Vérifiez :**
- ✅ `VITE_API_URL` est défini dans les variables d'environnement du Web
- ✅ L'URL de l'API est correcte (sans slash à la fin)
- ✅ Les CORS autorisent l'origine de votre site web
- ✅ L'API est bien déployée et fonctionne (`/health`)

### Erreur CORS

**Solution :**
1. Vérifiez que `CORS_ORIGINS` dans l'API contient l'URL exacte de votre site web
2. Vérifiez qu'il n'y a pas de slash à la fin des URLs
3. Redéployez l'API après modification des CORS

### Les uploads ne fonctionnent pas

⚠️ **Note importante** : Vercel utilise des serverless functions qui sont stateless. Les fichiers uploadés ne persistent pas entre les invocations.

**Solutions :**
1. **Utiliser un service de stockage externe** (recommandé) :
   - Cloudinary (gratuit jusqu'à 25 GB)
   - AWS S3
   - Google Cloud Storage

2. **Utiliser Vercel Blob Storage** (payant)

Pour l'instant, les uploads fonctionneront mais les fichiers seront perdus lors du redéploiement.

### MongoDB Atlas - Erreur de connexion

**Vérifiez :**
- ✅ L'IP `0.0.0.0/0` est autorisée dans Network Access
- ✅ Le mot de passe dans `MONGO_URI` est correct (sans caractères spéciaux encodés)
- ✅ L'utilisateur de base de données existe et a les bonnes permissions

---

## 📊 Coûts

| Service | Plan | Coût |
|---------|------|------|
| **Vercel** | Hobby (gratuit) | **0€/mois** |
| **MongoDB Atlas** | M0 (gratuit) | **0€/mois** |
| **Expo** | Gratuit | **0€/mois** |

**Total : 0€/mois** ✅

### Limites du plan gratuit Vercel

- **Bandwidth** : 100 GB/mois
- **Function executions** : 100 GB-heures/mois
- **Build minutes** : 6000 minutes/mois

Ces limites sont largement suffisantes pour une application de taille moyenne.

---

## 📚 Ressources

- [Documentation Vercel](https://vercel.com/docs)
- [Vercel CLI](https://vercel.com/docs/cli)
- [MongoDB Atlas Documentation](https://www.mongodb.com/docs/atlas/)
- [Expo Documentation](https://docs.expo.dev/)

---

## 🎉 Félicitations !

Votre application SmartCafé est maintenant hébergée sur Vercel ! 🚀

**URLs de votre application :**
- API : `https://votre-api.vercel.app`
- Web : `https://votre-app-web.vercel.app`
- Swagger : `https://votre-api.vercel.app/docs`
