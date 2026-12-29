import { Suspense, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, useGLTF, useProgress } from '@react-three/drei'
import AssetStatus from './AssetStatus'

const MODEL_PATH = '/models/egg-crete-ball.glb'
const BASE_ROTATION_Y = Math.PI / 2
const FLOAT_OFFSET_Y = 0.8
const pendingMaterialDisposals = new WeakMap()

const createMediaQueryStore = (query) => {
  let mediaQuery
  const getMediaQuery = () => {
    if (typeof window === 'undefined') return null
    mediaQuery ??= window.matchMedia(query)
    return mediaQuery
  }

  return {
    getSnapshot: () => getMediaQuery()?.matches ?? false,
    subscribe: (onChange) => {
      const currentQuery = getMediaQuery()
      if (!currentQuery) return () => {}
      if (typeof currentQuery.addEventListener === 'function') {
        currentQuery.addEventListener('change', onChange)
        return () => currentQuery.removeEventListener('change', onChange)
      }
      currentQuery.addListener(onChange)
      return () => currentQuery.removeListener(onChange)
    },
  }
}

const mobileViewport = createMediaQueryStore('(max-width: 639px)')
const reducedMotion = createMediaQueryStore('(prefers-reduced-motion: reduce)')
const getServerSnapshot = () => false

const prepareEggScene = (sourceScene) => {
  const scene = sourceScene.clone(true)
  const materials = new Map()

  const prepareMaterial = (sourceMaterial) => {
    if (!sourceMaterial) return sourceMaterial
    if (materials.has(sourceMaterial)) return materials.get(sourceMaterial)

    const material = sourceMaterial.clone()
    material.color?.set('#ffd4ea')
    material.emissive?.set('#ffb893')
    material.metalness = 0.25
    material.roughness = 0.2
    material.clearcoat = 0.6
    material.clearcoatRoughness = 0.08
    material.sheen = 0.65
    material.sheenColor?.set('#ffe3f8')
    material.sheenRoughness = 0.25
    material.needsUpdate = true
    materials.set(sourceMaterial, material)
    return material
  }

  scene.traverse((child) => {
    if (!child.isMesh || !child.material) return
    child.material = Array.isArray(child.material)
      ? child.material.map(prepareMaterial)
      : prepareMaterial(child.material)
  })

  return { scene, materials: [...materials.values()] }
}

const EggModel = ({ pointerRef, scale = 310, prefersReducedMotion = false }) => {
  const width = useThree((state) => state.size.width)
  // Leave room for pointer travel even on the narrowest phone canvases.
  const fittedScale = scale * Math.min(1, width / 268)
  const group = useRef(null)
  const { scene: sourceScene } = useGLTF(MODEL_PATH)
  const prepared = useMemo(() => prepareEggScene(sourceScene), [sourceScene])
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    const pointer = pointerRef.current
    if (!prefersReducedMotion) pointer.invalidate = invalidate
    invalidate()
    return () => {
      delete pointer.invalidate
    }
  }, [invalidate, pointerRef, prefersReducedMotion])

  useEffect(() => {
    // Strict Mode can immediately reuse this instance after replaying cleanup.
    const pendingDisposal = pendingMaterialDisposals.get(prepared)
    if (pendingDisposal !== undefined) {
      clearTimeout(pendingDisposal)
      pendingMaterialDisposals.delete(prepared)
    }

    return () => {
      const timeout = setTimeout(() => {
        prepared.materials.forEach((material) => material.dispose())
        pendingMaterialDisposals.delete(prepared)
      }, 0)
      pendingMaterialDisposals.set(prepared, timeout)
    }
  }, [prepared])

  useFrame((_, delta) => {
    const object = group.current
    if (!object) return
    if (prefersReducedMotion) {
      object.rotation.set(0, BASE_ROTATION_Y, 0)
      object.position.set(0, FLOAT_OFFSET_Y, 0)
      return
    }

    const pointerX = pointerRef?.current?.x ?? 0
    const pointerY = pointerRef?.current?.y ?? 0
    const easing = 1 - Math.exp(-18 * Math.min(delta, 0.05))
    const targetRotY = BASE_ROTATION_Y + pointerX * 0.9
    const targetRotX = pointerY * 0.5
    object.rotation.y += (targetRotY - object.rotation.y) * easing
    object.rotation.x += (targetRotX - object.rotation.x) * easing

    const targetX = pointerX * 0.4
    const targetY = FLOAT_OFFSET_Y + pointerY * 0.2
    object.position.x += (targetX - object.position.x) * easing
    object.position.y += (targetY - object.position.y) * easing
    if (
      Math.abs(targetRotY - object.rotation.y) + Math.abs(targetRotX - object.rotation.x) >
      0.001
    ) {
      invalidate()
    }
  })

  return (
    <primitive
      ref={group}
      object={prepared.scene}
      dispose={null}
      scale={fittedScale}
      rotation={[0, BASE_ROTATION_Y, 0]}
      position={[0, FLOAT_OFFSET_Y, 0]}
    />
  )
}

const SculptureLoadingStatus = ({ isDark }) => {
  const isLoading = useProgress((state) => state.active)
  if (!isLoading) return null
  return (
    <div className="pointer-events-none absolute inset-0">
      <AssetStatus isDark={isDark}>Loading sculpture</AssetStatus>
    </div>
  )
}

const EggCanvas = ({ pointerRef, isDark = false }) => {
  const isMobile = useSyncExternalStore(
    mobileViewport.subscribe,
    mobileViewport.getSnapshot,
    getServerSnapshot
  )
  const prefersReducedMotion = useSyncExternalStore(
    reducedMotion.subscribe,
    reducedMotion.getSnapshot,
    getServerSnapshot
  )
  const cameraSettings = useMemo(
    () => ({
      position: isMobile ? [0, 0.3, 17] : [0, 0.4, 18],
      fov: isMobile ? 40 : 45,
    }),
    [isMobile]
  )
  const modelScale = isMobile ? 370 : 310
  const shadowScale = isMobile ? 20 : 18

  return (
    <div className="relative h-full w-full">
      <Canvas
        key={isMobile ? 'egg-mobile' : 'egg-desktop'}
        dpr={[1, isMobile ? 1.25 : 1.5]}
        gl={{ antialias: true, alpha: true }}
        camera={cameraSettings}
        frameloop="demand"
        className="h-full w-full"
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.7} color="#ffe9db" />
          <directionalLight position={[2, 3, 2]} intensity={1} color="#ffd6a7" />
          <directionalLight position={[-4, -2, -4]} intensity={0.35} color="#ff9bcd" />
          <spotLight
            position={[0, 5, 5]}
            intensity={0.5}
            penumbra={1}
            angle={0.8}
            color="#fff1eb"
          />
          <EggModel
            pointerRef={pointerRef}
            scale={modelScale}
            prefersReducedMotion={prefersReducedMotion}
          />
          <ContactShadows
            frames={1}
            position={[0, -4.6, 0]}
            opacity={0.14}
            blur={5.2}
            scale={shadowScale}
            far={6}
            color="#020205"
          />
          <Environment preset="sunset" />
        </Suspense>
      </Canvas>
      <SculptureLoadingStatus isDark={isDark} />
    </div>
  )
}

useGLTF.preload(MODEL_PATH)

export default EggCanvas
