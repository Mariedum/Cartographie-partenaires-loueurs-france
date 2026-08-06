'use client'

/**
 * src/components/detail/DetailDrawer.tsx
 *
 * Panneau lateral de detail d un etablissement.
 * S affiche en overlay fixe depuis la droite au clic sur un marqueur.
 * N entraine pas de reflow de la carte Leaflet (position fixed).
 */

import type { Etablissement } from '@/types/loueur'
import { getNafLibelle, isHorsPerimetre } from '@/lib/naf-libelles'
import styles from './DetailDrawer.module.css'

interface DetailDrawerProps {
  etablissement: Etablissement | null
  snapshotDate?: string
  onClose: () => void
}

const PORTEE_LABEL: Record<string, string> = {
  national: 'National',
  regional: 'Régional',
  local: 'Local',
}

const NIVEAU_LABEL: Record<string, string> = {
  n1: 'N1 Grand Public / DIY',
  n2: 'N2 Chantiers simples',
  n3: 'N3 Chantiers complexes',
}

/** Formate un CA en euros français */
function formatCA(ca: number | null): string {
  if (ca === null || ca === undefined) return 'Non renseigné'
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(ca)
}

/** Formate une date ISO en date locale française */
function formatDate(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString('fr-FR')
  } catch {
    return isoDate
  }
}

/** Ligne de detail avec label et valeur */
function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className={styles.row}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{value || 'Non renseigné'}</span>
    </div>
  )
}

export default function DetailDrawer({ etablissement, snapshotDate, onClose }: DetailDrawerProps) {
  if (!etablissement) return null

  const niveauxStr = etablissement.niveaux
    .map((n) => NIVEAU_LABEL[n] ?? n)
    .join(', ')

  const nom = etablissement.enseigne ?? etablissement.denomination

  return (
    <>
      {/* Backdrop — ferme le drawer au clic */}
      <div
        className={styles.backdrop}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        className={styles.drawer}
        role="complementary"
        aria-label={`Fiche ${nom}`}
      >
        {/* Header */}
        <div className={styles.drawerHeader}>
          <h2 className={styles.title}>{nom}</h2>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fermer la fiche"
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Corps scrollable */}
        <div className={styles.body}>
          {/* Identite */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Identité</h3>
            <DetailRow label="Dénomination" value={etablissement.denomination} />
            {etablissement.enseigne && etablissement.enseigne !== etablissement.denomination && (
              <DetailRow label="Enseigne" value={etablissement.enseigne} />
            )}
            <DetailRow label="SIRET" value={etablissement.siret} />
            <DetailRow label="Code NAF" value={etablissement.naf} />
            <DetailRow label="Activité" value={getNafLibelle(etablissement.naf)} />
            {etablissement.nafSiege && etablissement.nafSiege !== etablissement.naf && (
              <>
                <DetailRow
                  label="Activité siège"
                  value={`${etablissement.nafSiege} — ${getNafLibelle(etablissement.nafSiege)}`}
                />
                {isHorsPerimetre(etablissement.nafSiege) && (
                  <div className={styles.alerteBadge}>
                    ⚠ Activité siège hors périmètre DIY / bâtiment
                  </div>
                )}
              </>
            )}
          </section>

          {/* Localisation */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Localisation</h3>
            <DetailRow label="Adresse" value={etablissement.adresse} />
            <DetailRow label="Ville" value={etablissement.ville} />
            <DetailRow label="Département" value={etablissement.departement} />
            <DetailRow label="Région" value={etablissement.region} />
          </section>

          {/* Qualification */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Qualification</h3>
            <DetailRow
              label="Portée"
              value={PORTEE_LABEL[etablissement.portee] ?? etablissement.portee}
            />
            <DetailRow label="Niveaux chantier" value={niveauxStr} />
            <DetailRow
              label="Source"
              value={etablissement.sourceQualification === 'enseigne' ? 'Enseigne reconnue' : 'Tranche CA'}
            />
          </section>

          {/* Données économiques */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Données économiques</h3>
            <DetailRow label="Chiffre d'affaires" value={formatCA(etablissement.ca)} />
            <DetailRow label="Effectif (tranche)" value={etablissement.effectif} />
          </section>

          {/* Snapshot */}
          {snapshotDate && (
            <p className={styles.snapshot}>
              Données au {formatDate(snapshotDate)}
            </p>
          )}
        </div>
      </aside>
    </>
  )
}
