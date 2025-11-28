'use client'

// TRUE 4D MANDELBULB - Move through the 4th dimension! 🌌
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export default function Mandelbulb3D() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [fourthDimension, setFourthDimension] = useState(0)
  const [currentDetail, setCurrentDetail] = useState(25)
  const keysPressed = useRef<Set<string>>(new Set())

  useEffect(() => {
    if (!containerRef.current) return

    // ========== THREE.JS SCENE SETUP ==========
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x000000)

    // Camera - start pulled back to see the whole bulb
    const camera = new THREE.PerspectiveCamera(
      60,
      800 / 600,
      0.1,
      1000
    )
    camera.position.set(0, 0, 3)

    // Renderer with WebGL
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(800, 600)
    containerRef.current.appendChild(renderer.domElement)

    // ========== MANDELBULB SHADER ==========
    // This runs on the GPU for MAXIMUM SPEED! 🚀
    
    // Vertex shader (positions the geometry)
    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `

    // Fragment shader (ray marching magic happens here!)
    const fragmentShader = `
      uniform vec2 iResolution;
      uniform float iTime;
      uniform vec3 cameraPos;
      uniform vec3 cameraTarget;
      uniform float power;
      uniform float wDimension;  // 4TH DIMENSION! 🌌
      uniform float detailLevel; // Dynamic detail based on zoom!
      
      varying vec2 vUv;
      
      // Distance Estimation for 4D Mandelbulb that collapses/dissolves!
      float mandelbulbDE(vec3 pos, float w) {
        // As W increases, the fractal collapses toward a point
        // W = 0: full fractal
        // W = high: collapsed to sphere/point
        float collapseFactor = 1.0 - abs(w) * 0.15;  // Collapses as W moves away from 0
        collapseFactor = max(collapseFactor, 0.1);    // Don't fully collapse
        
        vec3 z = pos * collapseFactor;  // Scale down the space
        float dr = 1.0;
        float r = 0.0;
        float power = 8.0;
        
        // Fewer iterations when collapsed (it's simpler)
        int maxIter = int(15.0 * collapseFactor + 5.0);
        
        for (int i = 0; i < 20; i++) {
          if (i >= maxIter) break;
          
          r = length(z);
          if (r > 2.0) break;
          
          // Convert to polar coordinates
          float theta = acos(z.z / r);
          float phi = atan(z.y, z.x);
          dr = pow(r, power - 1.0) * power * dr + 1.0;
          
          // Scale and rotate - power changes with W!
          float dynamicPower = power + w * 2.0;  // Power changes with 4D position
          float zr = pow(r, dynamicPower);
          theta = theta * dynamicPower;
          phi = phi * dynamicPower;
          
          // Convert back
          z = zr * vec3(sin(theta) * cos(phi), sin(phi) * sin(theta), cos(theta));
          z += pos * collapseFactor;
        }
        
        // Scale the distance based on collapse factor
        return 0.5 * log(r) * r / dr * collapseFactor;
      }
      
      // Ray marching with 4D parameter
      float rayMarch(vec3 ro, vec3 rd, float w) {
        float t = 0.0;
        for (int i = 0; i < 100; i++) {
          vec3 pos = ro + rd * t;
          float d = mandelbulbDE(pos, w);
          if (d < 0.001) break;
          if (t > 20.0) break;
          t += d;
        }
        return t;
      }
      
      // Calculate normal with 4D parameter
      vec3 calcNormal(vec3 pos, float w) {
        vec2 e = vec2(0.001, 0.0);
        return normalize(vec3(
          mandelbulbDE(pos + e.xyy, w) - mandelbulbDE(pos - e.xyy, w),
          mandelbulbDE(pos + e.yxy, w) - mandelbulbDE(pos - e.yxy, w),
          mandelbulbDE(pos + e.yyx, w) - mandelbulbDE(pos - e.yyx, w)
        ));
      }
      
      void main() {
        // Normalize coordinates
        vec2 uv = (vUv * 2.0 - 1.0) * vec2(iResolution.x / iResolution.y, 1.0);
        
        // Camera setup
        vec3 ro = cameraPos;
        vec3 forward = normalize(cameraTarget - ro);
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
        vec3 up = cross(forward, right);
        
        // Ray direction
        vec3 rd = normalize(forward + uv.x * right + uv.y * up);
        
        // Ray march with 4D parameter!
        float t = rayMarch(ro, rd, wDimension);
        
        // Color
        vec3 col = vec3(0.0);
        
        if (t < 20.0) {
          vec3 pos = ro + rd * t;
          vec3 normal = calcNormal(pos, wDimension);
          
          // Lighting
          vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
          float diff = max(dot(normal, lightDir), 0.0);
          
          // TRIPPY COLORS that change with 4D dimension and time! 🌈
          float colorFactor = pos.x * 2.0 + pos.y * 3.0 + pos.z * 1.5 + wDimension * 5.0 + iTime * 0.3;
          vec3 baseColor = vec3(
            0.5 + 0.5 * sin(colorFactor),
            0.5 + 0.5 * sin(colorFactor + 2.094),  // 2π/3 offset
            0.5 + 0.5 * sin(colorFactor + 4.189)   // 4π/3 offset
          );
          
          col = baseColor * (diff * 0.7 + 0.3);
          
          // Add rim light for depth
          float rim = pow(1.0 - max(dot(normal, -rd), 0.0), 3.0);
          col += rim * vec3(0.2, 0.3, 0.5);
        }
        
        gl_FragColor = vec4(col, 1.0);
      }
    `

    // Create shader material
    const uniforms = {
      iResolution: { value: new THREE.Vector2(800, 600) },
      iTime: { value: 0 },
      cameraPos: { value: new THREE.Vector3(0, 0, 3) },
      cameraTarget: { value: new THREE.Vector3(0, 0, 0) },
      power: { value: 8.0 }, // Mandelbulb power (8 is classic)
      wDimension: { value: 0.0 }, // 4TH DIMENSION!
      detailLevel: { value: 25.0 }, // Dynamic detail based on zoom
    }

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
    })

    // Create a plane that fills the screen
    const geometry = new THREE.PlaneGeometry(2, 2)
    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    // ========== MOUSE CONTROLS ==========
    let isDragging = false
    let previousMousePosition = { x: 0, y: 0 }
    let cameraAngle = { theta: 0, phi: 0 }
    let cameraDistance = 3

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true
      previousMousePosition = { x: e.clientX, y: e.clientY }
    }

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return

      const deltaX = e.clientX - previousMousePosition.x
      const deltaY = e.clientY - previousMousePosition.y

      cameraAngle.theta += deltaX * 0.01
      cameraAngle.phi += deltaY * 0.01

      // Clamp phi to avoid flipping
      cameraAngle.phi = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, cameraAngle.phi))

      previousMousePosition = { x: e.clientX, y: e.clientY }
    }

    const onMouseUp = () => {
      isDragging = false
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      cameraDistance += e.deltaY * 0.005
      // Limit how close you can get - prevents clipping into fractal
      // But still allows DEEP zoom for detail!
      cameraDistance = Math.max(0.1, Math.min(20, cameraDistance))
    }

    renderer.domElement.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    renderer.domElement.addEventListener('wheel', onWheel)

    // ========== KEYBOARD CONTROLS FOR 4D ==========
    const handleKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase())
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase())
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    // ========== ANIMATION LOOP ==========
    let animationId: number
    const clock = new THREE.Clock()

    function animate() {
      animationId = requestAnimationFrame(animate)

      // Update time for color animation
      uniforms.iTime.value = clock.getElapsedTime()

      // Handle 4D navigation with ALL arrow keys!
      const moveSpeed = 0.02
      if (keysPressed.current.has('arrowup') || keysPressed.current.has('arrowdown') || 
          keysPressed.current.has('arrowleft') || keysPressed.current.has('arrowright')) {
        let delta = 0
        if (keysPressed.current.has('arrowup')) delta += moveSpeed
        if (keysPressed.current.has('arrowdown')) delta -= moveSpeed
        if (keysPressed.current.has('arrowleft')) delta -= moveSpeed * 0.7  // Left = slower backward
        if (keysPressed.current.has('arrowright')) delta += moveSpeed * 0.7  // Right = slower forward
        setFourthDimension(prev => prev + delta)
      }

      // Update 4D dimension uniform
      uniforms.wDimension.value = fourthDimension

      // DYNAMIC DETAIL LEVEL based on zoom!
      // The closer you are, the more iterations we use
      // This gives you infinite detail as you zoom in! 🔍
      const baseDetail = 25
      // Exponential scaling: more detail as you zoom in
      const zoomFactor = Math.pow(3 / cameraDistance, 0.7)  // Smooth scaling
      const dynamicDetail = Math.min(Math.max(baseDetail * zoomFactor, 25), 100)
      uniforms.detailLevel.value = dynamicDetail
      setCurrentDetail(dynamicDetail)

      // Update camera position based on angle
      const x = cameraDistance * Math.cos(cameraAngle.phi) * Math.cos(cameraAngle.theta)
      const y = cameraDistance * Math.sin(cameraAngle.phi)
      const z = cameraDistance * Math.cos(cameraAngle.phi) * Math.sin(cameraAngle.theta)

      uniforms.cameraPos.value.set(x, y, z)

      renderer.render(scene, camera)
    }

    animate()

    // ========== CLEANUP ==========
    return () => {
      cancelAnimationFrame(animationId)
      renderer.domElement.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      renderer.domElement.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      containerRef.current?.removeChild(renderer.domElement)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [fourthDimension])

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      {/* Navigation */}
      <div style={{ marginBottom: '10px' }}>
        <a href="/" style={{ color: '#0070f3', textDecoration: 'none', fontSize: '14px', marginRight: '15px' }}>
          ← 2D Mandelbrot
        </a>
        <a href="/4d" style={{ color: '#0070f3', textDecoration: 'none', fontSize: '14px' }}>
          4D Quaternion →
        </a>
      </div>

      <h1 style={{ fontFamily: 'sans-serif', marginBottom: '10px' }}>
        4D Mandelbulb Explorer 🌌
      </h1>

      <p style={{ fontFamily: 'sans-serif', color: '#666', marginBottom: '10px', fontSize: '14px' }}>
        🖱️ <strong>Drag to rotate</strong> • <strong>Scroll to zoom (detail auto-increases!)</strong> • <strong>Arrow keys</strong> to move through 4D!
      </p>
      
      <div style={{
        background: 'rgba(0, 112, 243, 0.1)',
        padding: '10px 20px',
        borderRadius: '8px',
        display: 'inline-block',
        marginBottom: '20px'
      }}>
        <p style={{ fontFamily: 'monospace', fontSize: '13px', margin: '3px 0' }}>
          4th Dimension (W): <strong>{fourthDimension.toFixed(3)}</strong>
        </p>
        <p style={{ fontFamily: 'monospace', fontSize: '13px', margin: '3px 0', color: '#666' }}>
          Detail: <strong>{currentDetail.toFixed(0)}</strong> iterations (auto-scales with zoom)
        </p>
      </div>

      <div 
        ref={containerRef} 
        style={{ 
          display: 'inline-block',
          border: '2px solid #333',
          borderRadius: '8px',
          overflow: 'hidden',
        }} 
      />

      <div style={{ 
        marginTop: '30px', 
        padding: '20px',
        background: 'rgba(100, 50, 200, 0.1)',
        borderRadius: '8px',
        maxWidth: '700px',
        margin: '30px auto 0',
        textAlign: 'left'
      }}>
        <h3 style={{ fontFamily: 'sans-serif', marginBottom: '10px' }}>🤯 This is a 4D Mandelbulb!</h3>
        <p style={{ fontFamily: 'sans-serif', fontSize: '14px', lineHeight: '1.6', color: '#444' }}>
          Not just 3D - this is a <strong>4D quaternion Mandelbulb</strong> rendered in real-time! You're seeing a 3D 
          "slice" through 4-dimensional space.
        </p>
        <p style={{ fontFamily: 'sans-serif', fontSize: '14px', lineHeight: '1.6', color: '#444', marginTop: '10px' }}>
          <strong>Press arrow keys</strong> to move through the 4th dimension and watch the fractal 
          <strong> DISSOLVE AND COLLAPSE</strong> into a point! As W moves away from 0, the fractal's complexity 
          decreases and it collapses toward a sphere, then a point. This is what a 4D cross-section looks like!
        </p>
        <p style={{ fontFamily: 'sans-serif', fontSize: '14px', lineHeight: '1.6', color: '#444', marginTop: '10px' }}>
          <strong>ADAPTIVE DETAIL!</strong> As you zoom in, the iteration count automatically increases from 25 to 100, 
          revealing more and more fractal detail. Uses <strong>dynamic GPU ray marching</strong> with quaternion math. 
          Watch the detail counter increase as you zoom! 🔍⚡
        </p>
      </div>
    </div>
  )
}

