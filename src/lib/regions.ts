/**
 * src/lib/regions.ts
 *
 * Referentiel des 13 regions metropolitaines pour les filtres front-end.
 * Source : INSEE — France metropolitaine uniquement.
 */

export interface RegionInfo {
  code: string
  label: string
  /** Bounding box approximative [sud, ouest, nord, est] pour le zoom carte */
  bbox: [number, number, number, number]
}

export const REGIONS_METROPOLITAINES: RegionInfo[] = [
  { code: '11', label: 'Île-de-France',              bbox: [48.12, 1.45, 49.24, 3.56] },
  { code: '24', label: 'Centre-Val de Loire',         bbox: [46.35, 0.06, 48.94, 3.13] },
  { code: '27', label: 'Bourgogne-Franche-Comté',     bbox: [46.15, 2.84, 48.42, 7.07] },
  { code: '28', label: 'Normandie',                   bbox: [48.44, -1.94, 50.07, 2.19] },
  { code: '32', label: 'Hauts-de-France',             bbox: [49.41, 1.57, 51.09, 4.27] },
  { code: '44', label: 'Grand Est',                   bbox: [47.41, 3.39, 50.91, 8.23] },
  { code: '52', label: 'Pays de la Loire',            bbox: [46.27, -2.56, 48.55, 1.06] },
  { code: '53', label: 'Bretagne',                    bbox: [47.28, -5.14, 48.90, -1.03] },
  { code: '75', label: 'Nouvelle-Aquitaine',          bbox: [42.78, -1.81, 47.59, 2.18] },
  { code: '76', label: 'Occitanie',                   bbox: [42.33, -0.04, 45.05, 4.85] },
  { code: '84', label: 'Auvergne-Rhône-Alpes',        bbox: [44.12, 2.07, 46.82, 7.18] },
  { code: '93', label: 'Provence-Alpes-Côte d\'Azur', bbox: [43.00, 4.23, 45.13, 7.72] },
  { code: '94', label: 'Corse',                       bbox: [41.33, 8.53, 43.03, 9.57] },
]

export const REGIONS_MAP = new Map(
  REGIONS_METROPOLITAINES.map((r) => [r.code, r]),
)

export function getRegionByCode(code: string): RegionInfo | undefined {
  return REGIONS_MAP.get(code)
}
