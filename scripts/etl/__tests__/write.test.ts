/**
 * scripts/etl/__tests__/write.test.ts
 *
 * Tests unitaires pour writeDataFile() et formatWriteReport()
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { readFileSync, rmSync, mkdirSync, existsSync } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'
import { writeDataFile, formatWriteReport } from '../write.js'
import type { Etablissement, DataFile } from '@/types/loueur'

// ─── Fixtures ────────────────────────────────────────────────────────────────

function makeEtab(overrides: Partial<Etablissement> = {}): Etablissement {
  return {
    siret: '12345678900001',
    siren: '123456789',
    denomination: 'TEST LOCATION',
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
    portee: 'local',
    niveaux: ['n1'],
    sourceQualification: 'ca',
    ...overrides,
  }
}

// ─── Setup / teardown ────────────────────────────────────────────────────────

let tmpDir: string

beforeEach(() => {
  tmpDir = join(tmpdir(), `etl-write-test-${Date.now()}`)
  mkdirSync(tmpDir, { recursive: true })
})

afterEach(() => {
  if (existsSync(tmpDir)) {
    rmSync(tmpDir, { recursive: true, force: true })
  }
})

// ─── writeDataFile ────────────────────────────────────────────────────────────

describe('writeDataFile', () => {
  it('ecrit un fichier JSON valide', () => {
    const outputPath = join(tmpDir, 'loueurs.json')
    const etabs = [makeEtab()]

    writeDataFile(etabs, outputPath)

    const content = readFileSync(outputPath, 'utf8')
    expect(() => JSON.parse(content)).not.toThrow()
  })

  it('produit un DataFile conforme au schema (snapshotDate, total, etablissements)', () => {
    const outputPath = join(tmpDir, 'loueurs.json')
    const etabs = [makeEtab(), makeEtab({ siret: '12345678900002' })]

    writeDataFile(etabs, outputPath)

    const data = JSON.parse(readFileSync(outputPath, 'utf8')) as DataFile
    expect(data.snapshotDate).toBeDefined()
    expect(data.total).toBe(2)
    expect(Array.isArray(data.etablissements)).toBe(true)
    expect(data.etablissements.length).toBe(2)
  })

  it('snapshotDate est au format ISO 8601', () => {
    const outputPath = join(tmpDir, 'loueurs.json')
    writeDataFile([makeEtab()], outputPath)

    const data = JSON.parse(readFileSync(outputPath, 'utf8')) as DataFile
    expect(() => new Date(data.snapshotDate)).not.toThrow()
    expect(new Date(data.snapshotDate).toISOString()).toBe(data.snapshotDate)
  })

  it('le champ total correspond au nombre d etablissements', () => {
    const outputPath = join(tmpDir, 'loueurs.json')
    const etabs = Array.from({ length: 10 }, (_, i) =>
      makeEtab({ siret: `1234567890000${i}` })
    )

    writeDataFile(etabs, outputPath)

    const data = JSON.parse(readFileSync(outputPath, 'utf8')) as DataFile
    expect(data.total).toBe(10)
    expect(data.etablissements.length).toBe(10)
  })

  it('retourne un WriteResult avec les bonnes metriques', () => {
    const outputPath = join(tmpDir, 'loueurs.json')
    const etabs = [
      makeEtab({ siret: '12345678900001', siren: '123456789' }),
      makeEtab({ siret: '12345678900002', siren: '123456789' }),
      makeEtab({ siret: '98765432100001', siren: '987654321' }),
    ]

    const result = writeDataFile(etabs, outputPath)

    expect(result.totalEtablissements).toBe(3)
    expect(result.totalSirens).toBe(2) // 2 SIRENs distincts
    expect(result.fileSizeBytes).toBeGreaterThan(0)
    expect(result.fileSizeMb).toBeGreaterThan(0)
    expect(result.snapshotDate).toBeDefined()
    expect(result.outputPath).toBe(outputPath)
  })

  it('recommendGitLfs est false pour un petit fichier', () => {
    const outputPath = join(tmpDir, 'loueurs.json')
    const result = writeDataFile([makeEtab()], outputPath)
    expect(result.recommendGitLfs).toBe(false)
  })

  it('cree le repertoire parent si inexistant', () => {
    const outputPath = join(tmpDir, 'nested', 'deep', 'loueurs.json')
    expect(() => writeDataFile([makeEtab()], outputPath)).not.toThrow()
    expect(existsSync(outputPath)).toBe(true)
  })

  it('les etablissements dans le JSON preservent tous les champs du schema', () => {
    const outputPath = join(tmpDir, 'loueurs.json')
    const etab = makeEtab({
      siret: '12345678900001',
      siren: '123456789',
      denomination: 'KILOUTOU SAS',
      enseigne: 'KILOUTOU',
      ca: 688_000_000,
      effectif: '51',
      portee: 'national',
      niveaux: ['n1', 'n2', 'n3'],
      sourceQualification: 'enseigne',
    })

    writeDataFile([etab], outputPath)

    const data = JSON.parse(readFileSync(outputPath, 'utf8')) as DataFile
    const saved = data.etablissements[0]

    expect(saved.siret).toBe(etab.siret)
    expect(saved.siren).toBe(etab.siren)
    expect(saved.denomination).toBe(etab.denomination)
    expect(saved.enseigne).toBe(etab.enseigne)
    expect(saved.ca).toBe(etab.ca)
    expect(saved.portee).toBe('national')
    expect(saved.niveaux).toEqual(['n1', 'n2', 'n3'])
    expect(saved.sourceQualification).toBe('enseigne')
    expect(saved.lat).toBe(etab.lat)
    expect(saved.lng).toBe(etab.lng)
  })

  it('leve une erreur si le fichier depasse 15 Mo', () => {
    const outputPath = join(tmpDir, 'loueurs.json')
    const lotsOfEtabs = Array.from({ length: 200 }, (_, i) =>
      makeEtab({ siret: `${String(i).padStart(14, '0')}`, adresse: 'A'.repeat(100_000) })
    )

    expect(() => writeDataFile(lotsOfEtabs, outputPath)).toThrow(/trop volumineux/)
  })
})

// ─── formatWriteReport ────────────────────────────────────────────────────────

describe('formatWriteReport', () => {
  it('inclut la date snapshot', () => {
    const report = formatWriteReport({
      outputPath: '/tmp/loueurs.json',
      snapshotDate: '2026-06-15T10:00:00.000Z',
      totalEtablissements: 13084,
      totalSirens: 8042,
      fileSizeBytes: 4_000_000,
      fileSizeMb: 3.81,
      recommendGitLfs: false,
    })
    expect(report).toContain('2026-06-15T10:00:00.000Z')
  })

  it('inclut le nombre d etablissements', () => {
    const report = formatWriteReport({
      outputPath: '/tmp/loueurs.json',
      snapshotDate: new Date().toISOString(),
      totalEtablissements: 13084,
      totalSirens: 8042,
      fileSizeBytes: 4_000_000,
      fileSizeMb: 3.81,
      recommendGitLfs: false,
    })
    expect(report).toContain('13')
    expect(report).toContain('084')
  })

  it('affiche un avertissement Git LFS si recommande', () => {
    const report = formatWriteReport({
      outputPath: '/tmp/loueurs.json',
      snapshotDate: new Date().toISOString(),
      totalEtablissements: 50000,
      totalSirens: 10000,
      fileSizeBytes: 6_000_000,
      fileSizeMb: 5.72,
      recommendGitLfs: true,
    })
    expect(report).toContain('Git LFS')
    expect(report).toContain('git lfs track')
  })

  it('n affiche pas d avertissement Git LFS si non recommande', () => {
    const report = formatWriteReport({
      outputPath: '/tmp/loueurs.json',
      snapshotDate: new Date().toISOString(),
      totalEtablissements: 1000,
      totalSirens: 500,
      fileSizeBytes: 1_000_000,
      fileSizeMb: 0.95,
      recommendGitLfs: false,
    })
    expect(report).not.toContain('Git LFS')
  })
})
