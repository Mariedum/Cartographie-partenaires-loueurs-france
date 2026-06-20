/**
 * scripts/etl/write.ts
 *
 * Ecrit le dataset enrichi dans public/data/loueurs.json
 * au format DataFile conforme a src/types/loueur.ts
 */

import { writeFileSync, mkdirSync } from 'fs'
import { dirname } from 'path'
import type { Etablissement, DataFile } from '@/types/loueur'

/** Taille en octets au-dela de laquelle Git LFS est recommande */
const GIT_LFS_THRESHOLD_BYTES = 5 * 1024 * 1024 // 5 Mo

/** Taille maximale autorisee (AC) */
const MAX_SIZE_BYTES = 15 * 1024 * 1024 // 15 Mo

export interface WriteResult {
  outputPath: string
  snapshotDate: string
  totalEtablissements: number
  totalSirens: number
  fileSizeBytes: number
  fileSizeMb: number
  recommendGitLfs: boolean
}

/**
 * Serialise et ecrit le dataset dans un fichier JSON.
 *
 * @param etablissements - Dataset enrichi (sortie de transform.ts)
 * @param outputPath - Chemin absolu du fichier de sortie
 * @returns Rapport de l ecriture
 */
export function writeDataFile(
  etablissements: Etablissement[],
  outputPath: string,
): WriteResult {
  const snapshotDate = new Date().toISOString()

  // Construire le DataFile
  const dataFile: DataFile = {
    snapshotDate,
    total: etablissements.length,
    etablissements,
  }

  // Serialiser en JSON (2 espaces pour lisibilite, minifier en prod si besoin)
  const json = JSON.stringify(dataFile)

  // Valider la taille
  const fileSizeBytes = Buffer.byteLength(json, 'utf8')
  const fileSizeMb = fileSizeBytes / (1024 * 1024)

  if (fileSizeBytes > MAX_SIZE_BYTES) {
    throw new Error(
      `Fichier trop volumineux : ${fileSizeMb.toFixed(2)} Mo (max ${MAX_SIZE_BYTES / 1024 / 1024} Mo). ` +
      'Reduire le dataset ou activer le chunking par departement.',
    )
  }

  // Creer le repertoire si necessaire
  mkdirSync(dirname(outputPath), { recursive: true })

  // Ecrire le fichier
  writeFileSync(outputPath, json, 'utf8')

  const totalSirens = new Set(etablissements.map((e) => e.siren)).size
  const recommendGitLfs = fileSizeBytes > GIT_LFS_THRESHOLD_BYTES

  return {
    outputPath,
    snapshotDate,
    totalEtablissements: etablissements.length,
    totalSirens,
    fileSizeBytes,
    fileSizeMb,
    recommendGitLfs,
  }
}

/** Formate un rapport de synthese a afficher dans la console */
export function formatWriteReport(result: WriteResult): string {
  const lines = [
    '========================================',
    'ETL — Rapport de synthese',
    '========================================',
    `Snapshot date    : ${result.snapshotDate}`,
    `Etablissements   : ${result.totalEtablissements.toLocaleString('fr-FR')}`,
    `Loueurs (SIRENs) : ${result.totalSirens.toLocaleString('fr-FR')}`,
    `Taille fichier   : ${result.fileSizeMb.toFixed(2)} Mo`,
    `Fichier          : ${result.outputPath}`,
  ]

  if (result.recommendGitLfs) {
    lines.push('')
    lines.push('⚠  Fichier > 5 Mo — Git LFS recommande :')
    lines.push('   git lfs track "public/data/loueurs.json"')
    lines.push('   git add .gitattributes')
  }

  lines.push('========================================')
  return lines.join('\n')
}
