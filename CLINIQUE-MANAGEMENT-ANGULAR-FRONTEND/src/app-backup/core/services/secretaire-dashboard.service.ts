import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { AuthService } from './auth.service';

export interface RendezVous {
  id: string;
  dateRendezVous: string;
  statutRendezVous: 'EN_ATTENTE' | 'CONFIRME' | 'ANNULE';
  patient: any;
  medecin: any;
}

export interface Patient {
  id: string;
  nom: string;
  prenom: string;
  dateCreation: string;
}

export interface SecretaireStats {
  rdvAujourdhui: number;
  rdvEnAttente: number;
  patientsTotal: number;
  nouveauxPatients: number;
  facturesImpayees: number;
}

@Injectable({
  providedIn: 'root'
})
export class SecretaireDashboardService {
  private apiUrl = 'http://localhost:9001/api';

  constructor(private http: HttpClient, private authService: AuthService) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    if (!token) {
      throw new Error('No authentication token found.');
    }
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getRendezVous(): Observable<RendezVous[]> {
    try {
      const headers = this.getAuthHeaders();
      return this.http.get<any>(`${this.apiUrl}/rendezvous`, { headers }).pipe(
        map(data => Array.isArray(data) ? data : data.content || []),
        catchError(error => {
          console.error('Erreur lors de la récupération des rendez-vous', error);
          return of([]);
        })
      );
    } catch (error) {
      console.error(error);
      return of([]);
    }
  }

  getPatients(): Observable<Patient[]> {
    try {
      const headers = this.getAuthHeaders();
      return this.http.get<any>(`${this.apiUrl}/patients`, { headers }).pipe(
        map(data => Array.isArray(data) ? data : data.content || []),
        catchError(error => {
          console.error('Erreur lors de la récupération des patients', error);
          return of([]);
        })
      );
    } catch (error) {
      console.error(error);
      return of([]);
    }
  }

  getStats(): Observable<SecretaireStats> {
    return this.getRendezVous().pipe(
      switchMap(rendezvous => 
        this.getPatients().pipe(
          map(patients => this.calculateStats(rendezvous, patients))
        )
      ),
      catchError(error => {
        console.error('Erreur lors du calcul des statistiques', error);
        return of({
          rdvAujourdhui: 0,
          rdvEnAttente: 0,
          patientsTotal: 0,
          nouveauxPatients: 0,
          facturesImpayees: 0
        });
      })
    );
  }

  private calculateStats(rendezvous: RendezVous[], patients: Patient[]): SecretaireStats {
    const aujourdhui = new Date().toISOString().split('T')[0];
    
    const rdvAujourdhui = rendezvous.filter(rdv => 
      rdv.dateRendezVous && rdv.dateRendezVous.startsWith(aujourdhui)
    );
    
    const rdvEnAttente = rendezvous.filter(rdv => 
      rdv.statutRendezVous === 'EN_ATTENTE'
    );
    
    // Calculer les nouveaux patients (créés cette semaine)
    const debutSemaine = new Date();
    debutSemaine.setDate(debutSemaine.getDate() - 7);
    const nouveauxPatients = patients.filter(patient => 
      patient.dateCreation && new Date(patient.dateCreation) >= debutSemaine
    );
    
    return {
      rdvAujourdhui: rdvAujourdhui.length,
      rdvEnAttente: rdvEnAttente.length,
      patientsTotal: patients.length,
      nouveauxPatients: nouveauxPatients.length,
      facturesImpayees: 0 // À implémenter quand l'API sera disponible
    };
  }
}
