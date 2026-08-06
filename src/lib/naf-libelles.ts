/** Mapping NAF 2008 rév.2 code → libellé officiel (sous-ensemble pertinent). */
export const NAF_LIBELLES: Record<string, string> = {
  // Section N — Location et services administratifs
  '77.11A': 'Location de courte durée de voitures et véhicules légers',
  '77.11B': 'Location de longue durée de voitures et véhicules légers',
  '77.12Z': 'Location et location-bail de camions',
  '77.21Z': 'Location et location-bail d\'articles de sport et de loisirs',
  '77.22Z': 'Location de vidéocassettes et disques vidéo',
  '77.25Z': 'Location et location-bail de biens personnels et domestiques nca',
  '77.29Z': 'Location et location-bail d\'autres biens personnels et domestiques',
  '77.31Z': 'Location et location-bail de machines et équipements agricoles',
  '77.32Z': 'Location et location-bail de matériels de construction',
  '77.33Z': 'Location et location-bail de machines de bureau et informatique',
  '77.34Z': 'Location et location-bail de matériels de transport par eau',
  '77.35Z': 'Location et location-bail de matériels de transport aérien',
  '77.39Z': 'Location et location-bail d\'autres machines, équipements et biens',
  '77.40Z': 'Location-bail de propriété intellectuelle et produits similaires',
  // Commerce de détail spécialisé
  '47.11A': 'Commerce de détail de produits surgelés',
  '47.74Z': 'Commerce de détail d\'articles médicaux et orthopédiques',
  '47.75Z': 'Commerce de détail de parfumerie et produits de beauté',
  '47.78A': 'Commerces de détail d\'optique',
  '47.91A': 'Vente à distance sur catalogue général',
  // Santé humaine
  '86.10Z': 'Activités hospitalières',
  '86.21Z': 'Activité des médecins généralistes',
  '86.22Z': 'Activité des médecins spécialistes',
  '86.90A': 'Ambulances',
  '86.90B': 'Laboratoires d\'analyses médicales',
  '86.90D': 'Activités des infirmiers et sages-femmes',
  '86.90F': 'Activités de santé humaine nca',
  // Action sociale / médico-social
  '87.10A': 'Hébergement médicalisé pour personnes âgées',
  '87.30A': 'Hébergement social pour personnes âgées',
  // Arts du spectacle / événementiel
  '90.01Z': 'Arts du spectacle vivant',
  '90.02Z': 'Activités de soutien au spectacle vivant',
  '90.04Z': 'Gestion de salles de spectacles',
  // Construction
  '41.20A': 'Construction de maisons individuelles',
  '41.20B': 'Construction d\'autres bâtiments résidentiels',
  '43.12A': 'Travaux de terrassement courants et préparatoires',
  '43.22A': 'Travaux d\'installation d\'eau et de gaz',
  '43.32A': 'Travaux de menuiserie bois et PVC',
  // Transport
  '49.41A': 'Transports routiers de fret interurbains',
  '45.11Z': 'Commerce de voitures et de véhicules légers',
  // Informatique / services
  '62.01Z': 'Programmation informatique',
  '70.22Z': 'Conseil pour les affaires et autres conseils de gestion',
}

/** Retourne le libellé officiel d'un code NAF ou le code lui-même si inconnu. */
export function getNafLibelle(naf: string): string {
  return NAF_LIBELLES[naf] ?? naf
}

/**
 * Codes NAF dont la présence au siège signale une activité hors périmètre
 * DIY / bâtiment / rénovation.
 */
const NAF_HORS_PERIMETRE_PREFIXES = ['86.', '87.', '88.']
const NAF_HORS_PERIMETRE_CODES = new Set(['47.74Z', '90.01Z', '90.02Z', '90.04Z'])

/** Retourne true si le code NAF siège suggère une activité hors DIY/bâtiment. */
export function isHorsPerimetre(nafSiege: string | undefined): boolean {
  if (!nafSiege) return false
  if (NAF_HORS_PERIMETRE_CODES.has(nafSiege)) return true
  return NAF_HORS_PERIMETRE_PREFIXES.some((p) => nafSiege.startsWith(p))
}
