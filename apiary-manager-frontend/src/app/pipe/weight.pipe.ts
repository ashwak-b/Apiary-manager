import { Pipe, PipeTransform } from '@angular/core';

/**
 * Custom pipe #2 – formats a honey quantity expressed in kilograms.
 *   12.5 -> '12.50 kg'     1530 -> '1.53 t'     null -> '—'
 * Usage: {{ harvest.quantityKg | weight }}  or  {{ total | weight: 1 }}
 */
@Pipe({ name: 'weight' })
export class WeightPipe implements PipeTransform {
  transform(kg: number | null | undefined, decimals = 2): string {
    if (kg === null || kg === undefined || isNaN(kg)) {
      return '—';
    }
    if (kg >= 1000) {
      return `${(kg / 1000).toFixed(decimals)} t`;
    }
    return `${kg.toFixed(decimals)} kg`;
  }
}
