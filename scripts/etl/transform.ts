/**
 * scripts/etl/transform.ts
 *
 * Enrichit le dataset brut (RawEtablissement[]) avec :
 * - Portee geographique (National / Regional / Local) via calcPortee()
 * - Niveau de chantier (n1/n2/n3) via calcNiveaux()
 * - sourceQualification (enseigne / ca)
 *
 * Produit un Etablissement[] conforme au schema src/types/loueur.ts
 */

import type { Etablissement } from '@/types/loueur'
import type { RawEtablissement } from './types.js'
import { calcPortee, calcNiveaux } from '@/lib/classify'
import { ENSEIGNES_RECONNUES } from './enseignes.config.js'

/**
 * Transforme un tableau de RawEtablissement en Etablissement[] enrichis.
 *
 * Logique :
 * 1. Regrouper les etablissements par SIREN pour calculer la Portee
 * 2. Pour chaque etablissement, enrichir avec Portee + Niveau
 */
export function transformEtablissements(raw: RawEtablissement[]): Etablissement[] {
  // Etape 1 : regrouper par SIREN
  const bySiren = new Map<string, RawEtablissement[]>()
  for (const etab of raw) {
    const group = bySiren.get(etab.siren) ?? []
    group.push(etab)
    bySiren.set(etab.siren, group)
  }

  // Etape 2 : enrichir chaque etablissement
  const result: Etablissement[] = []

  for (const [, etabs] of bySiren) {
    // Calcul Portee pour ce Loueur
    const codesRegion = etabs.map((e) => e.codeRegion)
    const codesDept = etabs.map((e) => e.codeDepartement)
    const portee = calcPortee(codesRegion, codesDept)

    // Calcul Niveau (basé sur le premier etablissement du groupe — données Loueur)
    const ref = etabs[0]
    const { niveaux, source } = calcNiveaux(
      ref.denomination,
      ref.enseigne,
      ref.ca,
      ENSEIGNES_RECONNUES,
    )

    // Mapper chaque etablissement
    for (const etab of etabs) {
      result.push({
        siret: etab.siret,
        siren: etab.siren,
        denomination: etab.denomination,
        enseigne: etab.enseigne ?? undefined,
        adresse: etab.adresse,
        ville: etab.ville,
        departement: etab.departement,
        codeDepartement: etab.codeDepartement,
        region: etab.region,
        codeRegion: etab.codeRegion,
        lat: etab.lat,
        lng: etab.lng,
        ca: etab.ca,
        effectif: etab.effectif,
        naf: etab.naf,
        nafSiege: etab.nafSiege ?? undefined,
        portee,
        niveaux,
        sourceQualification: source,
      })
    }
  }

  return result
}
