import { DatePipe, NgClass, UpperCasePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Hive } from '../../../model/hive';
import { StatusBadge } from '../../shared/status-badge/status-badge';

/**
 * Child component displaying ONE hive.
 *  Parent -> child : @Input hive, selected, busy
 *  Child -> parent : @Output selectedChange (card clicked), deleteRequested (delete button)
 * The card never deletes anything itself: it only notifies the parent (HiveList),
 * which owns the data and calls the service.
 */
@Component({
  selector: 'app-hive-card',
  imports: [RouterLink, DatePipe, UpperCasePipe, NgClass, StatusBadge],
  templateUrl: './hive-card.html',
})
export class HiveCard {
  @Input({ required: true }) hive!: Hive;
  @Input() selected = false;
  @Input() busy = false;

  @Output() selectedChange = new EventEmitter<Hive>();
  @Output() deleteRequested = new EventEmitter<Hive>();

  select(): void {
    this.selectedChange.emit(this.hive);
  }

  requestDelete(event: Event): void {
    event.stopPropagation(); // don't also trigger the card's (click) selection
    this.deleteRequested.emit(this.hive);
  }
}
