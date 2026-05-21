import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import SiteHeader from '@/components/layout/SiteHeader'
import './globals.css'

export const metadata: Metadata = {
  title: 'Музичні групи | Next.js лабораторна',
  description: 'CRUD-додаток для 7 варіанту «Музична група».'
}

type RootLayoutProps = {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="uk">
      <body>
        <SiteHeader />
        <main className="page-shell">{children}</main>
      </body>
    </html>
  )
}
