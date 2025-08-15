import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = 'http://localhost:9001/api';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getStats(): Observable<any> {
    const token = this.authService.getToken();
    if (!token) {
      return throwError(() => new Error('No token found'));
    }

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });

    const rendezvous$ = this.http.get<any>(`${this.apiUrl}/rendezvous`, { headers }).pipe(
      catchError(error => {
        console.error('Erreur lors de la récupération des rendez-vous', error);
        return of([]);
      })
    );

    const patients$ = this.http.get<any>(`${this.apiUrl}/patients`, { headers }).pipe(
      catchError(error => {
        console.error('Erreur lors de la récupération des patients', error);
        return of([]);
      })
    );

    // Vous devez créer un endpoint pour les factures ou les intégrer ici si c'est possible
    const factures$ = of({ content: [] });

    return forkJoin([rendezvous$, patients$, factures$]).pipe(
      map(([rendezvousData, patientsData, facturesData]) => {
        const rdvArray = Array.isArray(rendezvousData) ? rendezvousData : rendezvousData.content || [];
        const patientsArray = Array.isArray(patientsData) ? patientsData : patientsData.content || [];

        const aujourdhui = new Date().toISOString().split('T')[0];
        const rdvAujourdhui = rdvArray.filter((rdv: any) =>
          rdv.dateRendezVous && rdv.dateRendezVous.startsWith(aujourdhui)
        ).length;

        const rdvEnAttente = rdvArray.filter((rdv: any) =>
          rdv.statutRendezVous === "EN_ATTENTE"
        ).length;

        const debutSemaine = new Date();
        debutSemaine.setDate(debutSemaine.getDate() - 7);
        const nouveauxPatients = patientsArray.filter((patient: any) =>
          patient.dateCreation && new Date(patient.dateCreation) >= debutSemaine
        ).length;

        // Factures impayées à implémenter
        const facturesImpayees = 0;

        return {
          rdvAujourdhui,
          rdvEnAttente,
          patientsTotal: patientsArray.length,
          nouveauxPatients,
          facturesImpayees
        };
      })
    );
  }
}
