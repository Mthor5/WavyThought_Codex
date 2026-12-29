import { Suspense, useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Stage, useGLTF, useProgress } from '@react-three/drei'
import AssetStatus from './AssetStatus'
import AssetErrorBoundary from './AssetErrorBoundary'
import { getModelCameraFit, prepareModelView, resetModelCamera } from '../lib/modelView'

const STAGE_CENTER = { disable: true }

const ModelLoadingFallback = ({ isDark }) => {
  const progress = useProgress((state) => state.progress)
  const percent = Number.isFinite(progress) ? Math.min(100, Math.round(progress)) : 0
  const textClass = isDark ? 'text-white/80' : 'text-[#1f1b1f]'
  const barBg = isDark ? 'bg-white/20' : 'bg-[#1f1b1f]/15'
  const barFill = isDark ? 'bg-white/70' : 'bg-[#1f1b1f]'
  return (
    <AssetStatus isDark={isDark}>
      <div className={`flex flex-col items-center gap-4 ${textClass}`}>
        <p>Loading 3D</p>
        <div className={`h-1 w-40 overflow-hidden rounded-full ${barBg}`}>
          <div
            className={`${barFill} h-full transition-all duration-300`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </AssetStatus>
  )
}

const ModelPrimitive = ({ src, pivot, onResetReady }) => {
  const gltf = useGLTF(src)
  const model = useMemo(() => {
    const source = gltf.scene || gltf.scenes?.[0]
    if (!source) throw new Error('The model does not contain a scene')
    return prepareModelView(source, pivot)
  }, [gltf, pivot])
  const camera = useThree((state) => state.camera)
  const controls = useThree((state) => state.controls)
  const aspect = useThree((state) => state.size.width / state.size.height)
  const invalidate = useThree((state) => state.invalidate)
  const initializedView = useRef(null)

  useLayoutEffect(() => {
    if (!controls) return
    const fit = getModelCameraFit(model.bounds, camera.fov, aspect)
    const reset = () => {
      resetModelCamera(camera, controls, fit)
      invalidate()
    }
    // Keep the current orbit and zoom when the viewer changes size.
    if (
      initializedView.current?.model !== model ||
      initializedView.current?.controls !== controls ||
      initializedView.current?.camera !== camera
    ) {
      reset()
      initializedView.current = { model, controls, camera }
    }
    onResetReady(reset)
    return () => onResetReady(null)
  }, [camera, controls, model, aspect, invalidate, onResetReady])

  return <primitive object={model.object} dispose={null} />
}

const INITIAL_CAMERA = [0, 0, 3.2]

const ModelViewerSlide = ({ src, pivot, isDark = false }) => {
  const resetViewRef = useRef(null)
  const isLoading = useProgress((state) => state.active)
  const registerReset = useCallback((reset) => {
    resetViewRef.current = reset
  }, [])

  const overlayButtonClass = isDark
    ? 'border-white/40 text-white/80 hover:bg-white/15'
    : 'border-[#1f1b1f]/30 text-[#1f1b1f] hover:bg-white/90'
  return (
    <div className="relative h-full w-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1),transparent)]">
      <AssetErrorBoundary
        isDark={isDark}
        label="3D preview"
        resetKey={src}
        onRetry={() => useGLTF.clear(src)}
      >
        <Suspense fallback={<ModelLoadingFallback isDark={isDark} />}>
          <Canvas
            key={src}
            frameloop="demand"
            camera={{ position: INITIAL_CAMERA, fov: 25 }}
            style={{ width: '100%', height: '100%' }}
            dpr={[1, 1.5]}
          >
            <Stage
              environment={isDark ? 'night' : 'city'}
              intensity={0.8}
              shadows={false}
              adjustCamera={false}
              center={STAGE_CENTER}
            >
              <ModelPrimitive src={src} pivot={pivot} onResetReady={registerReset} />
            </Stage>
            <OrbitControls makeDefault enablePan={false} />
          </Canvas>
        </Suspense>
      </AssetErrorBoundary>
      {isLoading && (
        <div className="pointer-events-none absolute inset-0">
          <ModelLoadingFallback isDark={isDark} />
        </div>
      )}
      <button
        type="button"
        onClick={() => resetViewRef.current?.()}
        className={`pointer-events-auto absolute bottom-3 right-3 rounded-full border px-4 py-2 text-[0.55rem] font-semibold uppercase tracking-[0.35em] backdrop-blur transition ${overlayButtonClass}`}
      >
        Reset View
      </button>
    </div>
  )
}

export default ModelViewerSlide
