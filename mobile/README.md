# Mobile – SmartCafé (Expo)

Application mobile **Expo / React Native** pour :
- Sélectionner une table
- Consulter le menu
- Ajouter au panier et passer commande
- Suivre le statut de la commande (NEW → PREPARING → READY → SERVED)

## Prérequis
- Node.js 18+
- Expo Go (téléphone) ou émulateur Android/iOS
- API démarrée (par défaut : `http://localhost:4000`)

## Configuration
Copie l'exemple :

```bash
cp .env.example .env
```

Renseigne l'URL de l'API :

- **Téléphone (Expo Go)** : `http://<IP_DE_TON_PC>:4000`
- **Émulateur Android** : `http://10.0.2.2:4000`
- **Simulateur iOS** : `http://localhost:4000`

Exemple :

```env
EXPO_PUBLIC_API_URL=http://192.168.1.23:4000
```

## Installer
```bash
npm install
```

## Lancer
```bash
npm start
```

Si tu as des soucis de cache :
```bash
npx expo start -c
```

## Notes
- Le mobile ne dépend pas du CORS (c'est une app native), donc l'accès API fonctionne même si `CORS_ORIGINS` est restrictif.
- Si le téléphone ne peut pas joindre l'API, vérifie le pare-feu Windows (autoriser Node.js sur réseau privé).
