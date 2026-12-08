import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Flora } from '../model/flora';
import { handleHttpError } from './api-error';

/** CRUD access to the Spring Boot endpoints under /api/flora */
@Injectable({ providedIn: 'root' })
export class FloraService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/flora`;

  /** GET /api/flora */
  getAll(): Observable<Flora[]> {
    return this.http.get<Flora[]>(this.url).pipe(catchError(handleHttpError));
  }

  /** GET /api/flora/{id} */
  getById(id: number): Observable<Flora> {
    return this.http.get<Flora>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }

  /** POST /api/flora */
  create(entity: Flora): Observable<Flora> {
    return this.http.post<Flora>(this.url, entity).pipe(catchError(handleHttpError));
  }

  /** PUT /api/flora/{id} */
  update(id: number, entity: Flora): Observable<Flora> {
    return this.http.put<Flora>(`${this.url}/${id}`, entity).pipe(catchError(handleHttpError));
  }

  /** DELETE /api/flora/{id} */
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`).pipe(catchError(handleHttpError));
  }
}
