import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { 
  Users, 
  Calendar, 
  DollarSign, 
  Activity, 
  Settings, 
  UserCog, 
  BarChart3 
} from 'lucide-angular';

import { AuthService, User } from '../../../services/auth.service';
import { AdminDashboardService } from '../../../services/admin-dashboard.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    Users, 
    Calendar, 
    DollarSign, 
    Activity, 
    Settings, 
    UserCog, 
    BarChart3
  ],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.scss']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  user: User | null = null;
  isLoading = true;
  totalPatients: number | null = null;
  personnelStats: {
    total: number;
    medecins: number;
    secretaires: number;
    admins: number;
  } | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private adminDashboardService: AdminDashboardService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // S'abonner aux changements d'état d'authentification
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.user = user;
        this.isLoading = this.authService.isLoading;

        // Redirection si l'utilisateur n'est pas authentifié ou n'est pas ADMIN
        if (!this.isLoading && (!this.user || this.user.role !== 'ADMIN')) {
          this.router.navigate(['/login']);
        } else if (this.user && this.user.role === 'ADMIN') {
          this.loadDashboardData();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDashboardData(): void {
    // Charger les statistiques des patients
    this.adminDashboardService.getTotalPatients()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (count) => this.totalPatients = count,
        error: () => this.totalPatients = 0
      });

    // Charger les statistiques du personnel
    this.adminDashboardService.getPersonnelStats()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (stats) => this.personnelStats = stats,
        error: () => this.personnelStats = { total: 0, medecins: 0, secretaires: 0, admins: 0 }
      });
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }
}
