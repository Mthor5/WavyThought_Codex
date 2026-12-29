// Run with node scripts/optimize_sticker.mjs. The untextured CAD export remains the master.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import meshopt from 'meshoptimizer'
import { GLTFLoader, MeshoptDecoder } from 'three-stdlib'

const source = new URL(
  '../src/assets/products/concept-01/Wavythought 6in sticker.glb',
  import.meta.url
)
const destination = new URL('../public/models/sticker-optimized.glb', import.meta.url)
const { MeshoptEncoder: encoder, MeshoptSimplifier: simplifier } = meshopt
const extension = 'EXT_meshopt_compression'
const original = await readFile(source)
const jsonEnd = 20 + original.readUInt32LE(12)
const gltf = JSON.parse(original.toString('utf8', 20, jsonEnd))
assert.equal(original.toString('ascii', 0, 4), 'glTF')
assert.equal(original.toString('ascii', jsonEnd + 4, jsonEnd + 7), 'BIN')
assert.ok(!gltf.textures && !gltf.animations && !gltf.skins, 'Expected static, untextured geometry')
await Promise.all([encoder.ready, simplifier.ready])
simplifier.useExperimentalFeatures = true

const { accessors, bufferViews } = gltf
function readArray(index, type) {
  const accessor = accessors[index]
  const view = bufferViews[accessor.bufferView]
  assert.ok(!view.byteStride && !accessor.sparse && view.buffer === 0)
  assert.equal(accessor.componentType, type === Float32Array ? 5126 : 5125)
  const start =
    original.byteOffset + jsonEnd + 8 + (view.byteOffset || 0) + (accessor.byteOffset || 0)
  return new type(original.buffer, start, accessor.count * (type === Float32Array ? 3 : 1))
}

// Discard unused UV seams but keep coincident vertices with distinct shading normals.
function weld(positions, normals, indices) {
  const vertices = new Map()
  const remap = new Uint32Array(positions.length / 3)
  for (let v = 0; v < remap.length; v++) {
    const i = v * 3
    const key = positions.subarray(i, i + 3).join() + '/' + normals.subarray(i, i + 3).join()
    if (!vertices.has(key)) vertices.set(key, v)
    remap[v] = vertices.get(key)
  }
  const welded = indices.map((v) => remap[v])
  const [compaction, count] = simplifier.compactMesh(welded)
  return {
    positions: compact(positions, compaction, count),
    normals: compact(normals, compaction, count),
    indices: welded,
  }
}

function compact(values, remap, count) {
  const result = new Float32Array(count * 3)
  remap.forEach((to, from) => {
    if (to < count) result.set(values.subarray(from * 3, from * 3 + 3), to * 3)
  })
  return result
}

function extrema(array) {
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < array.length; i++) {
    const axis = i % 3
    min[axis] = Math.min(min[axis], array[i])
    max[axis] = Math.max(max[axis], array[i])
  }
  return { min, max }
}

const chunks = []
let encodedLength = 0
let decodedLength = 0
gltf.bufferViews = []
gltf.accessors = []
function encode(array, mode, bounds) {
  const triangles = mode === 'TRIANGLES'
  const count = triangles ? array.length : array.length / 3
  const byteStride = array.byteLength / count
  const data = encoder.encodeGltfBuffer(new Uint8Array(array.buffer), count, byteStride, mode)
  const compressed = {
    buffer: 0,
    byteOffset: encodedLength,
    byteLength: data.length,
    byteStride,
    count,
    mode,
  }
  const view = {
    buffer: 1,
    byteOffset: decodedLength,
    byteLength: array.byteLength,
    target: triangles ? 34963 : 34962,
    extensions: { [extension]: compressed },
  }
  const accessor = {
    bufferView: gltf.bufferViews.length,
    componentType: triangles ? (byteStride === 2 ? 5123 : 5125) : 5126,
    type: triangles ? 'SCALAR' : 'VEC3',
    count,
    ...bounds,
  }
  gltf.bufferViews.push(view)
  chunks.push(data, Buffer.alloc(-data.length & 3))
  encodedLength += (data.length + 3) & ~3
  decodedLength += (array.byteLength + 3) & ~3
  return gltf.accessors.push(accessor) - 1
}

let originalTriangles = 0
let finalTriangles = 0
for (const mesh of gltf.meshes) {
  for (const primitive of mesh.primitives) {
    const { positions, normals, indices } = weld(
      readArray(primitive.attributes.POSITION, Float32Array),
      readArray(primitive.attributes.NORMAL, Float32Array),
      readArray(primitive.indices, Uint32Array)
    )
    const bounds = extrema(positions)
    // Retain the silhouette extrema and open edges, keeping the model pivot unchanged.
    const locked = new Uint8Array(positions.length / 3)
    for (const axis of [0, 1, 2]) {
      for (const limit of [bounds.min, bounds.max]) {
        for (let i = axis; i < positions.length; i += 3) {
          if (positions[i] === limit[axis]) {
            locked[Math.floor(i / 3)] = 1
            break
          }
        }
      }
    }
    // Give all three normal components full weight to keep highlights on the bevels.
    // GLB coordinates are metres. Target 10 microns of estimated error per material.
    const [simplified] = simplifier.simplifyWithAttributes(
      indices,
      positions,
      3,
      normals,
      3,
      [1, 1, 1],
      locked,
      3,
      0.00001,
      ['LockBorder', 'ErrorAbsolute']
    )
    const [remap, count] = encoder.reorderMesh(simplified, true, true)
    const points = compact(positions, remap, count)
    assert.deepEqual(extrema(points), bounds, 'Simplification moved a mesh boundary')
    primitive.attributes = {
      POSITION: encode(points, 'ATTRIBUTES', bounds),
      NORMAL: encode(compact(normals, remap, count), 'ATTRIBUTES'),
    }
    primitive.indices = encode(
      count < 65536 ? new Uint16Array(simplified) : simplified,
      'TRIANGLES'
    )
    originalTriangles += indices.length / 3
    finalTriangles += simplified.length / 3
  }
}

// Buffer 1 reserves the decoded ranges. Only the compressed bytes go into the GLB.
gltf.extensionsUsed.push(extension)
gltf.extensionsRequired = [extension]
gltf.buffers = [
  { byteLength: encodedLength },
  { byteLength: decodedLength, extensions: { [extension]: { fallback: true } } },
]
const json = Buffer.from(JSON.stringify(gltf))
const jsonLength = (json.length + 3) & ~3
const header = Buffer.alloc(28 + jsonLength, 32)
original.copy(header, 0, 0, 8)
header.writeUInt32LE(header.length + encodedLength, 8)
header.writeUInt32LE(jsonLength, 12)
header.write('JSON', 16)
json.copy(header, 20)
header.writeUInt32LE(encodedLength, 20 + jsonLength)
header.write('BIN\0', 24 + jsonLength)
const output = Buffer.concat([header, ...chunks])

// Confirm that the same loader used by the browser can render the new file.
const loader = new GLTFLoader().setMeshoptDecoder(
  typeof MeshoptDecoder === 'function' ? MeshoptDecoder() : MeshoptDecoder
)
const { scene } = await loader.parseAsync(
  output.buffer.slice(output.byteOffset, output.byteOffset + output.length),
  ''
)
let decodedTriangles = 0
scene.traverse((object) => {
  if (object.isMesh) decodedTriangles += object.geometry.index.count / 3
})
assert.equal(decodedTriangles, finalTriangles)
await writeFile(destination, output)
console.log(
  `Sticker: ${originalTriangles} -> ${finalTriangles} triangles, ${original.length} -> ${output.length} bytes`
)
