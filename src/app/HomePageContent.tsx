'use client'

/**
 * src/app/HomePageContent.tsx
 *
 * Contenu principal de la page — separe pour etre enveloppe dans Suspense
 * (useSearchParams / nuqs necessite Suspense boundary lors du prerendering).
 */

import { useState, useRef, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { Loader, Notification } from '@mozaic-ds/react'
import { useMapData } from '@/hooks/useMapData'
import { useFilters } from '@/hooks/useFilters'
import { useFilteredEtablissements } from '@/hooks/useFilteredEtablissements'
import FilterPanel from '@/components/filters/FilterPanel'
import Legend from '@/components/legend/Legend'
import DetailDrawer from '@/components/detail/DetailDrawer'
import type { Etablissement } from '@/types/loueur'
import type { MapViewHandle } from '@/components/map/MapView'
import { getRegionByCode } from '@/lib/regions'
import styles from './page.module.css'

const MapView = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => (
    <div className={styles.mapPlaceholder}>
      <Loader size="l" theme="primary" />
    </div>
  ),
})

export default function HomePageContent() {
  const { data, loading, error } = useMapData()
  const { filters, setRegions, setPortees, setNiveaux, resetFilters } = useFilters()
  const [selectedEtablissement, setSelectedEtablissement] = useState<Etablissement | null>(null)
  const mapRef = useRef<MapViewHandle>(null)

  const etablissementsFiltres = useFilteredEtablissements(
    data?.etablissements ?? [],
    filters,
  )

  // Zoom automatique sur la region selectionnee
  useEffect(() => {
    if (!mapRef.current) return
    if (filters.regions.length === 1) {
      const region = getRegionByCode(filters.regions[0])
      mapRef.current.zoomToRegion(region ?? null)
    } else if (filters.regions.length === 0) {
      mapRef.current.zoomToRegion(null)
    }
  }, [filters.regions])

  return (
    <div className={styles.appShell}>
      <header className={styles.header}>
        <span className={styles.headerTitle}>
          Cartographie des loueurs de matériel
        </span>
        {data && (
          <span className={styles.headerMeta}>
            Données au {new Date(data.snapshotDate).toLocaleDateString('fr-FR')}
          </span>
        )}
      </header>

      <div className={styles.body}>
        <aside className={styles.panel}>
          {loading && (
            <div className={styles.loaderWrapper}>
              <Loader size="m" theme="primary" />
              <span>Chargement des données…</span>
            </div>
          )}
          {error && (
            <Notification theme="danger">
              <span>{error}</span>
            </Notification>
          )}
          {data && (
            <>
              <div className={styles.panelScrollable}>
                <FilterPanel
                  filters={filters}
                  setRegions={setRegions}
                  setPortees={setPortees}
                  setNiveaux={setNiveaux}
                  resetFilters={resetFilters}
                  totalVisible={etablissementsFiltres.length}
                  totalAll={data.total}
                />
              </div>
              <Legend snapshotDate={data.snapshotDate} />
            </>
          )}
        </aside>

        <main className={styles.mapContainer}>
          {loading && (
            <div className={styles.mapPlaceholder}>
              <Loader size="l" theme="primary" />
            </div>
          )}
          {error && (
            <div className={styles.mapPlaceholder}>
              <p>Impossible de charger la carte.</p>
            </div>
          )}
          {data && (
            <MapView
              ref={mapRef}
              etablissements={etablissementsFiltres}
              onSelect={setSelectedEtablissement}
            />
          )}
        </main>
      </div>

      {selectedEtablissement && (
        <DetailDrawer
          etablissement={selectedEtablissement}
          snapshotDate={data?.snapshotDate}
          onClose={() => setSelectedEtablissement(null)}
        />
      )}
    </div>
  )
}
