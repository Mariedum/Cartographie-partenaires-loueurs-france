/**
 * src/hooks/useFilteredEtablissements.ts
 *
 * Filtrage en memoire du dataset etablissements selon FilterState.
 * Fonction pure — pas de nuqs, pas d effets de bord.
 * Exportee aussi comme fonction standalone pour les tests.
 */

import { useMemo } from 'react'
import type { Etablissement, FilterState } from '@/types/loueur'

/**
 * Filtre un tableau d etablissements selon l etat des filtres.
 * Fonction pure utilisable dans les tests sans React.
 */
export function filterEtablissements(
  etablissements: Etablissement[],
  filters: FilterState,
): Etablissement[] {
  const { regions, portees, niveaux } = filters

  return etablissements.filter((etab) => {
    // Filtre region : vide = toutes les regions
    if (regions.length > 0 && !regions.includes(etab.codeRegion)) {
      return false
    }

    // Filtre portee
    if (!portees.includes(etab.portee)) {
      return false
    }

    // Filtre niveau : un Loueur N1+N2+N3 passe si AU MOINS UN niveau est actif
    const hasMatchingNiveau = etab.niveaux.some((n) => niveaux.includes(n))
    if (!hasMatchingNiveau) {
      return false
    }

    return true
  })
}

/**
 * Hook React — version memoizee de filterEtablissements.
 * Se recalcule uniquement quand etablissements ou filters changent.
 */
export function useFilteredEtablissements(
  etablissements: Etablissement[],
  filters: FilterState,
): Etablissement[] {
  return useMemo(
    () => filterEtablissements(etablissements, filters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [etablissements, filters.regions, filters.portees, filters.niveaux],
  )
}
