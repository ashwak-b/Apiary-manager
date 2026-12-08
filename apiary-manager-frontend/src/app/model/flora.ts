/** Mirrors the Java enum com.esb.apiary.model.Season */
export type Season = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
export const SEASONS: Season[] = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];

/** Mirrors com.esb.apiary.model.Flora */
export interface Flora {
  id?: number;
  name: string;
  bloomingSeason?: Season | null;
}
