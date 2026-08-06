/**
 * Contrat de donnees partage entre le script ETL et le front-end.
 * Ce fichier est la source de verite unique — ne pas dupliquer dans scripts/etl/.
 * Toute modification ici impacte simultanement l ETL et l interface.
 */

/** Portee geographique d un Loueur */
export type Portee = 'national' | 'regional' | 'local'

/** Niveau de chantier cible */
export type NiveauChantier = 'n1' | 'n2' | 'n3'

/** Source utilisee pour determiner le Niveau de chantier */
export type SourceQualification = 'enseigne' | 'ca'

/**
 * Un Etablissement au sens Sirene (SIRET).
 * Un Loueur (SIREN) peut avoir plusieurs Etablissements.
 */
export interface Etablissement {
  /** Identifiant unique etablissement (14 chiffres) */
  siret: string
  /** Identifiant unique entreprise (9 chiffres) */
  siren: string
  /** Denomination legale de l entreprise */
  denomination: string
  /** Enseigne commerciale (peut differer de la denomination) */
  enseigne?: string
  /** Adresse postale complete */
  adresse: string
  /** Ville */
  ville: string
  /** Nom du departement */
  departement: string
  /** Code departement (ex: "69", "75", "2A") */
  codeDepartement: string
  /** Nom de la region */
  region: string
  /** Code region INSEE (ex: "84", "11") */
  codeRegion: string
  /** Latitude WGS84 */
  lat: number
  /** Longitude WGS84 */
  lng: number
  /** Chiffre d affaires en euros (null si non renseigne) */
  ca: number | null
  /** Tranche d effectif Sirene (null si non renseignee) */
  effectif: string | null
  /** Code NAF de l etablissement (ex: "77.29Z") */
  naf: string  /** Code NAF du siege de l'entreprise (peut differer du NAF etablissement) */
  nafSiege?: string  /** Portee geographique du Loueur auquel appartient cet etablissement */
  portee: Portee
  /** Niveaux de chantier couverts par ce Loueur */
  niveaux: NiveauChantier[]
  /** Source utilisee pour determiner les niveaux (enseigne reconnue ou tranche CA) */
  sourceQualification: SourceQualification
}

/**
 * Structure du fichier public/data/loueurs.json
 * Produit par le script ETL, consomme par le front-end.
 */
export interface DataFile {
  /** Date de creation du snapshot au format ISO 8601 (ex: "2026-06-15T10:00:00.000Z") */
  snapshotDate: string
  /** Nombre total d etablissements dans le fichier */
  total: number
  /** Liste de tous les etablissements actifs */
  etablissements: Etablissement[]
}

/**
 * Etat des filtres actifs — synchronise avec l URL via nuqs.
 * Les valeurs par defaut correspondent a "tout selectionne".
 */
export interface FilterState {
  /** Codes region selectionnes (tableau vide = toutes les regions) */
  regions: string[]
  /** Portees selectionnees (defaut : toutes actives) */
  portees: Portee[]
  /** Niveaux de chantier selectionnes (defaut : tous actifs) */
  niveaux: NiveauChantier[]
}

/** Valeurs par defaut des filtres (tout selectionne) */
export const DEFAULT_FILTER_STATE: FilterState = {
  regions: [],
  portees: ['national', 'regional', 'local'],
  niveaux: ['n1', 'n2', 'n3'],
}
