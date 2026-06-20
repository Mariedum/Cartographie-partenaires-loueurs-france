/**
 * src/lib/classify.ts
 *
 * Fonctions de classification Portee et Niveau de chantier.
 * Partagees entre le script ETL (scripts/etl/transform.ts)
 * et le front-end (si recalcul cote client est necessaire).
 *
 * Fonctions pures — aucun effet de bord, facilement testables.
 */

import type { Portee, NiveauChantier } from '@/types/loueur'
import type { EnseigneConfig } from '../../scripts/etl/enseignes.config'

// ─── Portee ─────────────────────────────────────────────────────────────────

/**
 * Calcule la Portee d un Loueur a partir de la liste de ses etablissements.
 *
 * Regles (par priorite) :
 * - National  : etablissements couvrant >= 5 regions distinctes
 * - Regional  : etablissements dans 2-4 departements d une meme region
 * - Local     : 1 seul etablissement ou tous dans 1 seul departement
 */
export function calcPortee(
  codesRegion: string[],
  codesDepartement: string[],
): Portee {
  const regionsUniques = new Set(codesRegion)
  const deptsUniques = new Set(codesDepartement)

  // National : >= 5 regions
  if (regionsUniques.size >= 5) return 'national'

  // Local : 1 seul departement
  if (deptsUniques.size <= 1) return 'local'

  // Regional : 2-4 departements dans < 5 regions
  return 'regional'
}

// ─── Niveau de chantier ──────────────────────────────────────────────────────

/**
 * Trouve la premiere correspondance d enseigne reconnue.
 * Recherche insensible a la casse dans la denomination et l enseigne.
 */
export function matchEnseigne(
  denomination: string,
  enseigne: string | null | undefined,
  enseignesConfig: EnseigneConfig[],
): EnseigneConfig | null {
  const haystack = [denomination, enseigne].filter(Boolean).join(' ').toUpperCase()

  for (const config of enseignesConfig) {
    if (haystack.includes(config.pattern.toUpperCase())) {
      return config
    }
  }
  return null
}

/**
 * Calcule les niveaux de chantier d un Loueur.
 *
 * Grille de priorite :
 * 1. Enseigne reconnue N3 (Loxam, Cramo...)  -> niveaux de l enseigne
 * 2. Enseigne reconnue N1+N2+N3 (Kiloutou)   -> niveaux de l enseigne
 * 3. CA >= 5 M€                               -> ['n2', 'n3']
 * 4. CA >= 500 K€                             -> ['n2']
 * 5. CA < 500 K€ ou CA inconnu               -> ['n1']
 *
 * Retourne aussi la source de qualification utilisee.
 */
export function calcNiveaux(
  denomination: string,
  enseigne: string | null | undefined,
  ca: number | null,
  enseignesConfig: EnseigneConfig[],
): { niveaux: NiveauChantier[]; source: 'enseigne' | 'ca' } {
  // Priorite 1 : correspondance enseigne
  const match = matchEnseigne(denomination, enseigne, enseignesConfig)
  if (match) {
    return { niveaux: match.niveaux, source: 'enseigne' }
  }

  // Priorite 2 : tranche de CA
  if (ca !== null && ca >= 5_000_000) {
    return { niveaux: ['n2', 'n3'], source: 'ca' }
  }
  if (ca !== null && ca >= 500_000) {
    return { niveaux: ['n2'], source: 'ca' }
  }

  // Defaut : N1
  return { niveaux: ['n1'], source: 'ca' }
}
