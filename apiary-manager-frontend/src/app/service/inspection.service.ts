import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Inspection } from '../model/inspection';
import { handleHttpError } from './api-error';

/** CRUD access to the Spring Boot endpoints under /api/inspections */
@Injectable({ providedIn: 'root' })
export class InspectionService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/inspections`;

  /** GET /api/inspections */
  getAll(): Observable<Inspection[]> {
    return this.http.get<Inspection[]>(this.url).pipe(catchError(handleHttpError));
  }

  /** GET /api/inspections/{id} */
  getById(id: number): Observable<Inspection> {
    return this.http.get<Inspection>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** POST /api/inspections */
  create(entity: Inspection): Observable<Inspection> {
    return this.http.post<Inspection>(this.url, entity).pipe(catchError(handleHttpError));
  }

  /** PUT /api/inspections/{id} */
  update(id: number, entity: Inspection): Observable<Inspection> {
    return this.http.put<Inspection>(`${this.url}/${id}`, entity).pipe(catchError(handleHttpError));
  }

  /** DELETE /api/inspections/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** GET /api/inspections/hive/{hiveId} – custom query 4 (most recent first) */
  getByHive(hiveId: number): Observable<Inspection[]> {
    return this.http
      .get<Inspection[]>(`${this.url}/hive/${hiveId}`)
      .pipe(catchError(handleHttpError));
  }
}
