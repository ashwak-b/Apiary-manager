import { Hive } from './hive';

/** Mirrors com.esb.apiary.model.Harvest (Java field "HoneyType" is exposed as "honeyType" by its getter). */
export interface Harvest {
  id?: number;
  harvestDate: string; // LocalDate "yyyy-MM-dd"
  quantityKg: number; // Java double
  honeyType?: string | null;
  hive: Hive;
}
