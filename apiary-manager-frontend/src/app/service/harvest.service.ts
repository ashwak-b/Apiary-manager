import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Harvest } from '../model/harvest';
import { handleHttpError } from './api-error';

/** CRUD access to the Spring Boot endpoints under /api/harvests */
@Injectable({ providedIn: 'root' })
export class HarvestService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/harvests`;

  /** GET /api/harvests */
  getAll(): Observable<Harvest[]> {
    return this.http.get<Harvest[]>(this.url).pipe(catchError(handleHttpError));
  }

  /** GET /api/harvests/{id} */
  getById(id: number): Observable<Harvest> {
    return this.http.get<Harvest>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** POST /api/harvests */
  create(entity: Harvest): Observable<Harvest> {
    return this.http.post<Harvest>(this.url, entity).pipe(catchError(handleHttpError));
  }

  /** PUT /api/harvests/{id} */
  update(id: number, entity: Harvest): Observable<Harvest> {
    return this.http.put<Harvest>(`${this.url}/${id}`, entity).pipe(catchError(handleHttpError));
  }

  /** DELETE /api/harvests/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** GET /api/harvests/between?start=..&end=.. – custom query 5 */
  getBetween(start: string, end: string): Observable<Harvest[]> {
    const params = new HttpParams().set('start', start).set('end', end);
    return this.http
      .get<Harvest[]>(`${this.url}/between`, { params })
      .pipe(catchError(handleHttpError));
  }

  /** GET /api/harvests/total/apiary/{apiaryId} – custom query 6 */
  getTotalByApiary(apiaryId: number): Observable<{ apiaryId: number; totalKg: number }> {
    return this.http
      .get<{ apiaryId: number; totalKg: number }>(`${this.url}/total/apiary/${apiaryId}`)
      .pipe(catchError(handleHttpError));
  }
}
