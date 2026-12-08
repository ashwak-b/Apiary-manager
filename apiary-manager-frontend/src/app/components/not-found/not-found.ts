import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Displayed for any unknown URL (wildcard route '**'). */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <section class="empty-state">
      <h1>404 – Page not found</h1>
      <p>The page you are looking for does not exist.</p>
      <a class="btn btn-primary" routerLink="/">Back to dashboard</a>
    </section>
  `,
})
export class NotFound {}
