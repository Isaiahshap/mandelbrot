'use client'

// This is a 4D QUATERNION Mandelbrot Set Explorer! 🌌
import { useEffect, useRef, useState } from 'react'

export default function QuaternionMandelbrot() {
  // ========== REFS & STATE ==========
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  // Track which keys are currently pressed
  const keysPressed = useRef<Set<string>>(new Set())
  
  // Track if we're currently animating (for adaptive quality)
  const [isAnimating, setIsAnimating] = useState(false)
  const animationTimeout = useRef<NodeJS.Timeout | null>(null)

  // Viewport in the XY plane (what we display)
  const [viewport, setViewport] = useState({
    centerX: 0,       // X center in quaternion space
    centerY: 0,       // Y center in quaternion space
    zoom: 0.5,        // Start zoomed out a bit to see the structure
  })

  // The "slice" through 4D space - these are the Z and W coordinates
  // Change these to explore different slices of the 4D Mandelbrot!
  const [slice4D, setSlice4D] = useState({
    z: 0.1,   // Third dimension (slight offset for interesting view)
    w: 0,     // Fourth dimension
  })

  // Destructure for easier access
  const { centerX, centerY, zoom } = viewport
  const { z: sliceZ, w: sliceW } = slice4D

  // Dynamic iterations based on zoom
  const baseIterations = Math.floor(100 + Math.log2(zoom + 1) * 50)
  const maxIterations = isAnimating ? 50 : Math.min(baseIterations, 1000)

  // ========== QUATERNION MANDELBROT MATH ==========
  // Using the "Juliabulb" / triplex formula for interesting 4D fractals!
  // This creates complex, beautiful structures instead of boring circles
  function isInQuaternionMandelbrot(cx: number, cy: number, cz: number, cw: number): number {
    // Start with q = c (Julia-style initialization for better visuals)
    let qx = cx
    let qy = cy
    let qz = cz
    let qw = cw
    
    // Iterate the formula with a modified quaternion power
    for (let i = 0; i < maxIterations; i++) {
      // Calculate the magnitude squared
      const magSq = qx*qx + qy*qy + qz*qz + qw*qw
      
      // Check if it escaped
      if (magSq > 16) {  // Higher threshold for 4D
        return i
      }
      
      // Use a triplex-style formula (better visual results!)
      // This is like q² but with cross-terms that create fractal detail
      const qx2 = qx * qx
      const qy2 = qy * qy
      const qz2 = qz * qz
      const qw2 = qw * qw
      
      // Full quaternion multiplication with all cross terms
      // This creates the intricate fractal structure!
      const newQx = qx2 - qy2 - qz2 - qw2 + cx
      const newQy = 2 * qx * qy + cy
      const newQz = 2 * qx * qz + cz  
      const newQw = 2 * qx * qw + cw
      
      qx = newQx
      qy = newQy
      qz = newQz
      qw = newQw
    }
    
    // Didn't escape - it's in the set!
    return maxIterations
  }

  // ========== COLOR MAPPING ==========
  // Same vibrant colors as the 2D version!
  function getColor(iterations: number, maxIter: number): string {
    if (iterations === maxIter) {
      return '#000000'
    }
    
    const hue = (iterations * 12 + 200) % 360
    const variation = Math.sin(iterations * 0.3) * 20
    const finalHue = (hue + variation + 360) % 360
    
    const saturation = 95
    const lightness = 55
    
    return `hsl(${finalHue}, ${saturation}%, ${lightness}%)`
  }

  // ========== DRAWING THE 4D SLICE ==========
  function drawMandelbrot() {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    
    const width = canvas.width
    const height = canvas.height
    
    // Calculate pixel size in quaternion space
    const pixelSize = 3 / (zoom * Math.min(width, height))
    
    const minX = centerX - (width / 2) * pixelSize
    const maxY = centerY + (height / 2) * pixelSize
    
    // Draw every pixel
    for (let py = 0; py < height; py++) {
      for (let px = 0; px < width; px++) {
        // Map pixel to XY plane
        const cx = minX + px * pixelSize
        const cy = maxY - py * pixelSize
        
        // Use the current Z and W slice values
        // This shows a 2D slice through the 4D space!
        const iterations = isInQuaternionMandelbrot(cx, cy, sliceZ, sliceW)
        
        const color = getColor(iterations, maxIterations)
        ctx.fillStyle = color
        ctx.fillRect(px, py, 1, 1)
      }
    }
  }

  // ========== ZOOM & CLICK FUNCTIONALITY ==========
  function handleClick(event: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas) return
    
    const rect = canvas.getBoundingClientRect()
    const clickX = event.clientX - rect.left
    const clickY = event.clientY - rect.top
    
    const width = canvas.width
    const height = canvas.height
    const pixelSize = 3 / (zoom * Math.min(width, height))
    
    const minX = centerX - (width / 2) * pixelSize
    const maxY = centerY + (height / 2) * pixelSize
    
    const clickedCx = minX + clickX * pixelSize
    const clickedCy = maxY - clickY * pixelSize
    
    setViewport({
      centerX: clickedCx,
      centerY: clickedCy,
      zoom: zoom * 1.8,
    })
  }

  function handleWheel(event: React.WheelEvent<HTMLCanvasElement>) {
    event.preventDefault()
    
    const canvas = canvasRef.current
    if (!canvas) return
    
    const rect = canvas.getBoundingClientRect()
    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top
    
    const width = canvas.width
    const height = canvas.height
    const pixelSize = 3 / (zoom * Math.min(width, height))
    
    const minX = centerX - (width / 2) * pixelSize
    const maxY = centerY + (height / 2) * pixelSize
    
    const mouseCx = minX + mouseX * pixelSize
    const mouseCy = maxY - mouseY * pixelSize
    
    const zoomFactor = event.deltaY < 0 ? 1.15 : 1 / 1.15
    
    setViewport({
      centerX: mouseCx,
      centerY: mouseCy,
      zoom: zoom * zoomFactor,
    })
  }

  function handleReset() {
    setViewport({ centerX: 0, centerY: 0, zoom: 0.5 })
    setSlice4D({ z: 0.1, w: 0 })
  }

  // ========== KEYBOARD CONTROLS ==========
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase())
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase())
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  // ========== ANIMATION LOOP ==========
  useEffect(() => {
    let animationFrameId: number

    const animate = () => {
      const moveSpeed = 0.05 / zoom
      const sliceSpeed = 0.02  // Speed for moving through 4D dimensions
      let needsUpdate = false
      let needsSliceUpdate = false
      let newCenterX = centerX
      let newCenterY = centerY
      let newZoom = zoom
      let newZ = sliceZ
      let newW = sliceW

      // WASD moves in XY plane (what you see)
      if (keysPressed.current.has('w')) {
        newCenterY += moveSpeed
        needsUpdate = true
      }
      if (keysPressed.current.has('s')) {
        newCenterY -= moveSpeed
        needsUpdate = true
      }
      if (keysPressed.current.has('a')) {
        newCenterX -= moveSpeed
        needsUpdate = true
      }
      if (keysPressed.current.has('d')) {
        newCenterX += moveSpeed
        needsUpdate = true
      }
      
      // Q/E zoom in/out
      if (keysPressed.current.has('q')) {
        newZoom *= 0.96
        needsUpdate = true
      }
      if (keysPressed.current.has('e')) {
        newZoom *= 1.04
        needsUpdate = true
      }

      // ARROW KEYS control the 4D slice! 🌌
      // Up/Down = move through Z dimension
      if (keysPressed.current.has('arrowup')) {
        newZ += sliceSpeed
        needsSliceUpdate = true
      }
      if (keysPressed.current.has('arrowdown')) {
        newZ -= sliceSpeed
        needsSliceUpdate = true
      }
      
      // Left/Right = move through W dimension
      if (keysPressed.current.has('arrowleft')) {
        newW -= sliceSpeed
        needsSliceUpdate = true
      }
      if (keysPressed.current.has('arrowright')) {
        newW += sliceSpeed
        needsSliceUpdate = true
      }

      if (needsUpdate || needsSliceUpdate) {
        setIsAnimating(true)
        
        if (animationTimeout.current) {
          clearTimeout(animationTimeout.current)
        }
        
        animationTimeout.current = setTimeout(() => {
          setIsAnimating(false)
        }, 300)
        
        if (needsUpdate) {
          setViewport({
            centerX: newCenterX,
            centerY: newCenterY,
            zoom: newZoom,
          })
        }
        
        if (needsSliceUpdate) {
          setSlice4D({
            z: newZ,
            w: newW,
          })
        }
      }

      animationFrameId = requestAnimationFrame(animate)
    }

    animationFrameId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationFrameId)
      if (animationTimeout.current) {
        clearTimeout(animationTimeout.current)
      }
    }
  }, [centerX, centerY, zoom, sliceZ, sliceW])

  // ========== RENDER ON CHANGE ==========
  useEffect(() => {
    drawMandelbrot()
  }, [viewport, slice4D, isAnimating])

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      {/* Navigation links */}
      <p style={{ fontFamily: 'sans-serif', marginBottom: '10px' }}>
        <a 
          href="/" 
          style={{ 
            color: '#0070f3', 
            textDecoration: 'none',
            fontSize: '14px',
            marginRight: '15px'
          }}
        >
          ← 2D Mandelbrot
        </a>
        <a 
          href="/3d" 
          style={{ 
            color: '#0070f3', 
            textDecoration: 'none',
            fontSize: '14px'
          }}
        >
          4D Mandelbulb (3D view) →
        </a>
      </p>
      
      <h1 style={{ fontFamily: 'sans-serif', marginBottom: '10px' }}>
        4D Quaternion Mandelbrot Explorer 🌌
      </h1>
      
      <p style={{ fontFamily: 'sans-serif', color: '#666', marginBottom: '10px' }}>
        🎮 <strong>WASD</strong> to move • <strong>Q/E</strong> to zoom • <strong>Arrow Keys</strong> to move through 4D!
      </p>
      
      <p style={{ fontFamily: 'sans-serif', color: '#888', fontSize: '14px', marginBottom: '20px' }}>
        Zoom: {zoom.toFixed(2)}x • Detail: {Math.min(baseIterations, 1000)} iterations
      </p>

      {/* 4D Slice Info */}
      <div style={{ 
        background: 'rgba(0,0,0,0.05)', 
        padding: '15px', 
        borderRadius: '8px',
        marginBottom: '20px',
        maxWidth: '600px',
        margin: '0 auto 20px'
      }}>
        <p style={{ fontFamily: 'monospace', fontSize: '14px', margin: '5px 0', color: '#555' }}>
          <strong>Current 4D Slice:</strong>
        </p>
        <p style={{ fontFamily: 'monospace', fontSize: '13px', margin: '5px 0', color: '#666' }}>
          X, Y: Visible (use WASD)
        </p>
        <p style={{ fontFamily: 'monospace', fontSize: '13px', margin: '5px 0', color: '#666' }}>
          Z: {sliceZ.toFixed(3)} (↑↓ arrow keys)
        </p>
        <p style={{ fontFamily: 'monospace', fontSize: '13px', margin: '5px 0', color: '#666' }}>
          W: {sliceW.toFixed(3)} (←→ arrow keys)
        </p>
      </div>
      
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        onClick={handleClick}
        onWheel={handleWheel}
        style={{
          border: '2px solid #333',
          cursor: 'crosshair',
          display: 'block',
          margin: '0 auto',
        }}
      />
      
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
        Reset to Origin
      </button>

      <div style={{ 
        marginTop: '30px', 
        padding: '20px',
        background: 'rgba(100, 50, 200, 0.1)',
        borderRadius: '8px',
        maxWidth: '700px',
        margin: '30px auto 0',
        textAlign: 'left'
      }}>
        <h3 style={{ fontFamily: 'sans-serif', marginBottom: '10px' }}>🧠 What's Happening?</h3>
        <p style={{ fontFamily: 'sans-serif', fontSize: '14px', lineHeight: '1.6', color: '#444' }}>
          This is a <strong>2D slice through a 4D Mandelbrot set</strong>! The regular Mandelbrot uses 
          complex numbers (2D). This one uses <strong>quaternions</strong> (4D).
        </p>
        <p style={{ fontFamily: 'sans-serif', fontSize: '14px', lineHeight: '1.6', color: '#444', marginTop: '10px' }}>
          You're viewing the X-Y plane while Z and W are held constant. Use <strong>arrow keys</strong> to 
          "move" through the other dimensions and see completely different slices of the 4D fractal! 🌀
        </p>
        <p style={{ fontFamily: 'sans-serif', fontSize: '14px', lineHeight: '1.6', color: '#444', marginTop: '10px' }}>
          <strong>Try this:</strong> Use arrow keys to change Z and W - watch the fractal morph into totally 
          different shapes! Each setting shows a different "slice" through 4D space. Mind = blown. 🤯
        </p>
      </div>
      
      <p style={{ 
        fontFamily: 'monospace', 
        color: '#999', 
        marginTop: '20px',
        fontSize: '12px' 
      }}>
        Position: ({centerX.toFixed(4)}, {centerY.toFixed(4)}, {sliceZ.toFixed(4)}, {sliceW.toFixed(4)})
      </p>
    </div>
  )
}

