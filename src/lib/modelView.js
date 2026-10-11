import { Box3, Group, MathUtils, Vector3 } from 'three'

const VIEW_ROTATION = [Math.PI / 2, Math.PI, Math.PI]

export const prepareModelView = (source, pivot) => {
  // Own the transforms while sharing the cached model's geometry and materials.
  const orientedModel = new Group()
  orientedModel.rotation.set(...VIEW_ROTATION)
  orientedModel.add(source.clone(true))
  orientedModel.updateWorldMatrix(true, true)

  const bounds = new Box3().setFromObject(orientedModel)
  const center = pivot
    ? new Vector3(...pivot).applyEuler(orientedModel.rotation)
    : bounds.getCenter(new Vector3())
  const object = new Group()
  object.position.copy(center).negate()
  object.add(orientedModel)
  object.updateWorldMatrix(true, true)

  return { object, bounds: bounds.translate(center.clone().negate()) }
}

export const getModelCameraFit = (bounds, fov, aspect) => {
  // Fit the complete asset around its fixed pivot, including off-center details.
  const extent = new Vector3(
    Math.max(Math.abs(bounds.min.x), Math.abs(bounds.max.x)),
    Math.max(Math.abs(bounds.min.y), Math.abs(bounds.max.y)),
    Math.max(Math.abs(bounds.min.z), Math.abs(bounds.max.z))
  )
  const radius = Math.max(extent.length(), 0.001)
  const verticalHalfFov = MathUtils.degToRad(fov) / 2
  const verticalTangent = Math.tan(verticalHalfFov)
  const horizontalTangent = verticalTangent * aspect
  const distance =
    Math.max(
      radius,
      bounds.max.z + Math.max(extent.x / horizontalTangent, extent.y / verticalTangent)
    ) * 1.05

  return { distance, near: radius / 100, far: distance + radius * 100 }
}

export const resetModelCamera = (camera, controls, { distance, near, far }) => {
  // Drain drag inertia so clicking Reset during a spin restores the exact view.
  const damping = controls.enableDamping
  controls.enableDamping = false
  controls.reset()
  camera.position.set(0, 0, distance)
  camera.up.set(0, 1, 0)
  camera.near = near
  camera.far = far
  camera.updateProjectionMatrix()
  controls.target.set(0, 0, 0)
  controls.maxDistance = distance * 10
  controls.update()
  controls.enableDamping = damping
  controls.saveState()
}
