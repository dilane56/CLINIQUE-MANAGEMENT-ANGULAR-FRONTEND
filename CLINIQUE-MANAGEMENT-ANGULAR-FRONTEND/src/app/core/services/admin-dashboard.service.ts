import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AdminDashboardService {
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

  getTotalPatients(): Observable<number> {
    try {
      const headers = this.getAuthHeaders();
      return this.http.get<any>(`${this.apiUrl}/patients`, { headers }).pipe(
        map(data => Array.isArray(data) ? data.length : 0),
        catchError(error => {
          console.error('Erreur lors de la récupération du total des patients', error);
          return of(0); // Retourne 0 en cas d'erreur
        })
      );
    } catch (error) {
      console.error(error);
      return of(0);
    }
  }

  getPersonnelStats(): Observable<{ total: number; medecins: number; secretaires: number; admins: number }> {
    try {
      const headers = this.getAuthHeaders();
      return this.http.get<any>(`${this.apiUrl}/utilisateurs`, { headers }).pipe(
        map(data => {
          if (!Array.isArray(data)) {
            return { total: 0, medecins: 0, secretaires: 0, admins: 0 };
          }
          const medecins = data.filter((u: any) => u.role === 'MEDECIN').length;
          const secretaires = data.filter((u: any) => u.role === 'SECRETAIRE').length;
          const admins = data.filter((u: any) => u.role === 'ADMIN').length;
          return {
            total: data.length,
            medecins,
            secretaires,
            admins
          };
        }),
        catchError(error => {
          console.error('Erreur lors de la récupération des statistiques du personnel', error);
          return of({ total: 0, medecins: 0, secretaires: 0, admins: 0 }); // Retourne des stats à 0 en cas d'erreur
        })
      );
    } catch (error) {
      console.error(error);
      return of({ total: 0, medecins: 0, secretaires: 0, admins: 0 });
    }
  }
}
