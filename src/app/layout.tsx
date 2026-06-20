import type { Metadata } from 'next'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import '@mozaic-ds/react/lib/index.css'
import './globals.css'

export const metadata: Metadata = {
  title: 'Cartographie des loueurs de materiel — Leroy Merlin',
  description: 'Outil interne de cartographie des loueurs de materiel NAF 77.29Z et 77.32Z en France metropolitaine',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body>
        <NuqsAdapter>{children}</NuqsAdapter>
      </body>
    </html>
  )
}
