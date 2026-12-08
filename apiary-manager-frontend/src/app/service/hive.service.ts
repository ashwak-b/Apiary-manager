import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Hive, HiveStatus } from '../model/hive';
import { handleHttpError } from './api-error';

/** CRUD access to the Spring Boot endpoints under /api/hives */
@Injectable({ providedIn: 'root' })
export class HiveService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/hives`;

  /** GET /api/hives */
  getAll(): Observable<Hive[]> {
    return this.http.get<Hive[]>(this.url).pipe(catchError(handleHttpError));
  }

  /** GET /api/hives/{id} */
  getById(id: number): Observable<Hive> {
    return this.http.get<Hive>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** POST /api/hives */
  create(entity: Hive): Observable<Hive> {
    return this.http.post<Hive>(this.url, entity).pipe(catchError(handleHttpError));
  }

  /** PUT /api/hives/{id} */
  update(id: number, entity: Hive): Observable<Hive> {
    return this.http.put<Hive>(`${this.url}/${id}`, entity).pipe(catchError(handleHttpError));
  }

  /** DELETE /api/hives/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** GET /api/hives/status/{status} – custom query 2 */
  getByStatus(status: HiveStatus): Observable<Hive[]> {
    return this.http.get<Hive[]>(`${this.url}/status/${status}`).pipe(catchError(handleHttpError));
  }

  /** GET /api/hives/not-inspected?since=yyyy-MM-dd – custom query 3 */
  getNotInspectedSince(since: string): Observable<Hive[]> {
    const params = new HttpParams().set('since', since);
    return this.http
      .get<Hive[]>(`${this.url}/not-inspected`, { params })
      .pipe(catchError(handleHttpError));
  }
}
