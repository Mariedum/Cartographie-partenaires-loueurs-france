'use client'

/**
 * src/hooks/useMapData.ts
 *
 * Charge public/data/loueurs.json au montage du composant.
 * Retourne { data, loading, error }.
 */

import { useState, useEffect } from 'react'
import type { DataFile } from '@/types/loueur'

export interface UseMapDataResult {
  data: DataFile | null
  loading: boolean
  error: string | null
}

export function useMapData(): UseMapDataResult {
  const [data, setData] = useState<DataFile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const res = await fetch('/data/loueurs.json')
        if (!res.ok) {
          throw new Error(`Erreur de chargement des donnees (HTTP ${res.status})`)
        }
        const json = (await res.json()) as DataFile
        if (!cancelled) {
          setData(json)
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Erreur inconnue lors du chargement des donnees',
          )
          setLoading(false)
        }
      }
    }

    void load()
    return () => { cancelled = true }
  }, [])

  return { data, loading, error }
}
