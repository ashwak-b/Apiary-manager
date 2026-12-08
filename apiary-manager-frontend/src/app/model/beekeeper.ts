/** Mirrors com.esb.apiary.model.Beekeeper (the "apiaries" list is @JsonIgnore'd by the backend). */
export interface Beekeeper {
  id?: number;
  fullName: string;
  email: string;
  phone?: number | null; // Java Integer
}
