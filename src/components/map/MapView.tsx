'use client'

/**
 * src/components/map/MapView.tsx
 *
 * Composant carte Leaflet avec clustering Leaflet.markercluster.
 * DOIT etre importe via dynamic({ ssr: false }) — Leaflet necessite window.
 */

import { useEffect, useRef, useImperativeHandle, forwardRef, useState } from 'react'
import type { Etablissement, Portee } from '@/types/loueur'
import type { RegionInfo } from '@/lib/regions'
import {
  FRANCE_CENTER,
  FRANCE_ZOOM,
  MIN_ZOOM,
  MAX_ZOOM,
  IGN_WMTS_URL,
  IGN_ATTRIBUTION,
  OSM_URL,
  OSM_ATTRIBUTION,
} from '@/lib/map-constants'
import { fixLeafletIcons, createMarkerIcon } from '@/lib/leaflet-config'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import '@/styles/leaflet-overrides.css'
import styles from './MapView.module.css'

interface MapViewProps {
  etablissements: Etablissement[]
  onSelect?: (etab: Etablissement) => void
}

/** Handle expose via forwardRef pour le zoom externe */
export interface MapViewHandle {
  zoomToRegion: (region: RegionInfo | null) => void
}

/** Retourne la Portee majoritaire dans un tableau */
function getMajoritePortee(portees: Portee[]): Portee {
  const counts: Record<Portee, number> = { national: 0, regional: 0, local: 0 }
  for (const p of portees) counts[p]++
  if (counts.national >= counts.regional && counts.national >= counts.local) return 'national'
  if (counts.regional >= counts.local) return 'regional'
  return 'local'
}

const MapView = forwardRef<MapViewHandle, MapViewProps>(function MapView(
  { etablissements, onSelect },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<import('leaflet').Map | null>(null)
  const clusterGroupRef = useRef<import('leaflet').MarkerClusterGroup | null>(null)
  const [mapReady, setMapReady] = useState(false)

  // Expose zoomToRegion via forwardRef
  useImperativeHandle(ref, () => ({
    zoomToRegion: (region) => {
      if (!mapRef.current) return
      if (!region) {
        mapRef.current.setView(FRANCE_CENTER, FRANCE_ZOOM)
        return
      }
      const [south, west, north, east] = region.bbox
      mapRef.current.fitBounds([[south, west], [north, east]], { padding: [20, 20] })
    },
  }))

  // Initialisation de la carte (une seule fois)
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    void (async () => {
      // Leaflet doit etre sur window.L avant que markercluster s importe
      const leafletModule = await import('leaflet')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ;(window as any).L = (leafletModule as any).default || leafletModule
      await import('leaflet.markercluster')
      // Apres les 2 imports, window.L est l instance Leaflet augmentee
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const L = (window as any).L as typeof import('leaflet')
      if (!containerRef.current || mapRef.current) return

      // Fix icones Next.js
      fixLeafletIcons(L)

      // Creer la carte
      const map = L.map(containerRef.current!, {
        center: FRANCE_CENTER,
        zoom: FRANCE_ZOOM,
        minZoom: MIN_ZOOM,
        maxZoom: MAX_ZOOM,
      })
      mapRef.current = map

      // Fond IGN avec fallback OSM
      const ignLayer = L.tileLayer(IGN_WMTS_URL, { attribution: IGN_ATTRIBUTION, maxZoom: MAX_ZOOM })
      const osmLayer = L.tileLayer(OSM_URL, { attribution: OSM_ATTRIBUTION, maxZoom: MAX_ZOOM })
      ignLayer.addTo(map)
      ignLayer.on('tileerror', () => {
        if (map.hasLayer(ignLayer)) {
          map.removeLayer(ignLayer)
          if (!map.hasLayer(osmLayer)) osmLayer.addTo(map)
        }
      })
      setMapReady(true)
    })()

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        clusterGroupRef.current = null
      }
    }
  }, [])

  // Mise a jour des marqueurs et du cluster quand etablissements change
  // mapReady est dans les deps pour se declencher apres l init asynchrone de la carte
  useEffect(() => {
    if (!mapReady || !mapRef.current) return

    void (async () => {
      // window.L est deja defini et augmente par markercluster (init effect complete)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const L = (window as any).L as typeof import('leaflet') & {
        markerClusterGroup: (opts?: unknown) => import('leaflet').MarkerClusterGroup
      }
      if (!mapRef.current) return

      // Supprimer l ancien cluster group
      if (clusterGroupRef.current) {
        mapRef.current.removeLayer(clusterGroupRef.current)
        clusterGroupRef.current = null
      }

      // Creer un nouveau cluster group avec icone coloree selon portee majoritaire
      const clusterGroup = L.markerClusterGroup({
        maxClusterRadius: 50,
        iconCreateFunction: (cluster) => {
          const markers = cluster.getAllChildMarkers()
          // Recuperer les portees depuis les options des marqueurs
          const portees = markers.map((m) => {
            const opts = m.options as { portee?: Portee }
            return opts.portee ?? 'local'
          })
          const majorite = getMajoritePortee(portees)
          const count = markers.length
          return L.divIcon({
            className: `leaflet-cluster-${majorite}`,
            html: `<span>${count}</span>`,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
          })
        },
        zoomToBoundsOnClick: true,
        spiderfyOnMaxZoom: true,
        disableClusteringAtZoom: 11,
      })

      // Ajouter les marqueurs au cluster
      const porteeLabel: Record<string, string> = {
        national: 'National',
        regional: 'Régional',
        local: 'Local',
      }
      const niveauxLabel: Record<string, string> = {
        n1: 'N1 Grand Public / DIY',
        n2: 'N2 Chantiers simples',
        n3: 'N3 Chantiers complexes',
      }

      for (const etab of etablissements) {
        const icon = createMarkerIcon(L, etab.portee)
        // Stocker la portee dans les options du marqueur pour le calcul cluster
        const marker = L.marker([etab.lat, etab.lng], {
          icon,
          // @ts-expect-error — champ custom pour le calcul de couleur cluster
          portee: etab.portee,
        })

        const niveauxStr = etab.niveaux.map((n) => niveauxLabel[n] ?? n).join(', ')
        marker.bindTooltip(
          `<strong>${etab.enseigne ?? etab.denomination}</strong><br/>` +
          `${porteeLabel[etab.portee] ?? etab.portee} · ${niveauxStr}<br/>` +
          `${etab.ville}`,
          { className: 'leaflet-tooltip-mozaic', direction: 'top', offset: [0, -8] },
        )

        if (onSelect) {
          marker.on('click', () => onSelect(etab))
        }

        clusterGroup.addLayer(marker)
      }

      mapRef.current.addLayer(clusterGroup)
      clusterGroupRef.current = clusterGroup
    })()
  }, [etablissements, onSelect, mapReady])

  return <div ref={containerRef} className={styles.map} />
})

export default MapView
