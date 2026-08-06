/**
 * Types internes au script ETL — non partages avec le front-end.
 * Pour les types partages (Etablissement, DataFile, etc.), voir src/types/loueur.ts
 */

/** Reponse brute de l API recherche-entreprises.api.gouv.fr /search */
export interface ApiSearchResponse {
  results: ApiCompany[]
  total_results: number
  total_pages: number
  page: number
  per_page: number
}

/** Entreprise (unite legale) retournee par l API */
export interface ApiCompany {
  siren: string
  nom_complet: string
  nom_raison_sociale: string
  activite_principale: string
  tranche_effectif_salarie: string | null
  nombre_etablissements_ouverts: number
  siege: ApiEtablissement
  matching_etablissements: ApiEtablissement[]
  finances: Record<string, { ca?: number; resultat_net?: number }> | null
  etat_administratif: string
}

/** Etablissement (SIRET) retourne par l API */
export interface ApiEtablissement {
  siret: string
  adresse: string
  libelle_commune: string
  departement: string
  region: string
  latitude: string | null
  longitude: string | null
  etat_administratif: string
  activite_principale: string
  liste_enseignes: string[] | null
  nom_commercial: string | null
  tranche_effectif_salarie: string | null
  code_postal: string | null
}

/** Resultat intermediaire apres collecte, avant enrichissement */
export interface RawEtablissement {
  siret: string
  siren: string
  denomination: string
  enseigne: string | null
  adresse: string
  ville: string
  departement: string
  codeDepartement: string
  region: string
  codeRegion: string
  lat: number
  lng: number
  ca: number | null
  effectif: string | null
  naf: string
  nombreEtablissementsOuverts: number
  /** Code NAF du siège de l'entreprise (peut différer du NAF établissement) */
  nafSiege: string | null
}
