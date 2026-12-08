import { HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';

/** Error thrown by every service: a readable message + the HTTP status. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Field errors sent by the backend on @Valid failures, e.g. { email: "Email format is invalid" } */
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }

  get notFound(): boolean {
    return this.status === 404;
  }
}

/**
 * Converts an HttpErrorResponse into an ApiError.
 * The Spring Boot GlobalExceptionHandler always answers with
 * { timestamp, status, error, message } where "message" is either a string
 * or a map of field -> message (validation errors).
 */
export function handleHttpError(err: HttpErrorResponse): Observable<never> {
  const body = err.error;
  let message = '';
  let fieldErrors: Record<string, string> = {};

  if (err.status === 0) {
    message = 'Cannot reach the server. Make sure the Spring Boot backend is running on port 8082.';
  } else if (body && typeof body === 'object' && 'message' in body) {
    const m = body['message'];
    if (typeof m === 'string') {
      message = m;
    } else if (m && typeof m === 'object') {
      fieldErrors = m as Record<string, string>;
      message =
        'Validation failed: ' +
        Object.entries(fieldErrors)
          .map(([field, msg]) => `${field} – ${msg}`)
          .join(', ');
    }
  }

  if (!message) {
    switch (err.status) {
      case 400: message = 'Invalid request.'; break;
      case 404: message = 'The requested resource does not exist.'; break;
      case 409: message = 'Operation refused: conflict with existing data.'; break;
      default: message = `Unexpected server error (HTTP ${err.status}).`;
    }
  }
  return throwError(() => new ApiError(message, err.status, fieldErrors));
}
