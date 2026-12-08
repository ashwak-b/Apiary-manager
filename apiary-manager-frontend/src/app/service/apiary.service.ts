import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Apiary } from '../model/apiary';
import { handleHttpError } from './api-error';

/** CRUD access to the Spring Boot endpoints under /api/apiaries */
@Injectable({ providedIn: 'root' })
export class ApiaryService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/apiaries`;

  /** GET /api/apiaries */
  getAll(): Observable<Apiary[]> {
    return this.http.get<Apiary[]>(this.url).pipe(catchError(handleHttpError));
  }

  /** GET /api/apiaries/{id} */
  getById(id: number): Observable<Apiary> {
    return this.http.get<Apiary>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** POST /api/apiaries */
  create(entity: Apiary): Observable<Apiary> {
    return this.http.post<Apiary>(this.url, entity).pipe(catchError(handleHttpError));
  }

  /** PUT /api/apiaries/{id} */
  update(id: number, entity: Apiary): Observable<Apiary> {
    return this.http.put<Apiary>(`${this.url}/${id}`, entity).pipe(catchError(handleHttpError));
  }

  /** DELETE /api/apiaries/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** PUT /api/apiaries/{apiaryId}/flora/{floraId} – links one flora to an apiary */
  addFlora(apiaryId: number, floraId: number): Observable<Apiary> {
    return this.http
      .put<Apiary>(`${this.url}/${apiaryId}/flora/${floraId}`, null)
      .pipe(catchError(handleHttpError));
  }

  /** GET /api/apiaries/flora/{floraName} – custom query 1 */
  getByFloraName(floraName: string): Observable<Apiary[]> {
    return this.http
      .get<Apiary[]>(`${this.url}/flora/${encodeURIComponent(floraName)}`)
      .pipe(catchError(handleHttpError));
  }
}
