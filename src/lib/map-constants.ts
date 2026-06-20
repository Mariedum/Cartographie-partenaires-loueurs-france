/**
 * src/lib/map-constants.ts
 *
 * Constantes partagees pour la carte Leaflet.
 * Centralise les URLs et parametres de configuration.
 */

/** Centre de la France metropolitaine (WGS84) */
export const FRANCE_CENTER: [number, number] = [46.603354, 1.888334]

/** Niveau de zoom initial (France entiere) */
export const FRANCE_ZOOM = 6

/** Niveau de zoom minimum */
export const MIN_ZOOM = 5

/** Niveau de zoom maximum */
export const MAX_ZOOM = 18

/**
 * URL du fond de carte IGN Geoplateforme WMTS (Plan IGN v2)
 * Cle "essentiels" = acces public sans inscription pour certains usages.
 * Pour un deploiement production, remplacer par une cle personnelle via cartes.gouv.fr
 */
export const IGN_WMTS_URL =
  'https://wxs.ign.fr/essentiels/geoportail/wmts?' +
  'SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0' +
  '&LAYER=GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2' +
  '&STYLE=normal&FORMAT=image/png' +
  '&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}'

/** Attribution IGN (obligatoire) */
export const IGN_ATTRIBUTION =
  '&copy; <a href="https://www.ign.fr">IGN</a> — Géoplateforme'

/** URL du fond de carte OpenStreetMap (fallback) */
export const OSM_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'

/** Attribution OSM (obligatoire) */
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

/** Classes CSS pour les marqueurs Leaflet par Portee */
export const MARKER_CLASSES = {
  national: 'marker-national',
  regional: 'marker-regional',
  local: 'marker-local',
} as const

/** Taille du marqueur divIcon (px) */
export const MARKER_SIZE: [number, number] = [14, 14]

/** Ancre du marqueur (centre) */
export const MARKER_ANCHOR: [number, number] = [7, 7]
