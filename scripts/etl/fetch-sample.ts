/**
 * scripts/etl/fetch-sample.ts
 *
 * Validation complète des AC de Story 1.1
 * Utilise fetchAllEtablissements() - la vraie fonction ETL
 *
 * Usage : tsx --tsconfig scripts/etl/tsconfig.json scripts/etl/fetch-sample.ts
 */

import { fetchAllEtablissements } from './fetch.js'
import { isRegionMetropolitaine } from './regions.js'

async function main(): Promise<void> {
  console.log('=== VALIDATION AC Story 1.1 — Collecte complète ===\n')

  const deduped = await fetchAllEtablissements()

  // Verification AC
  console.log('\n=== VERIFICATION AC ===')
  const kiloutouCount = deduped.filter((e) => e.siren === '317686061').length
  const loxamCount = deduped.filter((e) => e.siren === '450776968').length
  const withGeo = deduped.filter((e) => e.lat !== null && e.lng !== null).length
  const metro = deduped.filter((e) => isRegionMetropolitaine(e.codeRegion)).length
  const regions = new Set(deduped.map((e) => e.codeRegion))

  console.log(`Total etablissements    : ${deduped.length}`)
  console.log(`AC Kiloutou >= 400      : ${kiloutouCount} ${kiloutouCount >= 400 ? '✓ PASS' : '✗ FAIL'}`)
  console.log(`AC Loxam >= 500         : ${loxamCount} ${loxamCount >= 500 ? '✓ PASS' : '✗ FAIL'}`)
  console.log(`AC Tous avec geo        : ${withGeo === deduped.length ? '✓ PASS' : `✗ FAIL (${deduped.length - withGeo} sans geo)`}`)
  console.log(`AC France metro seul    : ${metro === deduped.length ? '✓ PASS' : `✗ FAIL`}`)
  console.log(`Regions metropolitaines : ${regions.size}/13 ${regions.size === 13 ? '✓' : '✗'}`)

  const pass = kiloutouCount >= 400 && loxamCount >= 500 && withGeo === deduped.length && metro === deduped.length
  console.log(`\n${pass ? '✓ TOUS LES AC PASSES' : '✗ CERTAINS AC EN ECHEC'}`)
  process.exit(pass ? 0 : 1)
}

main().catch((err) => { console.error(err); process.exit(1) })
