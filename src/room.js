// A perspective mesh carries the baked plate. Each vertex is a ray through
// the original camera at a known depth. Forward motion moves the near edge
// of the desk faster than the skyline. One indexed draw, no postprocessing.
const vertex = `
attribute vec3 ray;
uniform vec4 camera;
uniform vec2 offset;
varying highp vec3 projected;
void main(){
  float d=ray.z-camera.z;
  vec2 xy=(ray.xy-camera.xy)*ray.z*camera.w + offset*d;
  gl_Position=vec4(xy*vec2(2.,-2.),0.,d);
  projected=vec3(ray.xy*ray.z,ray.z);
}`
const fragment = `
precision highp float;
uniform sampler2D desk;
varying highp vec3 projected;
void main(){
  gl_FragColor=texture2D(desk,projected.xy/projected.z);
}`
// Horizontal/vertical aim, camera travel, focal length, framing offset.
const cameras = {
  desk: [0.5, 0.5, 0, 1.016, 0, 0],
  wealth: [0.548, 0.814, 0.14, 1.98, 0.222, 0.126],
  equity: [0.835, 0.837, 0.12, 1.96, 0.25, 0.168],
  bank: [0.841, 0.538, 0.14, 1.96, 0.23, 0],
  contact: [0.58, 0.612, 0.2, 3.08, 0.22, 0],
}
// Bound resolution even on high-DPI displays. Motion is measured in windows,
// so a single late frame or switching tabs won't lower the quality.
const MAX_PIXELS = 2500000
const PIXEL_RATIOS = [0.7, 1, 1.35]
const SLOW_FRAME_MS = 23
const SAMPLE_FRAMES = 15
const levels = ['low', 'standard', 'high']
export function qualityMeter(tier) {
  // Only sample successive frames during motion. Two slow windows trigger a
  // downgrade. Upgrades require a much longer stable run and are capped.
  let count = 0,
    slow = 0,
    bad = 0,
    clean = 0,
    ceiling = 2
  return (dt) => {
    if (dt <= 0) return tier
    if (dt > SLOW_FRAME_MS) slow++
    if (++count < SAMPLE_FRAMES) return tier
    bad = slow >= 5 ? bad + 1 : 0
    clean = slow <= 1 ? clean + 1 : 0
    if (bad >= 2) {
      ceiling = --tier
      bad = clean = 0
    } else if (clean >= 8 && tier < ceiling) {
      tier++
      clean = 0
    }
    count = slow = 0
    return tier
  }
}
export function room(canvas, image, scenes) {
  const poses = scenes.map((scene) => cameras[scene.id])
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  })
  if (!gl) return
  const program = gl.createProgram(),
    buffer = gl.createBuffer(),
    index = gl.createBuffer(),
    texture = gl.createTexture()
  function destroy() {
    window.removeEventListener('resize', resized)
    gl.bindTexture(gl.TEXTURE_2D, null)
    gl.useProgram(null)
    gl.deleteBuffer(buffer)
    gl.deleteBuffer(index)
    gl.deleteTexture(texture)
    gl.deleteProgram(program)
  }
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    destroy()
    return
  }
  gl.useProgram(program)
  const camera = gl.getUniformLocation(program, 'camera')
  const offset = gl.getUniformLocation(program, 'offset')
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index)
  const ray = gl.getAttribLocation(program, 'ray')
  gl.enableVertexAttribArray(ray)
  gl.vertexAttribPointer(ray, 3, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, texture)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  const sample = qualityMeter(navigator.hardwareConcurrency <= 2 ? 0 : 1)
  let quality = -1,
    indices = 0
  function setup(tier) {
    // Standard and high share geometry and texture. Only the resolution
    // changes between them, so avoid re-uploading the desk mid-animation.
    const resolutionOnly = tier > 0 && quality > 0
    quality = tier
    document.body.dataset.quality = levels[tier]
    if (resolutionOnly) return
    const rows =
      tier === 0
        ? [
            [0, 3],
            [0.6, 2.5],
            [1, 1.5],
          ]
        : [
            [0, 4],
            [0.36, 4],
            [0.59, 2.6],
            [0.72, 2.05],
            [1, 1.43],
          ]
    const data = [],
      faces = []
    for (let i = 0; i < rows.length; i++) {
      const [y, z] = rows[i]
      data.push(0, y, z, 1, y, z)
      const k = i * 2
      if (k) faces.push(k - 2, k - 1, k, k, k - 1, k + 1)
    }
    indices = faces.length
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW)
    let source = image
    if (tier === 0) {
      source = document.createElement('canvas')
      source.width = 1024
      source.height = 576
      source.getContext('2d').drawImage(image, 0, 0, 1024, 576)
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
    canvas.dataset.triangles = indices / 3
  }
  // Resize only on a viewport or quality change, never per pointer frame.
  let needsResize = true
  function resized() {
    needsResize = true
  }
  window.addEventListener('resize', resized)
  function resize(tier) {
    needsResize = false
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio, PIXEL_RATIOS[tier], Math.sqrt(MAX_PIXELS / (w * h)))
    const width = Math.round(w * ratio),
      height = Math.round(h * ratio)
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
    }
  }
  // Each pose contributes the same weight as its HTML chapter. No new
  // vectors, buffers or scene objects are allocated on normal frames.
  function draw(weights, x, y, dt) {
    const tier = sample(dt)
    if (tier < 0 || gl.isContextLost()) return false
    if (tier !== quality) {
      setup(tier)
      needsResize = true
    }
    if (needsResize) resize(tier)
    let aimX = 0,
      aimY = 0,
      travel = 0,
      lens = 0,
      shiftX = 0,
      shiftY = 0
    for (let i = 0; i < poses.length; i++) {
      const pose = poses[i],
        weight = weights[i]
      aimX += pose[0] * weight
      aimY += pose[1] * weight
      travel += pose[2] * weight
      lens += pose[3] * weight
      shiftX += pose[4] * weight
      shiftY += pose[5] * weight
    }
    gl.uniform4f(camera, aimX + x * tier * 0.004, aimY + y * tier * 0.005, travel, lens)
    gl.uniform2f(offset, shiftX, shiftY)
    gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0)
    return true
  }
  return { draw, destroy }
}
