import { Apiary } from './apiary';

/** Mirrors the Java enum com.esb.apiary.model.HiveStatus */
export type HiveStatus = 'ACTIVE' | 'WEAK' | 'QUEENLESS' | 'DEAD';
export const HIVE_STATUSES: HiveStatus[] = ['ACTIVE', 'WEAK', 'QUEENLESS', 'DEAD'];

/** Mirrors com.esb.apiary.model.Hive */
export interface Hive {
  id?: number;
  code: string;
  status: HiveStatus;
  installDate?: string | null; // Java LocalDate <-> "yyyy-MM-dd"
  apiary: Apiary; // @ManyToOne – the backend only needs apiary.id when saving
}
