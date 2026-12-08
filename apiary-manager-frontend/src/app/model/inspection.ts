import { Hive } from './hive';

/** Mirrors the Java enum com.esb.apiary.model.HealthLevel */
export type HealthLevel = 'GOOD' | 'FAIR' | 'POOR';
export const HEALTH_LEVELS: HealthLevel[] = ['GOOD', 'FAIR', 'POOR'];

/** Mirrors com.esb.apiary.model.Inspection (Java field "Notes" is exposed as "notes" by its getter). */
export interface Inspection {
  id?: number;
  inspectionDate: string; // LocalDate "yyyy-MM-dd"
  healthLevel: HealthLevel;
  notes?: string | null;
  hive: Hive;
}
