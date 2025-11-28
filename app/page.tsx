// This is the main page of our app
// When you visit the website, this is what loads first

import MandelbrotCanvas from './components/MandelbrotCanvas'

export default function Home() {
  // Just return our Mandelbrot component!
  return (
    <main>
      <MandelbrotCanvas />
    </main>
  )
}

