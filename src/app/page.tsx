'use client'

/**
 * src/app/page.tsx
 *
 * Page principale — layout 3 zones.
 * Suspense requis par useSearchParams (nuqs) lors du prerendering Next.js.
 */

import { Suspense } from 'react'
import { Loader } from '@mozaic-ds/react'
import HomePageContent from './HomePageContent'
import styles from './page.module.css'

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className={styles.suspenseFallback}>
          <Loader size="l" theme="primary" />
        </div>
      }
    >
      <HomePageContent />
    </Suspense>
  )
}
