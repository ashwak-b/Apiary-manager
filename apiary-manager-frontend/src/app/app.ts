import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Alert } from './components/shared/alert/alert';
import { NotificationService } from './service/notification.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Alert],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly notify = inject(NotificationService);
  protected readonly year = new Date().getFullYear();
  protected readonly links = [
    { path: '/beekeepers', label: 'Beekeepers' },
    { path: '/flora', label: 'Flora' },
    { path: '/apiaries', label: 'Apiaries' },
    { path: '/hives', label: 'Hives' },
    { path: '/inspections', label: 'Inspections' },
    { path: '/harvests', label: 'Harvests' },
  ];
}
