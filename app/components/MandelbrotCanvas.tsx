'use client'

// This tells Next.js this component runs in the browser (needs user interaction)
import { useEffect, useRef, useState } from 'react'

export default function MandelbrotCanvas() {
  // ========== REFS & STATE ==========
  // useRef lets us access the actual <canvas> HTML element
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  // useState stores values that can change and update the UI
  // This tracks where we're looking in the complex plane
  const [viewport, setViewport] = useState({
    centerX: -0.5,    // Start centered on the interesting part of the set
    centerY: 0,       // Middle of the imaginary axis
    zoom: 1,          // 1 = default view, 2 = zoomed in 2x, etc.
  })

  // Track which keys are currently pressed
  const keysPressed = useRef<Set<string>>(new Set())
  
  // Track if we're currently animating (for adaptive quality)
  const [isAnimating, setIsAnimating] = useState(false)
  const animationTimeout = useRef<NodeJS.Timeout | null>(null)

  // Destructure viewport for easier access
  const { centerX, centerY, zoom } = viewport

  // How many times we test the formula before giving up
  // DYNAMIC ITERATIONS: More iterations as you zoom deeper!
  // This lets you zoom infinitely deep and still see detail
  const baseIterations = Math.floor(100 + Math.log2(zoom + 1) * 50)
  
  // Use LOWER iterations while moving for smooth animation
  // Use HIGHER iterations when stopped for beautiful detail
  const maxIterations = isAnimating ? 50 : Math.min(baseIterations, 1000)

  // ========== MANDELBROT MATH FUNCTION ==========
  // This is the HEART of the Mandelbrot set!
  // It checks if a point (cx, cy) is in the set
  function isInMandelbrotSet(cx: number, cy: number): number {
    // cx = real part of complex number c
    // cy = imaginary part of complex number c
    // We're testing if c is in the Mandelbrot set
    
    // Start with z = 0 (z is another complex number)
    let zx = 0  // Real part of z
    let zy = 0  // Imaginary part of z
    
    // Try the formula z = z² + c many times
    // (maxIterations is defined at the top of the component)
    for (let i = 0; i < maxIterations; i++) {
      // Calculate z² (squaring a complex number)
      // Formula: (a + bi)² = (a² - b²) + (2ab)i
      const zx2 = zx * zx       // Real part squared
      const zy2 = zy * zy       // Imaginary part squared
      
      // Check if z "escaped" to infinity
      // If zx² + zy² > 4, it will definitely escape
      if (zx2 + zy2 > 4) {
        // Return how many iterations it took to escape
        // This number determines the color!
        return i
      }
      
      // Calculate new z = z² + c
      const newZx = zx2 - zy2 + cx     // Real part of z² + c
      const newZy = 2 * zx * zy + cy   // Imaginary part of z² + c
      
      // Update z for next iteration
      zx = newZx
      zy = newZy
    }
    
    // If we got here, the point didn't escape
    // It's probably in the Mandelbrot set!
    // Return maxIterations to color it black
    return maxIterations
  }

  // ========== COLOR MAPPING ==========
  // Turn iteration count into VIBRANT colors perfect for LinkedIn! 🌈✨
  function getColor(iterations: number, maxIter: number): string {
    // If it's in the set (hit max iterations), color it deep black
    if (iterations === maxIter) {
      return '#000000'
    }
    
    // VIBRANT PROFESSIONAL COLOR SCHEME
    // Fast, bold color bands that pop on social media!
    
    // Create bold, eye-catching colors with high contrast
    const hue = (iterations * 12 + 200) % 360  // Start from blue/purple (professional!)
    
    // Add variation for visual interest
    const variation = Math.sin(iterations * 0.3) * 20
    const finalHue = (hue + variation + 360) % 360
    
    // Maximum vibrancy - perfect for social media!
    const saturation = 95  // Super saturated = eye-catching
    const lightness = 55   // Bright but not washed out
    
    return `hsl(${finalHue}, ${saturation}%, ${lightness}%)`
  }

  // ========== DRAWING THE MANDELBROT SET ==========
  function drawMandelbrot() {
    // Get the canvas element from the ref
    const canvas = canvasRef.current
    if (!canvas) return  // If canvas doesn't exist yet, stop
    
    // Get the "context" - this is what we use to draw
    const ctx = canvas.getContext('2d')
    if (!ctx) return  // If we can't draw, stop
    
    // Get canvas size in pixels
    const width = canvas.width
    const height = canvas.height
    
    // Calculate how much of the complex plane each pixel represents
    // As zoom increases, each pixel represents less space (we see more detail)
    const pixelSize = 3 / (zoom * Math.min(width, height))
    
    // Calculate the bounds of what we can see
    // This maps screen coordinates to complex plane coordinates
    const minX = centerX - (width / 2) * pixelSize   // Left edge
    const maxY = centerY + (height / 2) * pixelSize  // Top edge
    
    // Loop through every pixel on the canvas
    for (let py = 0; py < height; py++) {           // py = pixel y position
      for (let px = 0; px < width; px++) {          // px = pixel x position
        
        // Convert pixel coordinates to complex plane coordinates
        // px, py are screen coordinates (0 to width/height)
        // cx, cy are complex plane coordinates (real + imaginary)
        const cx = minX + px * pixelSize            // Real part of c
        const cy = maxY - py * pixelSize            // Imaginary part of c
        
        // Check if this point is in the Mandelbrot set
        const iterations = isInMandelbrotSet(cx, cy)
        
        // Get the color for this iteration count
        const color = getColor(iterations, maxIterations)
        
        // Set the pixel color
        ctx.fillStyle = color
        // fillRect draws a 1x1 rectangle (a single pixel)
        ctx.fillRect(px, py, 1, 1)
      }
    }
  }

  // ========== ZOOM FUNCTIONALITY ==========
  function handleClick(event: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas) return
    
    // Get where the user clicked on the canvas
    const rect = canvas.getBoundingClientRect()  // Canvas position on screen
    const clickX = event.clientX - rect.left     // X position of click
    const clickY = event.clientY - rect.top      // Y position of click
    
    // Convert click position to complex plane coordinates
    const width = canvas.width
    const height = canvas.height
    const pixelSize = 3 / (zoom * Math.min(width, height))
    
    const minX = centerX - (width / 2) * pixelSize
    const maxY = centerY + (height / 2) * pixelSize
    
    const clickedCx = minX + clickX * pixelSize
    const clickedCy = maxY - clickY * pixelSize
    
    // Zoom in by 1.8x and center on the clicked point
    // Smoother than 2x - more gradual zooming!
    setViewport({
      centerX: clickedCx,
      centerY: clickedCy,
      zoom: zoom * 1.8,  // Zoom factor (1.8 = smooth, 2 = faster)
    })
  }

  // ========== MOUSE WHEEL ZOOM ==========
  // This lets you zoom with the scroll wheel for even smoother control!
  function handleWheel(event: React.WheelEvent<HTMLCanvasElement>) {
    event.preventDefault()  // Stop the page from scrolling
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    // Get mouse position on canvas
    const rect = canvas.getBoundingClientRect()
    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top
    
    // Convert to complex plane coordinates
    const width = canvas.width
    const height = canvas.height
    const pixelSize = 3 / (zoom * Math.min(width, height))
    
    const minX = centerX - (width / 2) * pixelSize
    const maxY = centerY + (height / 2) * pixelSize
    
    const mouseCx = minX + mouseX * pixelSize
    const mouseCy = maxY - mouseY * pixelSize
    
    // Determine zoom direction and factor
    // Scroll down = zoom out, scroll up = zoom in
    // Small increments (1.1) make it very smooth!
    const zoomFactor = event.deltaY < 0 ? 1.15 : 1 / 1.15
    
    // Apply the zoom centered on mouse position
    setViewport({
      centerX: mouseCx,
      centerY: mouseCy,
      zoom: zoom * zoomFactor,
    })
  }

  // ========== RESET BUTTON ==========
  function handleReset() {
    // Go back to the starting view
    setViewport({
      centerX: -0.5,
      centerY: 0,
      zoom: 1,
    })
  }

  // ========== WASD KEYBOARD CONTROLS ==========
  // Set up keyboard event listeners for smooth WASD navigation
  useEffect(() => {
    // When a key is pressed down, add it to our set
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase())
    }

    // When a key is released, remove it from our set
    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase())
    }

    // Listen for keyboard events on the whole window
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    // Cleanup: remove listeners when component unmounts
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  // ========== SMOOTH ANIMATION LOOP ==========
  // This runs continuously to create smooth movement
  useEffect(() => {
    let animationFrameId: number

    const animate = () => {
      // Check which keys are pressed and move accordingly
      const moveSpeed = 0.05 / zoom  // Move slower when zoomed in
      let needsUpdate = false
      let newCenterX = centerX
      let newCenterY = centerY
      let newZoom = zoom

      // W = move up (increase Y in complex plane)
      if (keysPressed.current.has('w')) {
        newCenterY += moveSpeed
        needsUpdate = true
      }
      // S = move down (decrease Y in complex plane)
      if (keysPressed.current.has('s')) {
        newCenterY -= moveSpeed
        needsUpdate = true
      }
      // A = move left (decrease X in complex plane)
      if (keysPressed.current.has('a')) {
        newCenterX -= moveSpeed
        needsUpdate = true
      }
      // D = move right (increase X in complex plane)
      if (keysPressed.current.has('d')) {
        newCenterX += moveSpeed
        needsUpdate = true
      }
      // Q = zoom out (smooth and continuous)
      if (keysPressed.current.has('q')) {
        newZoom *= 0.96  // Zoom out - runs every frame at 60fps for smoothness
        needsUpdate = true
      }
      // E = zoom in (smooth and continuous)
      if (keysPressed.current.has('e')) {
        newZoom *= 1.04  // Zoom in faster but still smooth - 60fps animation!
        needsUpdate = true
      }

      // Update viewport if any keys were pressed
      if (needsUpdate) {
        // Mark as animating (for low-detail rendering)
        setIsAnimating(true)
        
        // Clear previous timeout
        if (animationTimeout.current) {
          clearTimeout(animationTimeout.current)
        }
        
        // Set a timeout to mark as not animating after 300ms of no updates
        // This will trigger high-detail re-render when you stop moving
        animationTimeout.current = setTimeout(() => {
          setIsAnimating(false)
        }, 300)
        
        setViewport({
          centerX: newCenterX,
          centerY: newCenterY,
          zoom: newZoom,
        })
      }

      // Keep the animation loop running
      animationFrameId = requestAnimationFrame(animate)
    }

    // Start the animation loop
    animationFrameId = requestAnimationFrame(animate)

    // Cleanup: stop animation when component unmounts
    return () => {
      cancelAnimationFrame(animationFrameId)
      if (animationTimeout.current) {
        clearTimeout(animationTimeout.current)
      }
    }
  }, [centerX, centerY, zoom])  // Re-create loop when viewport changes

  // ========== RENDER ON LOAD & VIEWPORT CHANGE ==========
  // useEffect runs code when the component loads or when values change
  useEffect(() => {
    drawMandelbrot()  // Draw the set whenever viewport or quality changes
  }, [viewport, isAnimating])  // Re-run when viewport or animation state changes

  // ========== RETURN THE UI ==========
  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      {/* Title */}
      <h1 style={{ fontFamily: 'sans-serif', marginBottom: '10px' }}>
        Mandelbrot Set Explorer
      </h1>
      
      {/* Links to other versions */}
      <p style={{ fontFamily: 'sans-serif', marginBottom: '10px' }}>
        <a 
          href="/3d" 
          style={{ 
            color: '#0070f3', 
            textDecoration: 'none',
            fontWeight: 'bold',
            fontSize: '14px',
            marginRight: '20px'
          }}
        >
          🔥 Try the 4D Mandelbulb (3D view)
        </a>
        <a 
          href="/4d" 
          style={{ 
            color: '#0070f3', 
            textDecoration: 'none',
            fontWeight: 'bold',
            fontSize: '14px'
          }}
        >
          🌌 Try the 4D Quaternion (2D slices)
        </a>
      </p>
      
      {/* Info text */}
      <p style={{ fontFamily: 'sans-serif', color: '#666', marginBottom: '10px' }}>
        🎮 <strong>WASD</strong> to move • <strong>Q/E</strong> to zoom • Click or scroll wheel
      </p>
      
      {/* Current position info */}
      <p style={{ fontFamily: 'sans-serif', color: '#888', fontSize: '14px', marginBottom: '20px' }}>
        Zoom: {zoom.toFixed(2)}x • Detail: {Math.min(baseIterations, 1000)} iterations
      </p>
      
      {/* The actual canvas element - this is where we draw! */}
      <canvas
        ref={canvasRef}           // Connect this to our canvasRef
        width={800}               // Canvas width in pixels
        height={600}              // Canvas height in pixels
        onClick={handleClick}     // Zoom when clicked
        onWheel={handleWheel}     // Zoom with mouse wheel
        style={{
          border: '2px solid #333',
          cursor: 'crosshair',    // Show crosshair cursor
          display: 'block',       // Make it a block element
          margin: '0 auto',       // Center it
        }}
      />
      
      {/* Reset button */}
      <button
        onClick={handleReset}
        style={{
          marginTop: '20px',
          padding: '12px 24px',
          fontSize: '16px',
          fontFamily: 'sans-serif',
          backgroundColor: '#0070f3',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
        }}
      >
        Reset View
      </button>
      
      {/* Info about current position */}
      <p style={{ 
        fontFamily: 'monospace', 
        color: '#999', 
        marginTop: '20px',
        fontSize: '12px' 
      }}>
        Center: {centerX.toFixed(6)} + {centerY.toFixed(6)}i
      </p>
    </div>
  )
}

