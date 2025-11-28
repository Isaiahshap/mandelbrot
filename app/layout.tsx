// This is the layout that wraps every page
// It sets up the HTML structure and global styles

import type { Metadata } from 'next'
import './globals.css'

// Metadata shows up in browser tabs and search results
export const metadata: Metadata = {
  title: 'Mandelbrot Set Explorer',
  description: 'Interactive Mandelbrot set visualization with zoom',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

