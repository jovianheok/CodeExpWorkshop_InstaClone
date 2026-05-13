import type { Metadata } from 'next'
import './globals.css'
import NavBar from './nav-bar'

export const metadata: Metadata = {
  title: 'Instaclone',
  description: 'A mini Instagram clone',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900">
        <NavBar />
        <main>{children}</main>
      </body>
    </html>
  )
}
