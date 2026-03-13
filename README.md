# ♟ ChessNative

Application d'échecs multijoueur en temps réel développée avec **React Native (Expo)** et **Node.js**.

## Fonctionnalités

- 🎮 Créer une partie et partager un code à 6 chiffres
- 🔗 Rejoindre une partie via le code
- ♟ Moteur d'échecs complet codé manuellement
  - Mouvements valides pour toutes les pièces
  - Détection de l'échec et obligation de le défendre
  - Échec et mat / Pat
  - En passant
  - Promotion du pion
- ⏱ Minuterie 10 minutes par joueur
- 📜 Historique des coups en notation échiquéenne
- 🏳 Proposer / accepter la nulle
- ⚑ Abandonner la partie
- 🟨 Highlight du dernier coup joué
- 🪙 Pièces capturées affichées sur le bord
- 🔴 Animation du fond en cas d'échec
- 📱 Plateau orienté selon la couleur du joueur

## Stack technique

- **Client** : React Native, Expo SDK 54, React Navigation v6
- **Serveur** : Node.js, Express, Socket.io
- **Temps réel** : WebSocket via Socket.io

## Prérequis

- Node.js 18+
- Expo Go installé sur le téléphone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))
- Le téléphone et le PC doivent être sur le **même réseau Wi-Fi**

## Installation

### 1. Installer les dépendances du serveur
```bash
cd server
npm install
```

### 2. Installer les dépendances du client
```bash
cd client
npm install --legacy-peer-deps
```

## Lancement

### 1. Trouver son IP locale

**Windows**
```powershell
ipconfig
# Cherche "Adresse IPv4" ex: 192.168.1.42
```

**Mac / Linux**
```bash
ifconfig
# Cherche "inet" ex: 192.168.1.42
```

### 2. Configurer l'IP dans le client

Dans `client/src/screens/HomeScreen.js`, remplace :
```js
const SERVER_URL = 'http://TON_IP:3000';
```
par ton IP locale :
```js
const SERVER_URL = 'http://192.168.1.42:3000';
```

### 3. Lancer le serveur
```bash
cd server
node server.js
```

### 4. Lancer le client
```bash
cd client
npx expo start --clear
```

Scanne le QR code avec **Expo Go** sur ton téléphone.

## Comment jouer

1. **Joueur 1** appuie sur **"Créer une partie"** → reçoit un code à 6 chiffres
2. **Joueur 2** entre le code et appuie sur **"Rejoindre"**
3. La partie démarre automatiquement dès que les deux joueurs sont connectés
4. Le plateau s'oriente automatiquement selon ta couleur

## Structure du projet
```
ChessNative/
├── server/
│   ├── server.js          # Serveur Express + Socket.io
│   └── gameManager.js     # Gestion des rooms et des parties
└── client/
    ├── App.js
    ├── index.js
    └── src/
        ├── screens/
        │   ├── HomeScreen.js     # Accueil, créer/rejoindre
        │   ├── LobbyScreen.js    # Attente du 2e joueur
        │   └── GameScreen.js     # Écran de jeu principal
        ├── components/
        │   ├── ChessBoard.js     # Rendu du plateau
        │   ├── ChessPiece.js     # Rendu des pièces (images PNG)
        │   ├── Timer.js          # Minuterie par joueur
        │   ├── MoveHistory.js    # Historique des coups
        │   ├── CapturedPieces.js # Pièces capturées
        │   └── GameControls.js   # Abandon / nulle
        ├── engine/
        │   └── chessEngine.js    # Logique complète des échecs
        ├── hooks/
        │   └── useSocket.js      # Gestion de la connexion Socket.io
        └── store/
            └── gameStore.js      # État global de la partie
```

## Dépannage

**"Impossible de se connecter au serveur"**
- Vérifie que le serveur est bien lancé (`node server.js`)
- Vérifie que le téléphone et le PC sont sur le même Wi-Fi
- Vérifie que l'IP dans `HomeScreen.js` est correcte (`ipconfig`)
- Vérifie que ton pare-feu ne bloque pas le port 3000

**L'app crash au démarrage**
```bash
cd client
npx expo start --clear
```

**"Unable to resolve module"**
```bash
cd client
# Windows
Remove-Item -Recurse -Force node_modules
npm install --legacy-peer-deps
```