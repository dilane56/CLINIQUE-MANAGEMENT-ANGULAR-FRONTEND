import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from '@core/guards/auth.guard';
import { RoleGuard } from '@core/guards/role.guard';

const routes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN'] }
  },
  {
    path: 'medecin',
    loadChildren: () => import('./medecin/medecin.module').then(m => m.MedecinModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['MEDECIN'] }
  },
  {
    path: 'secretaire',
    loadChildren: () => import('./secretaire/secretaire.module').then(m => m.SecretaireModule),
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['SECRETAIRE'] }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DashboardRoutingModule { }
