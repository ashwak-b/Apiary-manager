/**
 * Backend connection configuration.
 *
 * `apiUrl` is relative ("/api"): during `ng serve`, the Angular dev server forwards every
 * request starting with /api to the Spring Boot backend (http://localhost:8082),
 * as configured in proxy.conf.json. This avoids CORS errors without changing the backend.
 */
export const environment = {
  apiUrl: '/api',
};
