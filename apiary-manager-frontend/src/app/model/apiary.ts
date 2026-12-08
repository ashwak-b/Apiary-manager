import { Beekeeper } from './beekeeper';
import { Flora } from './flora';

/** Mirrors com.esb.apiary.model.Apiary (the "hives" list is @JsonIgnore'd by the backend). */
export interface Apiary {
  id?: number;
  name: string;
  location: string;
  beekeeper: Beekeeper; // @ManyToOne – the backend only needs beekeeper.id when saving
  flora: Flora[]; // @ManyToMany Set<Flora> – serialized as a JSON array
}
