import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import {DashboardLayoutComponent} from '../../layout/dashboard-layout/dashboard-layout';
import {AuthService, User} from '../../../services/auth.service';
interface Stats {
  rdvAujourdhui: number;
  rdvSemaine: number;
  patientsTotal: number;
  prescriptionsEnAttente: number;
}

interface RendezVous {
  id: string;
  heure: string;
  patient: string;
  type: string;
  statut: string;
}

interface Patient {
  id: string;
  nom: string;
  age: number | string;
  derniereVisite: string;
  statut: string;
}

@Component({
  selector: 'app-medecin-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardLayoutComponent],
  templateUrl: "medecin-dashboard.html"
})
export class MedecinDashboardComponent implements OnInit, OnDestroy {
  user: User | null = null;
  stats: Stats = {
    rdvAujourdhui: 0,
    rdvSemaine: 0,
    patientsTotal: 0,
    prescriptionsEnAttente: 0
  };
  rdvAujourdhui: RendezVous[] = [];
  patientsRecents: Patient[] = [];
  today = new Date();
  private token: string | null = null;

  constructor(
    private authService: AuthService,
    public router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      if (user && user.role !== 'MEDECIN') {
        this.router.navigate(['/login']);
      }
    });

    this.token = localStorage.getItem('token');
    if (this.token) {
      this.loadData();
    }
  }

  ngOnDestroy(): void {}

  loadData(): void {
    if (!this.user || !this.token) return;

    // Charger les rendez-vous du jour
    fetch(`http://localhost:9001/api/rendezvous/medecin/${this.user.id}`, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        const aujourdhui = new Date().toISOString().split('T')[0];
        const rdvAujourdhui = data.filter((rdv: any) =>
          rdv.dateRendezVous && rdv.dateRendezVous.startsWith(aujourdhui)
        );

        const rdvFormatted = rdvAujourdhui.map((rdv: any) => ({
          id: rdv.id,
          heure: new Date(rdv.dateRendezVous).toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit'
          }),
          patient: `${rdv.patient?.nom} ${rdv.patient?.prenom}`,
          type: rdv.typeRendezVous?.libelle || 'Consultation',
          statut: rdv.statutRendezVous?.toLowerCase() || 'en_attente'
        }));

        this.rdvAujourdhui = rdvFormatted;
      })
      .catch(error => {
        console.error('Erreur lors du chargement des rendez-vous:', error);
        this.rdvAujourdhui = [];
      });

    // Charger les statistiques
    Promise.all([
      fetch(`http://localhost:9001/api/patients/medecin/${this.user.id}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        }
      }),
      fetch(`http://localhost:9001/api/rendezvous/medecin/${this.user.id}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        }
      }),
      fetch(`http://localhost:9001/api/prescriptions/medecin/${this.user.id}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`
        }
      })
    ])
      .then(responses => Promise.all(responses.map(res => res.json())))
      .then(([patients, rendezvous, prescriptions]) => {
        const aujourdhui = new Date().toISOString().split('T')[0];
        const rdvAujourdhui = rendezvous.filter((rdv: any) =>
          rdv.dateRendezVous && rdv.dateRendezVous.startsWith(aujourdhui)
        );

        const debutSemaine = new Date();
        debutSemaine.setDate(debutSemaine.getDate() - 7);
        const rdvSemaine = rendezvous.filter((rdv: any) =>
          rdv.dateRendezVous && new Date(rdv.dateRendezVous) >= debutSemaine
        );

        this.stats = {
          rdvAujourdhui: rdvAujourdhui.length,
          rdvSemaine: rdvSemaine.length,
          patientsTotal: patients.length,
          prescriptionsEnAttente: Array.isArray(prescriptions) ? prescriptions.length : 0,
        };

        const patientsRecents = patients.slice(0, 5).map((patient: any) => ({
          id: patient.id,
          nom: `${patient.nom} ${patient.prenom}`,
          age: patient.dateNaissance ?
            new Date().getFullYear() - new Date(patient.dateNaissance).getFullYear() :
            'N/A',
          derniereVisite: 'Récent',
          statut: patient.allergies && patient.allergies.trim() !== '' ? 'Avec allergies' : 'Stable',
        }));

        this.patientsRecents = patientsRecents;
      })
      .catch(error => {
        console.error('Erreur lors du chargement des statistiques:', error);
        this.stats = {
          rdvAujourdhui: 0,
          rdvSemaine: 0,
          patientsTotal: 0,
          prescriptionsEnAttente: 0,
        };
        this.patientsRecents = [];
      });
  }

  getBadgeClass(statut: string): string {
    switch (statut) {
      case 'urgent':
        return 'bg-red-100 text-red-800 text-xs px-2 py-1 rounded';
      case 'confirme':
        return 'bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded';
      case 'en_cours':
        return 'bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded';
      default:
        return 'bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded';
    }
  }

  getStatusText(statut: string): string {
    switch (statut) {
      case 'urgent':
        return 'Urgent';
      case 'confirme':
        return 'Confirmé';
      case 'en_cours':
        return 'En cours';
      case 'termine':
        return 'Terminé';
      default:
        return 'En attente';
    }
  }
}
