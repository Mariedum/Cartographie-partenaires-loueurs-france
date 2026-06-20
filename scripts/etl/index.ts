/**
 * ETL entry point — orchestration : fetch -> transform -> write
 * Usage : npm run etl
 */

import { join } from 'path'
import { fileURLToPath } from 'url'
import { fetchAllEtablissements } from './fetch.js'
import { transformEtablissements } from './transform.js'
import { writeDataFile, formatWriteReport } from './write.js'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const OUTPUT_PATH = join(__dirname, '../../public/data/loueurs.json')

async function main(): Promise<void> {
  console.log('========================================')
  console.log('ETL cartographie-loueurs')
  console.log(`Date : ${new Date().toISOString()}`)
  console.log('Sources : NAF 77.29Z + 77.32Z | recherche-entreprises.api.gouv.fr')
  console.log('========================================\n')

  // Etape 1 : Collecte
  console.log('ETAPE 1 : Collecte des etablissements...')
  const rawEtablissements = await fetchAllEtablissements()
  console.log(`Collecte terminee : ${rawEtablissements.length} etablissements bruts\n`)

  // Etape 2 : Transform
  console.log('ETAPE 2 : Enrichissement (Portee + Niveau de chantier)...')
  const enriched = transformEtablissements(rawEtablissements)
  console.log(`Enrichissement termine : ${enriched.length} etablissements enrichis\n`)

  // Etape 3 : Write
  console.log('ETAPE 3 : Serialisation JSON...')
  const result = writeDataFile(enriched, OUTPUT_PATH)
  console.log(formatWriteReport(result))
}

main().catch((err: unknown) => {
  console.error('\nERREUR ETL :', err)
  process.exit(1)
})
