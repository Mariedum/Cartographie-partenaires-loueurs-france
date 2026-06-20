/**
 * src/lib/leaflet-config.ts
 *
 * Configuration Leaflet pour Next.js :
 * - Fix du bug d icones casse par le bundler (delete _getIconUrl)
 * - Factory de marqueurs divIcon codes par Portee
 *
 * IMPORTANT : ce fichier ne doit etre importe que cote client
 * (dans un composant avec 'use client' ou via dynamic ssr:false)
 */

import type { Portee } from '@/types/loueur'
import { MARKER_CLASSES, MARKER_SIZE, MARKER_ANCHOR } from './map-constants'

/**
 * Corrige le bug d icones Leaflet dans Next.js.
 * Le bundler casse le chemin par defaut de _getIconUrl.
 * Doit etre appele UNE SEULE FOIS au montage de la carte.
 */
export function fixLeafletIcons(L: typeof import('leaflet')): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  delete (L.Icon.Default.prototype as any)._getIconUrl

  L.Icon.Default.mergeOptions({
    iconRetinaUrl: '/leaflet/marker-icon-2x.png',
    iconUrl: '/leaflet/marker-icon.png',
    shadowUrl: '/leaflet/marker-shadow.png',
  })
}

/**
 * Cree un marqueur Leaflet divIcon colore selon la Portee.
 * La couleur est definie via CSS (classes marker-national/regional/local).
 */
export function createMarkerIcon(
  L: typeof import('leaflet'),
  portee: Portee,
): L.DivIcon {
  return L.divIcon({
    className: MARKER_CLASSES[portee],
    iconSize: MARKER_SIZE,
    iconAnchor: MARKER_ANCHOR,
    html: '', // Cercle CSS pur, pas de contenu HTML
  })
}
