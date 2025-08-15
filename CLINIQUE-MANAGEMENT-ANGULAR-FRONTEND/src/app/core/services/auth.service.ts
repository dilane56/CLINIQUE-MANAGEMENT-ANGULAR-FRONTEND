import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

export interface User {
  id: string;
  email: string;
  nom?: string;
  prenom?: string;
  name?: string;
  role: 'ADMIN' | 'MEDECIN' | 'SECRETAIRE';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  public isLoading = false;

  constructor(private http: HttpClient) {
    // Vérifier si un utilisateur est déjà connecté (localStorage)
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      this.currentUserSubject.next(JSON.parse(savedUser));
    }
  }

  login(credentials: LoginCredentials): Observable<User> {
    this.isLoading = true;
    return this.http.post<User>('http://localhost:9001/api/auth/login', credentials).pipe(
      tap(user => {
        localStorage.setItem('currentUser', JSON.stringify(user));
        this.currentUserSubject.next(user);
        this.isLoading = false;
      }),
      catchError(error => {
        this.isLoading = false;
        console.error('Erreur de connexion:', error);
        return throwError(() => new Error('Email ou mot de passe incorrect'));
      })
    );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Méthode utilitaire pour obtenir le nom complet de l'utilisateur
  getUserDisplayName(user: User): string {
    if (user.nom && user.prenom) {
      return `${user.prenom} ${user.nom}`;
    }
    if (user.name) {
      return user.name;
    }
    return user.email;
  }
}
