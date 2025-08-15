import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { 
  Calendar, 
  Clock, 
  DollarSign, 
  UserPlus, 
  FileText, 
  AlertTriangle, 
  Phone 
} from 'lucide-angular';

import { AuthService, User } from '../../../services/auth.service';
import { SecretaireDashboardService, SecretaireStats } from '../../../services/secretaire-dashboard.service';

@Component({
  selector: 'app-secretaire-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    Calendar, 
    Clock, 
    DollarSign, 
    UserPlus, 
    FileText, 
    AlertTriangle, 
    Phone
  ],
  templateUrl: './secretaire-dashboard.html',
  styleUrls: ['./secretaire-dashboard.scss']
})
export class SecretaireDashboardComponent implements OnInit, OnDestroy {
  user: User | null = null;
  isLoading = true;
  stats: SecretaireStats = {
    rdvAujourdhui: 0,
    rdvEnAttente: 0,
    patientsTotal: 0,
    nouveauxPatients: 0,
    facturesImpayees: 0
  };

  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private secretaireDashboardService: SecretaireDashboardService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // S'abonner aux changements d'état d'authentification
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.user = user;
        this.isLoading = false;

        // Redirection si l'utilisateur n'est pas authentifié ou n'est pas SECRETAIRE
        if (!this.isLoading && (!this.user || this.user.role !== 'SECRETAIRE')) {
          this.router.navigate(['/login']);
        } else if (this.user && this.user.role === 'SECRETAIRE') {
          this.loadDashboardData();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDashboardData(): void {
    this.secretaireDashboardService.getStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (stats) => this.stats = stats,
        error: (error) => {
          console.error('Erreur lors du chargement des données:', error);
          this.stats = {
            rdvAujourdhui: 0,
            rdvEnAttente: 0,
            patientsTotal: 0,
            nouveauxPatients: 0,
            facturesImpayees: 0
          };
        }
      });
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  // Méthodes pour les actions rapides
  onNouveauRDV(): void {
    this.router.navigate(['/secretaire/appointments']);
  }

  onGestionPatients(): void {
    this.router.navigate(['/secretaire/patients']);
  }

  onFacturation(): void {
    this.router.navigate(['/secretaire/billing']);
  }

  onTraiterRDV(): void {
    this.router.navigate(['/secretaire/appointments']);
  }

  onGererFactures(): void {
    this.router.navigate(['/secretaire/billing']);
  }
}
