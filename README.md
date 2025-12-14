# Geok - Application de Gestion de Vente

Application frontend React + TypeScript pour gérer les ventes, produits, fournisseurs, commandes, approvisionnements et stock.

## 🚀 Fonctionnalités

### 📦 Gestion des Produits
- Liste complète des produits avec recherche et filtrage par catégorie
- Création, modification et suppression de produits
- Détails complets : SKU, nom, description, prix, catégorie, fournisseur

### 🏢 Gestion des Fournisseurs
- Liste des fournisseurs avec recherche
- Gestion des informations : nom, email, téléphone, adresse, pays, contact
- Statuts : ACTIVE, INACTIVE, SUSPENDED

### 🛒 Gestion des Commandes Client
- Liste des commandes avec filtrage par statut
- Création de commandes avec plusieurs articles
- Suivi du statut : PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED
- Calcul automatique des totaux et remises
- Annulation de commandes

### 📥 Gestion des Approvisionnements
- Commandes fournisseur avec gestion des articles
- Suivi des dates de commande et livraison prévue
- Statuts : PENDING, CONFIRMED, DELIVERED, CANCELLED
- Marquage des livraisons

### 📊 Gestion du Stock
- Vue d'ensemble de l'inventaire
- Alertes pour stock bas et ruptures
- Ajustements de stock : réapprovisionnement, vente, dommage, retour
- Gestion des emplacements et seuils (min, max, point de commande)

### 📈 Tableau de Bord
- Vue d'ensemble des statistiques clés
- Alertes pour actions requises
- Accès rapide à toutes les fonctionnalités

## 🛠️ Technologies

- **React 19** - Framework UI
- **TypeScript** - Typage statique
- **React Router** - Navigation
- **Axios** - Requêtes HTTP
- **Vite** - Build tool
- **CSS3** - Styling

## 📋 Prérequis

- Node.js 18+ 
- npm ou yarn
- API Backend sur http://localhost:8080

## 🔧 Installation

```bash
# Installer les dépendances
npm install

# Lancer en mode développement
npm run dev

# Build pour production
npm run build

# Preview du build
npm run preview
```

## 🌐 API Endpoints

L'application utilise les endpoints suivants (voir `postman.json` pour les détails) :

### Produits
- `GET /api/products` - Liste tous les produits
- `GET /api/products/{id}` - Détails d'un produit
- `POST /api/products` - Créer un produit
- `PUT /api/products/{id}` - Modifier un produit
- `DELETE /api/products/{id}` - Supprimer un produit

### Fournisseurs
- `GET /api/suppliers` - Liste tous les fournisseurs
- `GET /api/suppliers/{id}` - Détails d'un fournisseur
- `POST /api/suppliers` - Créer un fournisseur
- `PUT /api/suppliers/{id}` - Modifier un fournisseur
- `DELETE /api/suppliers/{id}` - Supprimer un fournisseur

### Commandes
- `GET /api/orders` - Liste toutes les commandes
- `GET /api/orders/{id}` - Détails d'une commande
- `POST /api/orders` - Créer une commande
- `PUT /api/orders/{id}` - Modifier une commande
- `PATCH /api/orders/{id}/status` - Changer le statut
- `POST /api/orders/{id}/cancel` - Annuler une commande

### Approvisionnements
- `GET /api/supply-orders` - Liste tous les approvisionnements
- `GET /api/supply-orders/{id}` - Détails d'un approvisionnement
- `POST /api/supply-orders` - Créer un approvisionnement
- `PUT /api/supply-orders/{id}` - Modifier un approvisionnement
- `POST /api/supply-orders/{id}/deliver` - Marquer comme livré

### Stock
- `GET /api/inventory` - Liste tout le stock
- `GET /api/inventory/low-stock` - Articles en stock bas
- `GET /api/inventory/out-of-stock` - Articles en rupture
- `POST /api/inventory` - Créer une entrée de stock
- `PUT /api/inventory/{id}` - Modifier une entrée
- `POST /api/inventory/adjust` - Ajuster le stock

## 📁 Structure du Projet

```
src/
├── components/
│   ├── Layout.tsx          # Layout principal avec navigation
│   └── Layout.css
├── pages/
│   ├── Dashboard/          # Tableau de bord
│   ├── Products/           # Gestion des produits
│   ├── Suppliers/          # Gestion des fournisseurs
│   ├── Orders/             # Gestion des commandes
│   ├── SupplyOrders/       # Gestion des approvisionnements
│   └── Inventory/          # Gestion du stock
├── services/
│   └── api.ts              # Configuration Axios et endpoints
├── types/
│   └── index.ts            # Types TypeScript
├── App.tsx                 # Routage principal
└── main.tsx                # Point d'entrée
```

## 🎨 Fonctionnalités UI

- Design moderne et responsive
- Navigation intuitive avec menu principal
- Formulaires avec validation
- Tableaux interactifs avec tri et filtres
- Alertes et notifications
- Indicateurs de statut colorés
- Actions rapides depuis le dashboard

## 🔐 Configuration

Pour changer l'URL de l'API, modifiez `src/services/api.ts` :

```typescript
const API_BASE_URL = 'http://localhost:8080';
```

## 📝 License

MIT
