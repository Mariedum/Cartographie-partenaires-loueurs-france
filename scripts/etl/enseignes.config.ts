/**
 * scripts/etl/enseignes.config.ts
 *
 * Liste des enseignes reconnues et leur niveau de chantier.
 * Extensible manuellement sans toucher au code de transform.
 */

import type { NiveauChantier } from '@/types/loueur'

export interface EnseigneConfig {
  /** Motif de correspondance (insensible a la casse, recherche dans denomination ou enseigne) */
  pattern: string
  /** Niveaux de chantier attribues */
  niveaux: NiveauChantier[]
}

/**
 * Enseignes reconnues par ordre de priorite.
 * La premiere correspondance gagne.
 */
export const ENSEIGNES_RECONNUES: EnseigneConfig[] = [
  // Nationaux N3 (BTP / engins / nacelles)
  { pattern: 'LOXAM', niveaux: ['n3'] },
  { pattern: 'CRAMO', niveaux: ['n3'] },
  { pattern: 'LOXAM POWER', niveaux: ['n3'] },
  { pattern: 'LOXAM MODULE', niveaux: ['n3'] },
  { pattern: 'KILOUTOU SIGNALISATION', niveaux: ['n3'] },

  // Nationaux N1+N2+N3 (generalisteS)
  { pattern: 'KILOUTOU', niveaux: ['n1', 'n2', 'n3'] },

  // Regionaux connus N2+N3
  { pattern: 'HERIN', niveaux: ['n2', 'n3'] },
  { pattern: 'KILOUTOU EXPRESS', niveaux: ['n1', 'n2'] },
]
