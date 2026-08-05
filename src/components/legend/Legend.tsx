/**
 * src/components/legend/Legend.tsx
 *
 * Legende permanente affichant le code couleur des Portees
 * et les niveaux de chantier avec exemples de materiel.
 * Composant stateless — reste visible au zoom et defilement de la carte.
 */

import styles from './Legend.module.css'

interface LegendProps {
  snapshotDate?: string
}

const PORTEES = [
  { className: 'national', label: 'National',  desc: '≥ 5 régions' },
  { className: 'regional', label: 'Régional',  desc: '2–4 départements' },
  { className: 'local',    label: 'Local',     desc: '1 département' },
] as const

const NIVEAUX = [
  {
    label: 'N1 Grand Public / DIY',
    desc: 'Perceuses, visseuses, nettoyeurs HP domestiques, échelles, échafaudages légers, ponceuses…',
  },
  {
    label: 'N2 Chantiers simples',
    desc: 'Compresseurs, marteaux-piqueurs, groupes < 20 kVA, bétonnières, meuleuses pro, échafaudages roulants…',
  },
  {
    label: 'N3 Chantiers complexes',
    desc: 'Nacelles élévatrices, mini-pelles, groupes > 20 kVA, chariots élévateurs, grues, compacteurs…',
  },
] as const

function formatDate(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString('fr-FR')
  } catch {
    return isoDate
  }
}

export default function Legend({ snapshotDate }: LegendProps) {
  return (
    <div className={styles.legend}>
      {/* Portees */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Portée géographique</h3>
        <ul className={styles.list}>
          {PORTEES.map(({ className, label, desc }) => (
            <li key={className} className={styles.item}>
              <span className={`${styles.dot} ${styles[`dot-${className}`]}`} aria-hidden="true" />
              <span className={styles.itemText}>
                <span className={styles.itemLabel}>{label}</span>
                <span className={styles.itemDesc}>{desc}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Niveaux */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Niveau de chantier</h3>
        <ul className={styles.list}>
          {NIVEAUX.map(({ label, desc }) => (
            <li key={label} className={styles.item}>
              <span className={styles.niveauBadge}>{label.split(' ')[0]}</span>
              <span className={styles.itemText}>
                <span className={styles.itemLabel}>{label}</span>
                <span className={styles.itemDesc}>{desc}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Date snapshot */}
      {snapshotDate && (
        <p className={styles.snapshot}>
          Données au {formatDate(snapshotDate)}
        </p>
      )}
    </div>
  )
}
