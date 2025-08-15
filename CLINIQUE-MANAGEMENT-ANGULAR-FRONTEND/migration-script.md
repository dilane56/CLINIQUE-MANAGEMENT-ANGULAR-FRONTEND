# Guide de Migration - Restructuration du Projet

## Étape 1: Sauvegarde
```bash
# Créer une sauvegarde de votre projet actuel
cp -r src/app src/app-backup
```

## Étape 2: Création de la nouvelle structure
```bash
# Créer les nouveaux dossiers
mkdir -p src/app/core/guards
mkdir -p src/app/core/services
mkdir -p src/app/shared/components
mkdir -p src/app/shared/directives
mkdir -p src/app/features/auth/pages/login
mkdir -p src/app/features/dashboard/admin/pages/admin-dashboard
mkdir -p src/app/features/dashboard/medecin/pages/medecin-dashboard
mkdir -p src/app/features/dashboard/secretaire/pages/secretaire-dashboard
```

## Étape 3: Déplacement des fichiers

### Services
```bash
# Déplacer les services vers core/services
mv src/app/services/auth.service.ts src/app/core/services/
mv src/app/services/admin-dashboard.service.ts src/app/core/services/
mv src/app/services/secretaire-dashboard.service.ts src/app/core/services/
```

### Composants
```bash
# Déplacer le composant login
mv src/app/components/login/* src/app/features/auth/pages/login/

# Déplacer les dashboards
mv src/app/dashboard/admin/admin-dashboard/* src/app/features/dashboard/admin/pages/admin-dashboard/
mv src/app/dashboard/medecin/medecin-dashboard/* src/app/features/dashboard/medecin/pages/medecin-dashboard/
mv src/app/dashboard/secretaire/secretaire-dashboard/* src/app/features/dashboard/secretaire/pages/secretaire-dashboard/
```

## Étape 4: Mise à jour des imports

### Dans les composants
Remplacer les imports relatifs par les alias :

```typescript
// Avant
import { AuthService } from '../../../services/auth.service';

// Après
import { AuthService } from '@core/services/auth.service';
```

### Dans les services
```typescript
// Avant
import { AuthService } from './auth.service';

// Après
import { AuthService } from '@core/services/auth.service';
```

## Étape 5: Mise à jour des modules

### App Module
```typescript
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';

import { AppComponent } from './app.component';
import { routes } from './app.routes';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    RouterModule.forRoot(routes)
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
```

## Étape 6: Configuration des guards

### AuthGuard
```typescript
// src/app/core/guards/auth.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(): boolean {
    if (this.authService.isAuthenticated()) {
      return true;
    }
    
    this.router.navigate(['/auth/login']);
    return false;
  }
}
```

### RoleGuard
```typescript
// src/app/core/guards/role.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    const user = this.authService.getCurrentUser();
    const requiredRoles = route.data['roles'] as string[];

    if (!user || !requiredRoles.includes(user.role)) {
      this.router.navigate(['/auth/login']);
      return false;
    }

    return true;
  }
}
```

## Étape 7: Nettoyage

### Supprimer les anciens dossiers
```bash
# Supprimer les anciens dossiers après vérification
rm -rf src/app/components
rm -rf src/app/dashboard
rm -rf src/app/services
```

## Étape 8: Test

### Vérifier les imports
```bash
# Compiler le projet pour vérifier les erreurs
ng build --configuration development
```

### Tester les routes
```bash
# Démarrer le serveur de développement
ng serve
```

## Étape 9: Validation

### Checklist de validation
- [ ] Toutes les routes fonctionnent
- [ ] L'authentification fonctionne
- [ ] Les guards protègent les routes
- [ ] Les dashboards se chargent correctement
- [ ] Aucune erreur de compilation
- [ ] Les alias de chemins fonctionnent

## Étape 10: Documentation

### Mettre à jour la documentation
- [ ] README.md
- [ ] STRUCTURE.md
- [ ] Commentaires dans le code

## Commandes utiles pour la migration

```bash
# Vérifier les erreurs TypeScript
npx tsc --noEmit

# Linter le code
ng lint

# Tester les unités
ng test

# Construire pour la production
ng build --configuration production
```

## Résolution des problèmes courants

### Erreur d'import
Si vous avez des erreurs d'import, vérifiez que :
1. Les alias sont correctement configurés dans `tsconfig.json`
2. Les chemins relatifs sont corrects
3. Les modules sont correctement exportés

### Erreur de module
Si vous avez des erreurs de module, vérifiez que :
1. Les modules sont correctement déclarés
2. Les imports/exports sont corrects
3. Les dépendances sont installées

### Erreur de route
Si vous avez des erreurs de route, vérifiez que :
1. Les routes sont correctement configurées
2. Les guards sont correctement implémentés
3. Les modules sont lazy-loaded correctement
