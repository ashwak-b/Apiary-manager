import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Beekeeper } from '../model/beekeeper';
import { handleHttpError } from './api-error';

/** CRUD access to the Spring Boot endpoints under /api/beekeepers */
@Injectable({ providedIn: 'root' })
export class BeekeeperService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/beekeepers`;

  /** GET /api/beekeepers */
  getAll(): Observable<Beekeeper[]> {
    return this.http.get<Beekeeper[]>(this.url).pipe(catchError(handleHttpError));
  }

  /** GET /api/beekeepers/{id} */
  getById(id: number): Observable<Beekeeper> {
    return this.http.get<Beekeeper>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** POST /api/beekeepers */
  create(entity: Beekeeper): Observable<Beekeeper> {
    return this.http.post<Beekeeper>(this.url, entity).pipe(catchError(handleHttpError));
  }

  /** PUT /api/beekeepers/{id} */
  update(id: number, entity: Beekeeper): Observable<Beekeeper> {
    return this.http.put<Beekeeper>(`${this.url}/${id}`, entity).pipe(catchError(handleHttpError));
  }

  /** DELETE /api/beekeepers/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }
}
