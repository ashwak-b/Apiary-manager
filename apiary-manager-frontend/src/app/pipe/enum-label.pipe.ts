import { Pipe, PipeTransform } from '@angular/core';

/**
 * Custom pipe #1 – turns a backend enum constant into a readable label.
 *   'QUEENLESS' -> 'Queenless'     'SPRING' -> 'Spring'     null -> '—'
 * Usage: {{ hive.status | enumLabel }}
 */
@Pipe({ name: 'enumLabel' })
export class EnumLabelPipe implements PipeTransform {
  transform(value: string | null | undefined, fallback = '—'): string {
    if (!value) {
      return fallback;
    }
    return value
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
