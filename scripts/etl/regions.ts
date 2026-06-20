/**
 * Tables de correspondance codes INSEE -> libelles
 * Source : INSEE - France metropolitaine uniquement (codes region <= 99)
 */

export const REGIONS: Record<string, string> = {
  '01': 'Guadeloupe',
  '02': 'Martinique',
  '03': 'Guyane',
  '04': 'La Reunion',
  '06': 'Mayotte',
  '11': 'Ile-de-France',
  '24': 'Centre-Val de Loire',
  '27': 'Bourgogne-Franche-Comte',
  '28': 'Normandie',
  '32': 'Hauts-de-France',
  '44': 'Grand Est',
  '52': 'Pays de la Loire',
  '53': 'Bretagne',
  '75': 'Nouvelle-Aquitaine',
  '76': 'Occitanie',
  '84': 'Auvergne-Rhone-Alpes',
  '93': 'Provence-Alpes-Cote d Azur',
  '94': 'Corse',
}

/** Codes region de France metropolitaine (exclut DOM-TOM) */
export const REGIONS_METROPOLITAINES = new Set([
  '11', '24', '27', '28', '32', '44', '52', '53', '75', '76', '84', '93', '94',
])

/** Verifie si un code region est metropolitain */
export function isRegionMetropolitaine(codeRegion: string): boolean {
  return REGIONS_METROPOLITAINES.has(codeRegion)
}

/** Retourne le libelle d une region ou le code si inconnu */
export function getLibelleRegion(codeRegion: string): string {
  return REGIONS[codeRegion] ?? `Region ${codeRegion}`
}
