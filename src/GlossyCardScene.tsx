import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as QRCode from 'qrcode'

const CARD_WIDTH = 3.2
const CARD_HEIGHT = 5.1
const CARD_DEPTH = 0.16
const CARD_SCALE = 1.12
const LANYARD_RISE = 5.1
const CARD_VISUAL_HEIGHT = CARD_HEIGHT + LANYARD_RISE
const CARD_VERTICAL_OFFSET = 0

function createCardTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1480
  canvas.height = 2360

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the identity card texture.')
  context.scale(2, 2)

  const background = context.createLinearGradient(0, 0, 740, 1180)
  background.addColorStop(0, '#32230f')
  background.addColorStop(0.48, '#17120b')
  background.addColorStop(1, '#080706')
  context.fillStyle = background
  context.fillRect(0, 0, 740, 1180)

  const sheen = context.createLinearGradient(0, 0, 740, 900)
  sheen.addColorStop(0, 'rgba(255, 208, 122, 0.24)')
  sheen.addColorStop(0.48, 'rgba(231, 167, 73, 0.06)')
  sheen.addColorStop(1, 'rgba(255, 245, 220, 0.03)')
  context.fillStyle = sheen
  context.fillRect(0, 0, 740, 1180)

  context.fillStyle = 'rgba(255, 255, 255, 0.9)'
  context.font = '700 30px "IBM Plex Mono", monospace'
  context.fillText('RP / DIGITAL ID', 104, 88)

  context.strokeStyle = 'rgba(242, 190, 99, 0.45)'
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(104, 122)
  context.lineTo(670, 122)
  context.stroke()

  context.fillStyle = '#f2be63'
  context.font = '700 36px "IBM Plex Mono", monospace'
  context.textAlign = 'center'
  context.fillText('DEVELOPER  ·  SECURITY  ·  AI', 370, 958)

  context.fillStyle = 'rgba(255, 255, 255, 0.96)'
  context.font = '700 96px "Space Grotesk", Arial, sans-serif'
  context.fillText('RAGHAV', 370, 744)
  context.fillText('POKAR', 370, 842)

  context.strokeStyle = 'rgba(255, 255, 255, 0.25)'
  context.beginPath()
  context.moveTo(120, 1000)
  context.lineTo(620, 1000)
  context.stroke()

  context.fillStyle = '#f2be63'
  context.font = '700 38px "IBM Plex Mono", monospace'
  context.fillText('BCA STUDENT', 370, 1060)
  context.fillStyle = 'rgba(255, 255, 255, 0.96)'
  context.font = '700 38px "IBM Plex Mono", monospace'
  context.fillText('THANE, INDIA', 370, 1112)
  context.textAlign = 'left'

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter

  const portrait = new Image()
  portrait.onload = () => {
    const x = 160
    const y = 145
    const width = 420
    const height = 420
    const radius = 210
    const aspect = 1
    const sourceWidth = Math.min(portrait.width, portrait.height) * 0.82
    const sourceHeight = sourceWidth / aspect
    const sourceX = (portrait.width - sourceWidth) / 2
    const sourceY = Math.min(portrait.height - sourceHeight, portrait.height * 0.04)

    context.save()
    context.beginPath()
    context.arc(x + radius, y + radius, radius, 0, Math.PI * 2)
    context.closePath()
    context.clip()
    context.drawImage(portrait, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height)
    context.restore()

    context.save()
    context.shadowColor = 'rgba(242, 190, 99, 0.5)'
    context.shadowBlur = 20
    context.strokeStyle = 'rgba(255, 227, 176, 0.94)'
    context.lineWidth = 5
    context.beginPath()
    context.arc(x + radius, y + radius, radius - 3, 0, Math.PI * 2)
    context.stroke()
    context.restore()
    texture.needsUpdate = true
  }
  portrait.onerror = () => console.error('Unable to load the ID card portrait.')
  portrait.src = '/images/raghav-pokar-id.png'

  return texture
}

function createBackTexture(portfolioUrl: string, onTextureUpdate: () => void) {
  const canvas = document.createElement('canvas')
  canvas.width = 1480
  canvas.height = 2360

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the reverse identity card texture.')
  context.scale(2, 2)

  const background = context.createLinearGradient(0, 0, 740, 1180)
  background.addColorStop(0, '#34240f')
  background.addColorStop(0.48, '#100d09')
  background.addColorStop(1, '#050505')
  context.fillStyle = background
  context.fillRect(0, 0, 740, 1180)

  const backSheen = context.createLinearGradient(0, 0, 740, 1180)
  backSheen.addColorStop(0, 'rgba(255, 255, 255, 0.13)')
  backSheen.addColorStop(0.36, 'rgba(242, 190, 99, 0.08)')
  backSheen.addColorStop(1, 'rgba(255, 255, 255, 0.015)')
  context.fillStyle = backSheen
  context.fillRect(0, 0, 740, 1180)

  context.fillStyle = '#fff8e8'
  context.font = '700 50px "Space Grotesk", Arial, sans-serif'
  context.textAlign = 'center'
  context.fillText('SCAN TO CONNECT', 370, 142)
  context.fillStyle = '#f2be63'
  context.font = '700 34px "IBM Plex Mono", monospace'
  context.fillText('RAGHAV POKAR', 370, 200)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter

  QRCode.toDataURL(portfolioUrl, {
    errorCorrectionLevel: 'H',
    margin: 4,
    width: 460,
    color: { dark: '#120e08', light: '#fff8e8' },
  }).then((dataUrl) => {
    const qrImage = new Image()
    qrImage.onload = () => {
      context.save()
      context.shadowColor = 'rgba(242, 190, 99, 0.42)'
      context.shadowBlur = 22
      context.fillStyle = '#fffaf0'
      context.fillRect(125, 255, 490, 490)
      context.restore()
      context.drawImage(qrImage, 140, 270, 460, 460)

      context.fillStyle = '#fff8e8'
      context.font = '700 38px "IBM Plex Mono", monospace'
      context.fillText('SCAN TO OPEN PORTFOLIO', 370, 830)

      context.strokeStyle = 'rgba(242, 190, 99, 0.45)'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(100, 905)
      context.lineTo(640, 905)
      context.stroke()

      context.fillStyle = '#f2be63'
      context.font = '700 42px "IBM Plex Mono", monospace'
      context.fillText('RAGHAV POKAR', 370, 985)
      texture.needsUpdate = true
      onTextureUpdate()
    }
    qrImage.onerror = () => console.error('Unable to load the generated portfolio QR code.')
    qrImage.src = dataUrl
  }).catch((error: unknown) => {
    console.error('Unable to generate the portfolio QR code.', error)
  })

  return texture
}

function createLanyardTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 192

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the glossy ID lanyard texture.')

  const material = context.createLinearGradient(0, 0, 0, canvas.height)
  material.addColorStop(0, '#242424')
  material.addColorStop(0.16, '#080808')
  material.addColorStop(0.34, '#1b1b1b')
  material.addColorStop(0.5, '#050505')
  material.addColorStop(0.68, '#202020')
  material.addColorStop(0.84, '#090909')
  material.addColorStop(1, '#292929')
  context.fillStyle = material
  context.fillRect(0, 0, canvas.width, canvas.height)

  for (let x = 0; x < canvas.width; x += 512) {
    context.save()
    context.translate(x, 0)
    context.rotate(-0.16)
    const sheen = context.createLinearGradient(0, 0, 90, 0)
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0)')
    sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0.08)')
    sheen.addColorStop(0.52, 'rgba(255, 255, 255, 0.42)')
    sheen.addColorStop(0.66, 'rgba(255, 255, 255, 0.06)')
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)')
    context.fillStyle = sheen
    context.fillRect(0, -72, 90, 320)
    context.restore()
  }

  for (let x = 18; x < canvas.width; x += 512) {
    context.fillStyle = '#ffffff'
    context.font = '700 48px "Space Grotesk", Arial, sans-serif'
    context.fillText('RAGHAV POKAR', x, 82)
    context.fillStyle = 'rgba(255, 255, 255, 0.82)'
    context.font = '600 27px "IBM Plex Mono", monospace'
    context.fillText('DIGITAL ID  ·  THANE, INDIA', x, 132)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.generateMipmaps = true
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  return texture
}

function createFlexibleRibbon(points: THREE.Vector3[], width: number, phase: number) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.3)
  const segments = 96
  const positions = new Float32Array((segments + 1) * 2 * 3)
  const uvs = new Float32Array((segments + 1) * 2 * 2)
  const indices: number[] = []
  const referenceNormal = new THREE.Vector3(0, 0, 1)
  const point = new THREE.Vector3()
  const tangent = new THREE.Vector3()
  const across = new THREE.Vector3()
  const positionAttribute = new THREE.BufferAttribute(positions, 3)
  const uvAttribute = new THREE.BufferAttribute(uvs, 2)
  positionAttribute.setUsage(THREE.DynamicDrawUsage)

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', positionAttribute)
  geometry.setAttribute('uv', uvAttribute)
  for (let index = 0; index < segments; index += 1) {
    const first = index * 2
    indices.push(first, first + 1, first + 2, first + 1, first + 3, first + 2)
  }
  geometry.setIndex(indices)

  const update = (time: number) => {
    for (let index = 0; index <= segments; index += 1) {
      const progress = index / segments
      const envelope = THREE.MathUtils.smoothstep(progress, 0, 0.2)
      const wave = Math.sin(time * 0.85 - progress * 3.2 + phase) * envelope
      const ripple = Math.sin(time * 0.72 - progress * 5 + phase * 1.6) * envelope
      curve.getPointAt(progress, point)
      point.x += wave * 0.1
      point.y += ripple * 0.055
      point.z += wave * 0.24
      curve.getTangentAt(progress, tangent).normalize()
      across.crossVectors(tangent, referenceNormal).normalize()
      const twist = Math.sin(time * 0.62 - progress * 2.2 + phase) * 0.24
      across.applyAxisAngle(tangent, twist)
      const widthFactor = 0.38 + 0.62 * THREE.MathUtils.smoothstep(progress, 0, 0.18)
      const halfWidth = width * widthFactor * 0.5

      for (let side = 0; side < 2; side += 1) {
        const direction = side === 0 ? 1 : -1
        const offset = (index * 2 + side) * 3
        positions[offset] = point.x + across.x * halfWidth * direction
        positions[offset + 1] = point.y + across.y * halfWidth * direction
        positions[offset + 2] = point.z + across.z * halfWidth * direction
        const uvOffset = (index * 2 + side) * 2
        uvs[uvOffset] = progress
        uvs[uvOffset + 1] = side
      }
    }

    positionAttribute.needsUpdate = true
    geometry.computeVertexNormals()
  }

  update(0)
  uvAttribute.needsUpdate = true
  geometry.computeBoundingSphere()
  if (geometry.boundingSphere) geometry.boundingSphere.radius += 0.8
  return { geometry, update }
}

function createSheenMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      void main() {
        float lane = vUv.x + (1.0 - vUv.y) * 0.42;
        float sweep = fract(uTime * 0.16 + 0.08);
        float highlight = exp(-pow((lane - sweep) * 15.0, 2.0));
        float fade = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x));
        gl_FragColor = vec4(vec3(1.0, 0.83, 0.54), highlight * fade * 0.32);
      }
    `,
  })
}

export default function GlossyCardScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [webglUnavailable, setWebglUnavailable] = useState(false)

  useEffect(() => {
    if (webglUnavailable) return
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: THREE.WebGLRenderer
    let disposed = false
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch (error) {
      console.error('Unable to initialize the glossy Three.js card.', error)
      const fallbackFrame = window.requestAnimationFrame(() => setWebglUnavailable(true))
      return () => window.cancelAnimationFrame(fallbackFrame)
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40)
    camera.position.set(0, 0, 9.4)

    const ambientLight = new THREE.HemisphereLight(0xffedcf, 0x171007, 1.35)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8)
    keyLight.position.set(-4, 5, 7)
    const goldLight = new THREE.PointLight(0xffc15c, 34, 12, 2)
    goldLight.position.set(4, -2, 4)
    const warmLight = new THREE.PointLight(0xc7822d, 24, 12, 2)
    warmLight.position.set(-4, 1, 3)
    scene.add(ambientLight, keyLight, goldLight, warmLight)

    const card = new THREE.Group()
    card.position.y = CARD_VERTICAL_OFFSET
    card.scale.setScalar(CARD_SCALE)
    scene.add(card)

    const lanyardAnchorY = CARD_HEIGHT / 2 - 0.1
    const lanyardGroup = new THREE.Group()
    lanyardGroup.position.set(0, lanyardAnchorY, CARD_DEPTH / 2 + 0.04)
    const ribbonPaths = [-1, 1].map((side) => [
      new THREE.Vector3(side * 0.58, 0, 0),
      new THREE.Vector3(side * 0.72, 0.65, side * 0.12),
      new THREE.Vector3(side * 1.05, 1.35, -side * 0.22),
      new THREE.Vector3(side * 1.48, 2.05, side * 0.18),
      new THREE.Vector3(side * 1.95, 2.75, side * 0.06),
      new THREE.Vector3(side * 2.35, 3.45, -side * 0.12),
      new THREE.Vector3(side * 2.65, 4.15, -side * 0.18),
      new THREE.Vector3(side * 2.85, 4.65, side * 0.08),
      new THREE.Vector3(side * 2.95, LANYARD_RISE, side * 0.16),
    ])
    const lanyardRibbons = ribbonPaths.map((points, index) => createFlexibleRibbon(points, 0.9, index * 1.1))
    const lanyardTexture = createLanyardTexture()
    lanyardTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    const lanyardMaterial = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      map: lanyardTexture,
      metalness: 0.12,
      roughness: 0.26,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      sheen: 0.9,
      sheenColor: '#ffe6ad',
      sheenRoughness: 0.18,
      side: THREE.DoubleSide,
    })
    for (const ribbon of lanyardRibbons) {
      lanyardGroup.add(new THREE.Mesh(ribbon.geometry, lanyardMaterial))
    }

    const ringGeometry = new THREE.TorusGeometry(0.105, 0.025, 10, 28)
    const hardwareMaterial = new THREE.MeshPhysicalMaterial({
      color: '#f2be63',
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    })
    for (const side of [-1, 1]) {
      const ring = new THREE.Mesh(ringGeometry, hardwareMaterial)
      ring.position.set(side * 0.58, 0, 0.1)
      lanyardGroup.add(ring)
    }
    card.add(lanyardGroup)

    const bodyGeometry = new RoundedBoxGeometry(CARD_WIDTH, CARD_HEIGHT, CARD_DEPTH, 16, 0.28)
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: '#e9c27d',
      metalness: 0.68,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    card.add(body)

    const faceGeometry = new RoundedBoxGeometry(CARD_WIDTH - 0.06, CARD_HEIGHT - 0.06, 0.012, 16, 0.24)
    const texture = createCardTexture()
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    const faceMaterial = new THREE.MeshPhysicalMaterial({
      map: texture,
      metalness: 0.12,
      roughness: 0.24,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    })
    const face = new THREE.Mesh(faceGeometry, faceMaterial)
    face.position.z = CARD_DEPTH / 2 + 0.006
    card.add(face)

    const portfolioUrl = new URL('/portfolio', window.location.href).toString()
    const backFaceGeometry = new RoundedBoxGeometry(CARD_WIDTH - 0.06, CARD_HEIGHT - 0.06, 0.012, 16, 0.24)
    const backTexture = createBackTexture(portfolioUrl, () => {
      if (!disposed) renderer.render(scene, camera)
    })
    backTexture.anisotropy = renderer.capabilities.getMaxAnisotropy()
    const backMaterial = new THREE.MeshPhysicalMaterial({
      map: backTexture,
      metalness: 0.06,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    })
    const backFace = new THREE.Mesh(backFaceGeometry, backMaterial)
    backFace.position.z = -CARD_DEPTH / 2 - 0.006
    backFace.rotation.y = Math.PI
    card.add(backFace)

    const sheenGeometry = new RoundedBoxGeometry(CARD_WIDTH - 0.075, CARD_HEIGHT - 0.075, 0.002, 16, 0.23)
    const sheenMaterial = createSheenMaterial()
    const sheenMesh = new THREE.Mesh(sheenGeometry, sheenMaterial)
    sheenMesh.position.z = CARD_DEPTH / 2 + 0.015
    card.add(sheenMesh)

    renderer.setPixelRatio(2)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.setClearColor(0x000000, 0)

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      const visibleSizeAtUnitDistance = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      const widthFitDistance = CARD_WIDTH * CARD_SCALE / (visibleSizeAtUnitDistance * camera.aspect * 0.82)
      const heightFitDistance = CARD_VISUAL_HEIGHT * CARD_SCALE / (visibleSizeAtUnitDistance * 0.82)
      camera.position.z = Math.max(9.4, widthFitDistance, heightFitDistance)
      camera.updateProjectionMatrix()
      renderer.render(scene, camera)
    }
    resize()
    window.addEventListener('resize', resize)

    let targetRotationX = -0.035
    let targetRotationY = 0.12
    let dragging = false
    let pointerMoved = false
    let manualRotation = false
    let previousX = 0
    let previousY = 0
    let frameId = 0
    let lastFrame = 0

    const renderStaticFrame = () => {
      card.rotation.x = targetRotationX
      card.rotation.y = targetRotationY
      card.position.y = CARD_VERTICAL_OFFSET
      renderer.render(scene, camera)
    }

    const onPointerDown = (event: PointerEvent) => {
      dragging = true
      pointerMoved = false
      manualRotation = true
      previousX = event.clientX
      previousY = event.clientY
      canvas.classList.add('is-dragging')
      canvas.setPointerCapture(event.pointerId)
    }
    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect()
      if (dragging) {
        if (Math.abs(event.clientX - previousX) > 4 || Math.abs(event.clientY - previousY) > 4) pointerMoved = true
        targetRotationY += (event.clientX - previousX) * 0.008
        targetRotationX = THREE.MathUtils.clamp(
          targetRotationX + (event.clientY - previousY) * 0.008,
          -0.65,
          0.65,
        )
        previousX = event.clientX
        previousY = event.clientY
      } else if (!manualRotation) {
        const x = (event.clientX - bounds.left) / bounds.width
        const y = (event.clientY - bounds.top) / bounds.height
        targetRotationY = (x - 0.5) * 0.34
        targetRotationX = (0.5 - y) * 0.26
      }
      if (reducedMotion) renderStaticFrame()
    }
    const onPointerUp = (event: PointerEvent) => {
      const shouldFlip = event.type === 'pointerup' && dragging && !pointerMoved
      dragging = false
      canvas.classList.remove('is-dragging')
      if (!shouldFlip) return
      if (Math.cos(card.rotation.y) < 0) {
        window.location.assign(portfolioUrl)
      } else {
        targetRotationY = card.rotation.y + Math.PI
        if (reducedMotion) renderStaticFrame()
      }
    }
    const onPointerLeave = () => {
      if (dragging) return
      targetRotationX = -0.035
      if (!manualRotation) targetRotationY = 0.12
      if (reducedMotion) renderStaticFrame()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        manualRotation = true
        if (Math.cos(card.rotation.y) < 0) window.location.assign(portfolioUrl)
        else {
          targetRotationY = card.rotation.y + Math.PI
          if (reducedMotion) renderStaticFrame()
        }
        return
      }
      const rotationStep = 0.12
      if (event.key === 'ArrowLeft') targetRotationY -= rotationStep
      else if (event.key === 'ArrowRight') targetRotationY += rotationStep
      else if (event.key === 'ArrowUp') targetRotationX = THREE.MathUtils.clamp(targetRotationX - rotationStep, -0.65, 0.65)
      else if (event.key === 'ArrowDown') targetRotationX = THREE.MathUtils.clamp(targetRotationX + rotationStep, -0.65, 0.65)
      else return
      event.preventDefault()
      manualRotation = true
      if (reducedMotion) renderStaticFrame()
    }
    const onContextLost = (event: Event) => {
      event.preventDefault()
      console.error('The glossy Three.js card lost its WebGL context.')
      setWebglUnavailable(true)
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('keydown', onKeyDown)
    canvas.addEventListener('webglcontextlost', onContextLost)

    const animate = (time: number) => {
      frameId = window.requestAnimationFrame(animate)
      if (time - lastFrame < 1000 / 30) return
      lastFrame = time
      card.rotation.x += (targetRotationX - card.rotation.x) * 0.075
      card.rotation.y += (targetRotationY - card.rotation.y) * 0.075
      card.position.y = CARD_VERTICAL_OFFSET + Math.sin(time * 0.00065) * 0.045
      lanyardRibbons.forEach((ribbon) => ribbon.update(time * 0.001))
      lanyardTexture.offset.x = (time * 0.000035) % 1
      sheenMaterial.uniforms.uTime.value = time * 0.001
      renderer.render(scene, camera)
    }
    if (reducedMotion) renderStaticFrame()
    else frameId = window.requestAnimationFrame(animate)

    return () => {
      disposed = true
      window.cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('keydown', onKeyDown)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      bodyGeometry.dispose()
      bodyMaterial.dispose()
      lanyardRibbons.forEach((ribbon) => ribbon.geometry.dispose())
      lanyardTexture.dispose()
      lanyardMaterial.dispose()
      ringGeometry.dispose()
      hardwareMaterial.dispose()
      faceGeometry.dispose()
      faceMaterial.dispose()
      texture.dispose()
      backFaceGeometry.dispose()
      backMaterial.dispose()
      backTexture.dispose()
      sheenGeometry.dispose()
      sheenMaterial.dispose()
      renderer.dispose()
    }
  }, [webglUnavailable])

  if (webglUnavailable) {
    return (
      <div className="glossy-card-fallback" role="img" aria-label="Raghav Pokar digital identity card">
        <span>RP / DIGITAL IDENTITY</span>
        <img src="/images/raghav-pokar-id.png" alt="" />
        <strong>RAGHAV<br />POKAR</strong>
        <small>DEVELOPER · CYBERSECURITY · AI</small>
        <small>BCA STUDENT · THANE, INDIA</small>
      </div>
    )
  }

  return (
    <canvas
      ref={canvasRef}
      className="glossy-card-canvas"
      tabIndex={0}
      aria-label="Interactive identity card with attached glossy straps. Drag to rotate the card and straps; click to flip it."
    />
  )
}
