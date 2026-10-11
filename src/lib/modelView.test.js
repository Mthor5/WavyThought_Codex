import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, BoxGeometry, Group, Mesh, PerspectiveCamera, Vector3 } from 'three'
import { OrbitControls } from 'three-stdlib'
import { getModelCameraFit, prepareModelView, resetModelCamera } from './modelView.js'

test('an offset body stays at the orbit origin even with a long cord', () => {
  const source = new Group()
  const body = new Mesh(new BoxGeometry(2, 2, 4))
  body.position.set(10, 0, 2)
  const cord = new Mesh(new BoxGeometry(20, 0.1, 0.1))
  cord.position.set(20, 0, 0.1)
  source.add(body, cord)

  const { object } = prepareModelView(source, [10, 0, 2])
  const clonedBody = object.children[0].children[0].children[0]
  assert.ok(clonedBody.getWorldPosition(new Vector3()).length() < 1e-10)
  assert.deepEqual(source.position.toArray(), [0, 0, 0])
  assert.deepEqual(source.rotation.toArray(), [0, 0, 0, 'XYZ'])
  assert.equal(body.parent, source)
  assert.equal(clonedBody.geometry, body.geometry)
})

test('assets without a custom pivot center their oriented bounds', () => {
  const source = new Mesh(new BoxGeometry(4, 2, 0.1))
  source.position.set(5, 3, -2)
  const { bounds } = prepareModelView(source)
  assert.ok(bounds.getCenter(new Vector3()).length() < 1e-10)
  assert.deepEqual(source.position.toArray(), [5, 3, -2])
})

test('camera fitting keeps every bounds corner visible around an off-center pivot', () => {
  const bounds = new Box3(new Vector3(-1, -2, -0.5), new Vector3(6, 2, 1))
  for (const aspect of [0.5, 1, 2]) {
    const camera = new PerspectiveCamera(25, aspect)
    const fit = getModelCameraFit(bounds, camera.fov, aspect)
    camera.position.set(0, 0, fit.distance)
    camera.near = fit.near
    camera.far = fit.far
    camera.lookAt(0, 0, 0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    for (const x of [bounds.min.x, bounds.max.x]) {
      for (const y of [bounds.min.y, bounds.max.y]) {
        for (const z of [bounds.min.z, bounds.max.z]) {
          const corner = new Vector3(x, y, z).project(camera)
          assert.ok(Math.abs(corner.x) < 1 && Math.abs(corner.y) < 1)
          assert.ok(corner.z > -1 && corner.z < 1)
        }
      }
    }
  }
})

test('reset restores the fixed pivot and clears rotation inertia', () => {
  const camera = new PerspectiveCamera(25, 1)
  camera.position.set(0, 0, 10)
  const controls = new OrbitControls(camera)
  controls.enableDamping = true
  controls.target.set(4, 2, -1)
  controls.setAzimuthalAngle(Math.PI / 3)
  controls.setPolarAngle(Math.PI / 3)
  controls.update()

  resetModelCamera(camera, controls, { distance: 8, near: 0.01, far: 100 })
  for (let frame = 0; frame < 10; frame += 1) controls.update()
  assert.ok(camera.position.distanceTo(new Vector3(0, 0, 8)) < 1e-10)
  assert.deepEqual(controls.target.toArray(), [0, 0, 0])
  assert.equal(controls.enableDamping, true)
  assert.equal(camera.near, 0.01)
  assert.equal(camera.far, 100)
})
