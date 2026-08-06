/**
 * scripts/etl/__tests__/transform.test.ts
 *
 * Tests unitaires pour :
 * - calcPortee() (src/lib/classify.ts)
 * - calcNiveaux() (src/lib/classify.ts)
 * - transformEtablissements() (scripts/etl/transform.ts)
 *
 * Couvre tous les cas de la grille de classification.
 */

import { describe, it, expect } from 'vitest'
import { calcPortee, calcNiveaux, matchEnseigne } from '@/lib/classify'
import { transformEtablissements } from '../transform.js'
import { ENSEIGNES_RECONNUES } from '../enseignes.config.js'
import type { RawEtablissement } from '../types.js'

// ─── Fixtures ────────────────────────────────────────────────────────────────

function makeRaw(overrides: Partial<RawEtablissement> = {}): RawEtablissement {
  return {
    siret: '12345678900001',
    siren: '123456789',
    denomination: 'TEST LOCATION',
    enseigne: null,
    adresse: '1 rue de la Paix',
    ville: 'Paris',
    departement: 'Paris',
    codeDepartement: '75',
    region: 'Ile-de-France',
    codeRegion: '11',
    lat: 48.8566,
    lng: 2.3522,
    ca: null,
    effectif: null,
    naf: '77.29Z',
    nafSiege: null,
    nombreEtablissementsOuverts: 1,
    ...overrides,
  }
}

// ─── calcPortee ──────────────────────────────────────────────────────────────

describe('calcPortee', () => {
  it('retourne "national" si >= 5 regions distinctes', () => {
    const regions = ['11', '84', '93', '32', '76']
    const depts = ['75', '69', '13', '59', '31']
    expect(calcPortee(regions, depts)).toBe('national')
  })

  it('retourne "national" si exactement 5 regions', () => {
    const regions = ['11', '84', '93', '32', '76']
    const depts = ['75', '69', '13', '59', '31']
    expect(calcPortee(regions, depts)).toBe('national')
  })

  it('retourne "national" si > 5 regions (Kiloutou : 13 regions)', () => {
    const regions = ['11', '24', '27', '28', '32', '44', '52', '53', '75', '76', '84', '93', '94']
    const depts = regions.map((r) => r + '0')
    expect(calcPortee(regions, depts)).toBe('national')
  })

  it('retourne "regional" si 2-4 departements dans < 5 regions', () => {
    // 3 agences dans le Rhone et l Isere (region 84)
    const regions = ['84', '84', '84']
    const depts = ['69', '38', '69']
    expect(calcPortee(regions, depts)).toBe('regional')
  })

  it('retourne "regional" si 2 departements meme region', () => {
    const regions = ['84', '84']
    const depts = ['69', '38']
    expect(calcPortee(regions, depts)).toBe('regional')
  })

  it('retourne "local" si 1 seul departement', () => {
    const regions = ['11', '11', '11']
    const depts = ['75', '75', '75']
    expect(calcPortee(regions, depts)).toBe('local')
  })

  it('retourne "local" si 1 seul etablissement', () => {
    expect(calcPortee(['11'], ['75'])).toBe('local')
  })

  it('traite correctement les doublons de regions', () => {
    // Meme region 5 fois = toujours 1 region unique = local
    const regions = ['11', '11', '11', '11', '11']
    const depts = ['75', '75', '75', '75', '75']
    expect(calcPortee(regions, depts)).toBe('local')
  })
})

// ─── matchEnseigne ───────────────────────────────────────────────────────────

describe('matchEnseigne', () => {
  it('reconnait KILOUTOU dans la denomination (insensible a la casse)', () => {
    const match = matchEnseigne('KILOUTOU SAS', null, ENSEIGNES_RECONNUES)
    expect(match).not.toBeNull()
    expect(match?.niveaux).toEqual(['n1', 'n2', 'n3'])
  })

  it('reconnait LOXAM dans la denomination', () => {
    const match = matchEnseigne('LOXAM SAS', null, ENSEIGNES_RECONNUES)
    expect(match).not.toBeNull()
    expect(match?.niveaux).toEqual(['n3'])
  })

  it('reconnait CRAMO dans la denomination', () => {
    const match = matchEnseigne('CRAMO FRANCE', null, ENSEIGNES_RECONNUES)
    expect(match).not.toBeNull()
    expect(match?.niveaux).toEqual(['n3'])
  })

  it('reconnait une enseigne dans le champ enseigne (pas denomination)', () => {
    const match = matchEnseigne('SAS LOCATION 69', 'KILOUTOU', ENSEIGNES_RECONNUES)
    expect(match).not.toBeNull()
    expect(match?.niveaux).toEqual(['n1', 'n2', 'n3'])
  })

  it('retourne null pour une enseigne inconnue', () => {
    const match = matchEnseigne('LOCATION DUPONT', null, ENSEIGNES_RECONNUES)
    expect(match).toBeNull()
  })

  it('priorise KILOUTOU SIGNALISATION avant KILOUTOU', () => {
    // KILOUTOU SIGNALISATION doit matcher avant KILOUTOU
    const match = matchEnseigne('KILOUTOU SIGNALISATION', null, ENSEIGNES_RECONNUES)
    expect(match).not.toBeNull()
    expect(match?.niveaux).toEqual(['n3'])
  })
})

// ─── calcNiveaux ─────────────────────────────────────────────────────────────

describe('calcNiveaux', () => {
  it('classe Loxam en n3 (enseigne reconnue)', () => {
    const { niveaux, source } = calcNiveaux('LOXAM SAS', null, 2_000_000_000, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n3'])
    expect(source).toBe('enseigne')
  })

  it('classe Kiloutou en n1+n2+n3 (enseigne reconnue)', () => {
    const { niveaux, source } = calcNiveaux('KILOUTOU SAS', null, 688_000_000, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n1', 'n2', 'n3'])
    expect(source).toBe('enseigne')
  })

  it('classe un independant CA 200 K€ en n1', () => {
    const { niveaux, source } = calcNiveaux('LOCATION DUPONT', null, 200_000, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n1'])
    expect(source).toBe('ca')
  })

  it('classe un independant CA 2 M€ en n2', () => {
    const { niveaux, source } = calcNiveaux('LOCATION MARTIN', null, 2_000_000, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n2'])
    expect(source).toBe('ca')
  })

  it('classe un independant CA 5 M€ exact en n2+n3', () => {
    const { niveaux, source } = calcNiveaux('LOCATION RICHARD', null, 5_000_000, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n2', 'n3'])
    expect(source).toBe('ca')
  })

  it('classe un independant CA 10 M€ en n2+n3', () => {
    const { niveaux, source } = calcNiveaux('LOCATION LEGRAND', null, 10_000_000, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n2', 'n3'])
    expect(source).toBe('ca')
  })

  it('classe un independant CA 500 K€ exact en n2', () => {
    const { niveaux, source } = calcNiveaux('LOCATION DURAND', null, 500_000, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n2'])
    expect(source).toBe('ca')
  })

  it('classe un independant CA null en n1', () => {
    const { niveaux, source } = calcNiveaux('LOCATION PETIT', null, null, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n1'])
    expect(source).toBe('ca')
  })

  it('l enseigne prend priorite sur le CA (enseigne N3 + CA > 5M€)', () => {
    const { niveaux, source } = calcNiveaux('LOXAM SAS', null, 10_000_000, ENSEIGNES_RECONNUES)
    expect(niveaux).toEqual(['n3'])
    expect(source).toBe('enseigne')
  })
})

// ─── transformEtablissements ──────────────────────────────────────────────────

describe('transformEtablissements', () => {
  it('classifie un Loueur national (Kiloutou-like : 13 regions)', () => {
    const regionsMetro = ['11', '24', '27', '28', '32', '44', '52', '53', '75', '76', '84', '93', '94']
    const raw = regionsMetro.map((reg, i) =>
      makeRaw({
        siret: `317686061000${String(i).padStart(2, '0')}`,
        siren: '317686061',
        denomination: 'KILOUTOU SAS',
        codeRegion: reg,
        codeDepartement: `${reg}0`,
        ca: 688_000_000,
      })
    )

    const result = transformEtablissements(raw)
    expect(result.length).toBe(regionsMetro.length)
    expect(result[0].portee).toBe('national')
    expect(result[0].niveaux).toEqual(['n1', 'n2', 'n3'])
    expect(result[0].sourceQualification).toBe('enseigne')
  })

  it('classifie un Loueur regional (3 agences Rhone + Isere)', () => {
    const raw = [
      makeRaw({ siret: '12345678900001', siren: '123456789', codeDepartement: '69', codeRegion: '84' }),
      makeRaw({ siret: '12345678900002', siren: '123456789', codeDepartement: '38', codeRegion: '84' }),
      makeRaw({ siret: '12345678900003', siren: '123456789', codeDepartement: '69', codeRegion: '84' }),
    ]

    const result = transformEtablissements(raw)
    expect(result.length).toBe(3)
    expect(result[0].portee).toBe('regional')
  })

  it('classifie un Loueur local (1 agence)', () => {
    const raw = [makeRaw({ siret: '12345678900001', siren: '123456789' })]
    const result = transformEtablissements(raw)
    expect(result[0].portee).toBe('local')
  })

  it('classifie Loxam en n3', () => {
    const raw = [makeRaw({
      siret: '45077696800001',
      siren: '450776968',
      denomination: 'LOXAM SAS',
      ca: 2_551_000_000,
    })]
    const result = transformEtablissements(raw)
    expect(result[0].niveaux).toEqual(['n3'])
    expect(result[0].sourceQualification).toBe('enseigne')
  })

  it('classifie un independant CA 200K€ en n1', () => {
    const raw = [makeRaw({ denomination: 'LOCATION DUPONT', ca: 200_000 })]
    const result = transformEtablissements(raw)
    expect(result[0].niveaux).toEqual(['n1'])
  })

  it('classifie un independant CA 2M€ en n2', () => {
    const raw = [makeRaw({ denomination: 'LOCATION MARTIN', ca: 2_000_000 })]
    const result = transformEtablissements(raw)
    expect(result[0].niveaux).toEqual(['n2'])
  })

  it('tous les etablissements d un meme SIREN ont la meme Portee', () => {
    const raw = [
      makeRaw({ siret: '12300000000001', siren: '123000000', codeRegion: '11', codeDepartement: '75' }),
      makeRaw({ siret: '12300000000002', siren: '123000000', codeRegion: '84', codeDepartement: '69' }),
      makeRaw({ siret: '12300000000003', siren: '123000000', codeRegion: '93', codeDepartement: '13' }),
      makeRaw({ siret: '12300000000004', siren: '123000000', codeRegion: '32', codeDepartement: '59' }),
      makeRaw({ siret: '12300000000005', siren: '123000000', codeRegion: '76', codeDepartement: '31' }),
    ]
    const result = transformEtablissements(raw)
    const portees = new Set(result.map((e) => e.portee))
    expect(portees.size).toBe(1)
    expect(result[0].portee).toBe('national')
  })

  it('produit un Etablissement conforme au schema TypeScript', () => {
    const raw = [makeRaw({ denomination: 'LOCATION TEST', ca: 300_000 })]
    const result = transformEtablissements(raw)
    const etab = result[0]

    expect(etab.siret).toBeDefined()
    expect(etab.siren).toBeDefined()
    expect(etab.denomination).toBeDefined()
    expect(etab.adresse).toBeDefined()
    expect(etab.ville).toBeDefined()
    expect(etab.lat).toBeTypeOf('number')
    expect(etab.lng).toBeTypeOf('number')
    expect(['national', 'regional', 'local']).toContain(etab.portee)
    expect(Array.isArray(etab.niveaux)).toBe(true)
    expect(['enseigne', 'ca']).toContain(etab.sourceQualification)
  })
})
