/**
 * scripts/etl/fetch.ts
 *
 * Collecte tous les etablissements actifs sous NAF 77.29Z et 77.32Z
 * depuis l API publique recherche-entreprises.api.gouv.fr
 *
 * Strategie en 2 passes :
 * 1. Collecte par departement (couvre les independants et PME)
 * 2. Collecte directe par nom pour les grandes enseignes nationales
 *    (leur code NAF etablissement peut differer du filtre departement)
 */

import type { ApiSearchResponse, ApiCompany, ApiEtablissement, RawEtablissement } from './types.js'
import { isRegionMetropolitaine, getLibelleRegion } from './regions.js'

const BASE_URL = 'https://recherche-entreprises.api.gouv.fr/search'
const NAF_CODES = ['77.29Z', '77.32Z']
const LIMITE_ETAB = 100
const DELAY_MS = 150

/** Codes departements metropolitains (hors DOM-TOM 971-976) */
export const DEPARTEMENTS_METRO = [
  '01','02','03','04','05','06','07','08','09','10',
  '11','12','13','14','15','16','17','18','19','21',
  '22','23','24','25','26','27','28','29','2A','2B',
  '30','31','32','33','34','35','36','37','38','39',
  '40','41','42','43','44','45','46','47','48','49',
  '50','51','52','53','54','55','56','57','58','59',
  '60','61','62','63','64','65','66','67','68','69',
  '70','71','72','73','74','75','76','77','78','79',
  '80','81','82','83','84','85','86','87','88','89',
  '90','91','92','93','94','95',
]

/**
 * Enseignes nationales a collecter directement par nom.
 * Ces enseignes ont leurs etablissements sous des codes NAF varies
 * qui ne remontent pas systematiquement via le filtre activite_principale.
 */
const ENSEIGNES_NATIONALES = [
  { nom: 'KILOUTOU', siren: '317686061' },
  { nom: 'LOXAM', siren: '450776968' },
]

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function fetchWithRetry(url: string, attempt = 1): Promise<Response> {
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`)
    return res
  } catch (err) {
    if (attempt >= 3) throw err
    console.warn(`  Retry ${attempt}/3...`)
    await sleep(500 * attempt)
    return fetchWithRetry(url, attempt + 1)
  }
}

function extractCA(finances: ApiCompany['finances']): number | null {
  if (!finances) return null
  const years = Object.keys(finances).sort().reverse()
  for (const year of years) {
    const ca = finances[year]?.ca
    if (typeof ca === 'number' && ca > 0) return ca
  }
  return null
}

function normalizeEtablissement(
  etab: ApiEtablissement,
  company: ApiCompany,
): RawEtablissement | null {
  const lat = etab.latitude ? parseFloat(etab.latitude) : null
  const lng = etab.longitude ? parseFloat(etab.longitude) : null
  if (lat === null || lng === null || isNaN(lat) || isNaN(lng)) return null
  if (!isRegionMetropolitaine(etab.region)) return null

  const enseigne =
    (etab.liste_enseignes?.length ? etab.liste_enseignes[0] : null) ??
    etab.nom_commercial ?? null

  return {
    siret: etab.siret,
    siren: company.siren,
    denomination: company.nom_raison_sociale || company.nom_complet,
    enseigne,
    adresse: etab.adresse,
    ville: etab.libelle_commune,
    departement: etab.departement,
    codeDepartement: etab.departement,
    region: getLibelleRegion(etab.region),
    codeRegion: etab.region,
    lat,
    lng,
    ca: extractCA(company.finances),
    effectif: company.tranche_effectif_salarie ?? null,
    naf: etab.activite_principale || company.activite_principale,
    nafSiege: company.siege?.activite_principale ?? null,
    nombreEtablissementsOuverts: company.nombre_etablissements_ouverts,
  }
}

/** Collecte par departement (independants et PME) */
async function collectDepartement(
  nafCode: string,
  dept: string,
): Promise<RawEtablissement[]> {
  const results: RawEtablissement[] = []
  let page = 1
  let totalPages = 1

  while (page <= totalPages) {
    const url =
      `${BASE_URL}?activite_principale=${encodeURIComponent(nafCode)}` +
      `&etat_administratif=A&departement=${dept}` +
      `&per_page=25&page=${page}&limite_matching_etablissements=${LIMITE_ETAB}`

    const res = await fetchWithRetry(url)
    const data = (await res.json()) as ApiSearchResponse
    if (page === 1) totalPages = data.total_pages

    for (const company of data.results) {
      for (const etab of company.matching_etablissements ?? []) {
        if (etab.etat_administratif !== 'A') continue
        const n = normalizeEtablissement(etab, company)
        if (n) results.push(n)
      }
      if ((!company.matching_etablissements?.length) && company.siege?.departement === dept) {
        const n = normalizeEtablissement(company.siege, company)
        if (n) results.push(n)
      }
    }
    page++
    await sleep(DELAY_MS)
  }
  return results
}

/** Collecte directe par nom + departement pour une enseigne nationale */
async function collectEnseigne(
  nom: string,
  siren: string,
): Promise<RawEtablissement[]> {
  const results: RawEtablissement[] = []

  for (const dept of DEPARTEMENTS_METRO) {
    const url =
      `${BASE_URL}?q=${encodeURIComponent(nom)}` +
      `&per_page=1&page=1` +
      `&limite_matching_etablissements=${LIMITE_ETAB}` +
      `&departement=${dept}`

    const res = await fetchWithRetry(url)
    const data = (await res.json()) as ApiSearchResponse
    const company = data.results.find((r) => r.siren === siren)
    if (!company?.matching_etablissements?.length) {
      await sleep(DELAY_MS)
      continue
    }

    for (const etab of company.matching_etablissements) {
      if (etab.etat_administratif !== 'A') continue
      const n = normalizeEtablissement(etab, company)
      if (n) results.push(n)
    }
    await sleep(DELAY_MS)
  }
  return results
}

/** Collecte complete : departements + enseignes nationales */
export async function fetchAllEtablissements(): Promise<RawEtablissement[]> {
  const allRaw: RawEtablissement[] = []

  // Passe 1 : collecte par departement (couvre independants et PME)
  for (const nafCode of NAF_CODES) {
    console.log(`\nPasse 1 — NAF ${nafCode} par departement...`)
    let done = 0
    for (const dept of DEPARTEMENTS_METRO) {
      const etabs = await collectDepartement(nafCode, dept)
      allRaw.push(...etabs)
      done++
      if (done % 20 === 0 || done === DEPARTEMENTS_METRO.length) {
        console.log(`  ${done}/${DEPARTEMENTS_METRO.length} departements (${allRaw.length} total)`)
      }
    }
  }

  // Passe 2 : enseignes nationales (collecte par nom+departement)
  console.log('\nPasse 2 — Enseignes nationales...')
  for (const enseigne of ENSEIGNES_NATIONALES) {
    console.log(`  ${enseigne.nom} (${enseigne.siren})...`)
    const etabs = await collectEnseigne(enseigne.nom, enseigne.siren)
    console.log(`  -> ${etabs.length} etablissements`)
    allRaw.push(...etabs)
  }

  // Deduplication par SIRET
  const seen = new Set<string>()
  const deduped = allRaw.filter((e) => {
    if (seen.has(e.siret)) return false
    seen.add(e.siret)
    return true
  })

  console.log(`\nDeduplication : ${allRaw.length} -> ${deduped.length} etablissements uniques`)
  return deduped
}
