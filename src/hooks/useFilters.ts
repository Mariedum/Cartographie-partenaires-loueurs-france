'use client'

/**
 * src/hooks/useFilters.ts
 *
 * Gestion de l etat des filtres via l URL (nuqs).
 * Source de verite partageable : copier/coller l URL restaure exactement les filtres.
 *
 * Parametres URL :
 *   ?regions=11,84   (codes region INSEE, vide = toutes)
 *   ?portees=national,local
 *   ?niveaux=n1,n2,n3
 */

import { useQueryState, parseAsArrayOf, parseAsString } from 'nuqs'
import type { FilterState, Portee, NiveauChantier } from '@/types/loueur'
import { DEFAULT_FILTER_STATE } from '@/types/loueur'

export interface UseFiltersReturn {
  filters: FilterState
  setRegions: (v: string[]) => void
  setPortees: (v: Portee[]) => void
  setNiveaux: (v: NiveauChantier[]) => void
  resetFilters: () => void
}

const arrayParser = parseAsArrayOf(parseAsString)

export function useFilters(): UseFiltersReturn {
  const [regions, setRegionsRaw] = useQueryState(
    'regions',
    arrayParser.withDefault(DEFAULT_FILTER_STATE.regions),
  )

  const [portees, setPorteesRaw] = useQueryState(
    'portees',
    arrayParser.withDefault(DEFAULT_FILTER_STATE.portees as string[]),
  )

  const [niveaux, setNiveauxRaw] = useQueryState(
    'niveaux',
    arrayParser.withDefault(DEFAULT_FILTER_STATE.niveaux as string[]),
  )

  const setRegions = (v: string[]) => { void setRegionsRaw(v) }
  const setPortees = (v: Portee[]) => { void setPorteesRaw(v as string[]) }
  const setNiveaux = (v: NiveauChantier[]) => { void setNiveauxRaw(v as string[]) }

  const resetFilters = () => {
    void setRegionsRaw(DEFAULT_FILTER_STATE.regions)
    void setPorteesRaw(DEFAULT_FILTER_STATE.portees as string[])
    void setNiveauxRaw(DEFAULT_FILTER_STATE.niveaux as string[])
  }

  const filters: FilterState = {
    regions: regions ?? DEFAULT_FILTER_STATE.regions,
    portees: (portees ?? DEFAULT_FILTER_STATE.portees) as Portee[],
    niveaux: (niveaux ?? DEFAULT_FILTER_STATE.niveaux) as NiveauChantier[],
  }

  return { filters, setRegions, setPortees, setNiveaux, resetFilters }
}
