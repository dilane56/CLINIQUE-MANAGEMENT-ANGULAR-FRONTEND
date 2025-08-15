# Structure du Projet Angular - Clinique Management

## Vue d'ensemble

Ce projet suit une architecture Angular modulaire basée sur les bonnes pratiques et le pattern Feature-based Architecture.

## Structure des dossiers

```
src/
├── app/
│   ├── core/                    # Services et fonctionnalités core
│   │   ├── guards/             # Guards d'authentification et de rôle
│   │   │   ├── auth.guard.ts
│   │   │   └── role.guard.ts
│   │   └── services/           # Services partagés
│   │       ├── auth.service.ts
│   │       ├── admin-dashboard.service.ts
│   │       └── secretaire-dashboard.service.ts
│   │
│   ├── shared/                 # Composants et directives partagés
│   │   ├── components/         # Composants réutilisables
│   │   │   ├── dashboard-layout/
│   │   │   └── loading-spinner/
│   │   ├── directives/         # Directives personnalisées
│   │   │   └── highlight.directive.ts
│   │   └── shared.module.ts
│   │
│   ├── features/               # Modules fonctionnels
│   │   ├── auth/               # Module d'authentification
│   │   │   ├── pages/
│   │   │   │   └── login/
│   │   │   ├── auth.module.ts
│   │   │   └── auth-routing.module.ts
│   │   │
│   │   └── dashboard/          # Module des dashboards
│   │       ├── admin/          # Dashboard administrateur
│   │       │   ├── pages/
│   │       │   │   └── admin-dashboard/
│   │       │   ├── admin.module.ts
│   │       │   └── admin-routing.module.ts
│   │       ├── medecin/        # Dashboard médecin
│   │       ├── secretaire/     # Dashboard secrétaire
│   │       ├── dashboard.module.ts
│   │       └── dashboard-routing.module.ts
│   │
│   ├── app.component.ts
│   ├── app.module.ts
│   └── app-routing.module.ts
│
├── environments/               # Configuration par environnement
├── assets/                    # Ressources statiques
└── styles/                    # Styles globaux
```

## Principes d'organisation

### 1. Core Module
- **Services essentiels** : Services d'authentification, API, etc.
- **Guards** : Protection des routes
- **Intercepteurs** : Gestion des requêtes HTTP
- **Modèles de données** : Interfaces et types partagés

### 2. Shared Module
- **Composants réutilisables** : Boutons, formulaires, layouts
- **Directives** : Directives personnalisées
- **Pipes** : Transformations de données
- **Modules tiers** : Angular Material, etc.

### 3. Feature Modules
- **Auth** : Authentification et gestion des utilisateurs
- **Dashboard** : Dashboards spécifiques par rôle
- **Patients** : Gestion des patients
- **Rendez-vous** : Gestion des rendez-vous
- **Facturation** : Gestion de la facturation

## Alias de chemins

```typescript
// Configuration dans tsconfig.json
{
  "paths": {
    "@core/*": ["src/app/core/*"],
    "@shared/*": ["src/app/shared/*"],
    "@features/*": ["src/app/features/*"],
    "@environments/*": ["src/environments/*"]
  }
}
```

## Utilisation des alias

```typescript
// Au lieu de
import { AuthService } from '../../../core/services/auth.service';

// Utilisez
import { AuthService } from '@core/services/auth.service';
```

## Lazy Loading

Chaque module fonctionnel utilise le lazy loading pour optimiser les performances :

```typescript
{
  path: 'admin',
  loadChildren: () => import('./features/dashboard/admin/admin.module').then(m => m.AdminModule),
  canActivate: [AuthGuard, RoleGuard],
  data: { roles: ['ADMIN'] }
}
```

## Guards de sécurité

- **AuthGuard** : Vérifie si l'utilisateur est authentifié
- **RoleGuard** : Vérifie si l'utilisateur a les permissions nécessaires

## Services

### AuthService
- Gestion de l'authentification
- Stockage du token
- Gestion de l'état utilisateur

### Dashboard Services
- **AdminDashboardService** : Statistiques pour l'admin
- **SecretaireDashboardService** : Données pour la secrétaire
- **MedecinDashboardService** : Données pour le médecin

## Bonnes pratiques

1. **Séparation des responsabilités** : Chaque module a une responsabilité claire
2. **Réutilisabilité** : Composants partagés dans le SharedModule
3. **Sécurité** : Guards pour protéger les routes
4. **Performance** : Lazy loading des modules
5. **Maintenabilité** : Structure claire et documentation
6. **Typage** : Interfaces TypeScript pour tous les modèles
7. **Gestion d'erreurs** : Intercepteurs et services avec gestion d'erreurs

## Migration depuis l'ancienne structure

1. Déplacer les composants vers les modules appropriés
2. Mettre à jour les imports avec les nouveaux alias
3. Configurer les guards de sécurité
4. Tester chaque module individuellement
5. Mettre à jour la documentation

## Commandes utiles

```bash
# Générer un nouveau module
ng generate module features/nom-du-module --routing

# Générer un nouveau composant
ng generate component features/nom-du-module/pages/nom-composant

# Générer un nouveau service
ng generate service core/services/nom-service
```
