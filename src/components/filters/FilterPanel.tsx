'use client'

/**
 * src/components/filters/FilterPanel.tsx
 *
 * Panneau de filtres gauche : region, portee, niveau de chantier.
 * Branché sur useFilters (nuqs URL state).
 */

import CheckBox from '@mozaic-ds/react/lib/components/CheckBox'
import type { Portee, NiveauChantier } from '@/types/loueur'
import type { UseFiltersReturn } from '@/hooks/useFilters'
import { REGIONS_METROPOLITAINES } from '@/lib/regions'
import styles from './FilterPanel.module.css'

interface FilterPanelProps {
  filters: UseFiltersReturn['filters']
  setRegions: UseFiltersReturn['setRegions']
  setPortees: UseFiltersReturn['setPortees']
  setNiveaux: UseFiltersReturn['setNiveaux']
  resetFilters: UseFiltersReturn['resetFilters']
  totalVisible: number
  totalAll: number
}

const PORTEES: { value: Portee; label: string }[] = [
  { value: 'national', label: 'National' },
  { value: 'regional', label: 'Régional' },
  { value: 'local', label: 'Local' },
]

const NIVEAUX: { value: NiveauChantier; label: string; desc: string }[] = [
  {
    value: 'n1',
    label: 'N1 Grand Public / DIY',
    desc: 'Perceuses, visseuses, nettoyeurs HP domestiques, échelles, échafaudages légers, ponceuses…',
  },
  {
    value: 'n2',
    label: 'N2 Chantiers simples',
    desc: 'Compresseurs, marteaux-piqueurs, groupes < 20 kVA, bétonnières, meuleuses pro, échafaudages roulants…',
  },
  {
    value: 'n3',
    label: 'N3 Chantiers complexes',
    desc: 'Nacelles élévatrices, mini-pelles, groupes > 20 kVA, chariots élévateurs, grues, compacteurs…',
  },
]

export default function FilterPanel({
  filters,
  setRegions,
  setPortees,
  setNiveaux,
  resetFilters,
  totalVisible,
  totalAll,
}: FilterPanelProps) {
  const hasActiveFilters =
    filters.regions.length > 0 ||
    filters.portees.length < 3 ||
    filters.niveaux.length < 3

  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = Array.from(e.target.selectedOptions).map((o) => o.value)
    setRegions(selected)
  }

  const togglePortee = (portee: Portee) => {
    if (filters.portees.includes(portee)) {
      setPortees(filters.portees.filter((p) => p !== portee))
    } else {
      setPortees([...filters.portees, portee])
    }
  }

  const toggleNiveau = (niveau: NiveauChantier) => {
    if (filters.niveaux.includes(niveau)) {
      setNiveaux(filters.niveaux.filter((n) => n !== niveau))
    } else {
      setNiveaux([...filters.niveaux, niveau])
    }
  }

  return (
    <div className={styles.panel}>
      {/* Compteur + reset */}
      <div className={styles.counter}>
        <span className={styles.counterNumber}>{totalVisible.toLocaleString('fr-FR')}</span>
        <span className={styles.counterLabel}>
          {totalVisible === totalAll
            ? `établissement${totalAll > 1 ? 's' : ''}`
            : `/ ${totalAll.toLocaleString('fr-FR')}`}
        </span>
        {hasActiveFilters && (
          <button className={styles.resetBtn} onClick={resetFilters} type="button">
            Tout afficher
          </button>
        )}
      </div>

      {/* Empty state */}
      {totalVisible === 0 && (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>Aucun loueur</p>
          <p className={styles.emptyDesc}>
            Aucun loueur ne correspond à ces critères.
          </p>
          <button className={styles.emptyResetBtn} onClick={resetFilters} type="button">
            Réinitialiser les filtres
          </button>
        </div>
      )}

      {/* Filtre region */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Région</h3>
        <select
          className={styles.regionSelect}
          multiple
          size={5}
          value={filters.regions}
          onChange={handleRegionChange}
          aria-label="Sélectionner une ou plusieurs régions"
        >
          {REGIONS_METROPOLITAINES.map((r) => (
            <option key={r.code} value={r.code}>
              {r.label}
            </option>
          ))}
        </select>
        {filters.regions.length > 0 && (
          <button
            className={styles.clearBtn}
            onClick={() => setRegions([])}
            type="button"
          >
            Toutes les régions
          </button>
        )}
      </section>

      {/* Filtre portee */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Portée géographique</h3>
        <div className={styles.checkList}>
          {PORTEES.map(({ value, label }) => (
            <label key={value} className={styles.checkLabel}>
              <CheckBox
                isChecked={filters.portees.includes(value)}
                onChange={() => togglePortee(value)}
                id={`portee-${value}`}
                name={`portee-${value}`}
              />
              <span className={`${styles.dot} ${styles[`dot-${value}`]}`} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Filtre niveau */}
      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Niveau de chantier</h3>
        <div className={styles.checkList}>
          {NIVEAUX.map(({ value, label, desc }) => (
            <label key={value} className={styles.checkLabel}>
              <CheckBox
                isChecked={filters.niveaux.includes(value)}
                onChange={() => toggleNiveau(value)}
                id={`niveau-${value}`}
                name={`niveau-${value}`}
              />
              <span className={styles.niveauText}>
                <span className={styles.niveauLabel}>{label}</span>
                <span className={styles.niveauDesc}>{desc}</span>
              </span>
            </label>
          ))}
        </div>
      </section>
    </div>
  )
}
