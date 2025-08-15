import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

// Composants partagés
import { DashboardLayoutComponent } from './components/dashboard-layout/dashboard-layout.component';
import { LoadingSpinnerComponent } from './components/loading-spinner/loading-spinner.component';

// Directives partagées
import { HighlightDirective } from './directives/highlight.directive';

@NgModule({
  declarations: [
    DashboardLayoutComponent,
    LoadingSpinnerComponent,
    HighlightDirective
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  exports: [
    CommonModule,
    ReactiveFormsModule,
    DashboardLayoutComponent,
    LoadingSpinnerComponent,
    HighlightDirective
  ]
})
export class SharedModule { }
