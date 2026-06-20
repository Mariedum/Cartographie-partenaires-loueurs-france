/**
 * src/hooks/__tests__/useFilteredEtablissements.test.ts
 *
 * Tests unitaires pour filterEtablissements() — logique pure, pas de React.
 */

import { describe, it, expect } from 'vitest'
import { filterEtablissements } from '../useFilteredEtablissements'
import type { Etablissement, FilterState } from '@/types/loueur'
import { DEFAULT_FILTER_STATE } from '@/types/loueur'

// ─── Fixtures ────────────────────────────────────────────────────────────────

function makeEtab(overrides: Partial<Etablissement> = {}): Etablissement {
  return {
    siret: '12345678900001',
    siren: '123456789',
    denomination: 'TEST LOCATION',
    adresse: '1 rue Test',
    ville: 'Lyon',
    departement: 'Rhone',
    codeDepartement: '69',
    region: 'Auvergne-Rhone-Alpes',
    codeRegion: '84',
    lat: 45.75,
    lng: 4.85,
    ca: null,
    effectif: null,
    naf: '77.29Z',
    portee: 'local',
    niveaux: ['n1'],
    sourceQualification: 'ca',
    ...overrides,
  }
}

const allActive: FilterState = {
  regions: [],
  portees: ['national', 'regional', 'local'],
  niveaux: ['n1', 'n2', 'n3'],
}

// ─── Tests filtres par defaut ─────────────────────────────────────────────────

describe('filterEtablissements — filtres par defaut', () => {
  it('retourne tous les etablissements quand tous les filtres sont actifs', () => {
    const etabs = [
      makeEtab({ portee: 'national', niveaux: ['n1', 'n2', 'n3'] }),
      makeEtab({ portee: 'regional', niveaux: ['n2'] }),
      makeEtab({ portee: 'local', niveaux: ['n1'] }),
    ]
    expect(filterEtablissements(etabs, allActive)).toHaveLength(3)
  })

  it('retourne tous les etablissements avec DEFAULT_FILTER_STATE', () => {
    const etabs = [
      makeEtab({ portee: 'national', niveaux: ['n3'] }),
      makeEtab({ portee: 'local', niveaux: ['n1'] }),
    ]
    expect(filterEtablissements(etabs, DEFAULT_FILTER_STATE)).toHaveLength(2)
  })
})

// ─── Filtre par region ────────────────────────────────────────────────────────

describe('filterEtablissements — filtre par region', () => {
  it('filtre par une seule region', () => {
    const etabs = [
      makeEtab({ siret: '00000000000001', codeRegion: '84' }),
      makeEtab({ siret: '00000000000002', codeRegion: '11' }),
      makeEtab({ siret: '00000000000003', codeRegion: '84' }),
    ]
    const filters: FilterState = { ...allActive, regions: ['84'] }
    const result = filterEtablissements(etabs, filters)
    expect(result).toHaveLength(2)
    expect(result.every((e) => e.codeRegion === '84')).toBe(true)
  })

  it('regions vides = toutes les regions', () => {
    const etabs = [
      makeEtab({ siret: '00000000000001', codeRegion: '84' }),
      makeEtab({ siret: '00000000000002', codeRegion: '11' }),
    ]
    const filters: FilterState = { ...allActive, regions: [] }
    expect(filterEtablissements(etabs, filters)).toHaveLength(2)
  })

  it('filtre par plusieurs regions', () => {
    const etabs = [
      makeEtab({ siret: '1', codeRegion: '84' }),
      makeEtab({ siret: '2', codeRegion: '11' }),
      makeEtab({ siret: '3', codeRegion: '93' }),
    ]
    const filters: FilterState = { ...allActive, regions: ['84', '93'] }
    const result = filterEtablissements(etabs, filters)
    expect(result).toHaveLength(2)
    expect(result.map((e) => e.codeRegion).sort()).toEqual(['84', '93'])
  })
})

// ─── Filtre par portee ────────────────────────────────────────────────────────

describe('filterEtablissements — filtre par portee', () => {
  it('filtre uniquement les etablissements nationaux', () => {
    const etabs = [
      makeEtab({ siret: '1', portee: 'national' }),
      makeEtab({ siret: '2', portee: 'regional' }),
      makeEtab({ siret: '3', portee: 'local' }),
    ]
    const filters: FilterState = { ...allActive, portees: ['national'] }
    const result = filterEtablissements(etabs, filters)
    expect(result).toHaveLength(1)
    expect(result[0].portee).toBe('national')
  })

  it('retourne 0 resultat si portees vide', () => {
    const etabs = [makeEtab({ portee: 'local' })]
    const filters: FilterState = { ...allActive, portees: [] }
    expect(filterEtablissements(etabs, filters)).toHaveLength(0)
  })

  it('filtre national + local sans regional', () => {
    const etabs = [
      makeEtab({ siret: '1', portee: 'national' }),
      makeEtab({ siret: '2', portee: 'regional' }),
      makeEtab({ siret: '3', portee: 'local' }),
    ]
    const filters: FilterState = { ...allActive, portees: ['national', 'local'] }
    const result = filterEtablissements(etabs, filters)
    expect(result).toHaveLength(2)
    expect(result.map((e) => e.portee).sort()).toEqual(['local', 'national'])
  })
})

// ─── Filtre par niveau ────────────────────────────────────────────────────────

describe('filterEtablissements — filtre par niveau', () => {
  it('un Loueur N1+N2+N3 (Kiloutou) passe si N1 seul est coche', () => {
    const etab = makeEtab({ niveaux: ['n1', 'n2', 'n3'] })
    const filters: FilterState = { ...allActive, niveaux: ['n1'] }
    expect(filterEtablissements([etab], filters)).toHaveLength(1)
  })

  it('un Loueur N1+N2+N3 passe si N3 seul est coche', () => {
    const etab = makeEtab({ niveaux: ['n1', 'n2', 'n3'] })
    const filters: FilterState = { ...allActive, niveaux: ['n3'] }
    expect(filterEtablissements([etab], filters)).toHaveLength(1)
  })

  it('un Loueur N3 uniquement (Loxam) est exclu si seulement N1 est coche', () => {
    const etab = makeEtab({ niveaux: ['n3'] })
    const filters: FilterState = { ...allActive, niveaux: ['n1'] }
    expect(filterEtablissements([etab], filters)).toHaveLength(0)
  })

  it('Loxam N3 reste visible si N3 est coche', () => {
    const etab = makeEtab({ niveaux: ['n3'] })
    const filters: FilterState = { ...allActive, niveaux: ['n3'] }
    expect(filterEtablissements([etab], filters)).toHaveLength(1)
  })

  it('retourne 0 resultat si niveaux vide', () => {
    const etab = makeEtab({ niveaux: ['n1', 'n2', 'n3'] })
    const filters: FilterState = { ...allActive, niveaux: [] }
    expect(filterEtablissements([etab], filters)).toHaveLength(0)
  })
})

// ─── Filtres combines ─────────────────────────────────────────────────────────

describe('filterEtablissements — filtres combines', () => {
  it('combine region + portee + niveau', () => {
    const etabs = [
      makeEtab({ siret: '1', codeRegion: '84', portee: 'national', niveaux: ['n1', 'n2', 'n3'] }),
      makeEtab({ siret: '2', codeRegion: '84', portee: 'local', niveaux: ['n1'] }),
      makeEtab({ siret: '3', codeRegion: '11', portee: 'national', niveaux: ['n3'] }),
      makeEtab({ siret: '4', codeRegion: '84', portee: 'regional', niveaux: ['n2'] }),
    ]
    const filters: FilterState = {
      regions: ['84'],
      portees: ['national', 'local'],
      niveaux: ['n3'],
    }
    const result = filterEtablissements(etabs, filters)
    // Seul etab 1 : region 84, portee national, niveaux incluant n3
    expect(result).toHaveLength(1)
    expect(result[0].siret).toBe('1')
  })

  it('retourne un tableau vide si aucun etablissement ne correspond', () => {
    const etabs = [makeEtab({ portee: 'local', niveaux: ['n1'] })]
    const filters: FilterState = { regions: [], portees: ['national'], niveaux: ['n3'] }
    expect(filterEtablissements(etabs, filters)).toHaveLength(0)
  })

  it('performance : 13 000 etablissements filtres en < 50ms', () => {
    const large = Array.from({ length: 13000 }, (_, i) =>
      makeEtab({
        siret: String(i).padStart(14, '0'),
        codeRegion: i % 2 === 0 ? '84' : '11',
        portee: i % 3 === 0 ? 'national' : i % 3 === 1 ? 'regional' : 'local',
        niveaux: i % 2 === 0 ? ['n1', 'n2', 'n3'] : ['n1'],
      }),
    )
    const filters: FilterState = { regions: ['84'], portees: ['national'], niveaux: ['n3'] }
    const start = Date.now()
    const result = filterEtablissements(large, filters)
    const elapsed = Date.now() - start
    expect(elapsed).toBeLessThan(50)
    expect(result.length).toBeGreaterThan(0)
  })
})
