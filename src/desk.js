// Desktop uses five weighted stops. Small screens keep ordinary page scrolling.
// Shorter transitions feel faster. The minimum keeps quick reversals legible.
const TRANSITION_MS = 620
const MIN_TRANSITION_MS = 140
const WHEEL_THRESHOLD = 32
const PARALLAX_EASING = 0.24
const body = document.body
const scenes = [...document.querySelectorAll('.scene')]
const links = [...document.querySelectorAll('footer nav a')]
const [prev, next] = document.querySelectorAll('.arrows button')
const hint = document.querySelector('.hint')
const status = document.querySelector('[role=status]')
const shade = document.querySelector('.shade')
const canvas = document.querySelector('canvas')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const desktop = matchMedia('(min-width: 901px) and (min-height: 570px) and (pointer:fine)')
const lastChapter = scenes.length - 1
const points = document.querySelector('.points')
const counter = document.querySelector('.count b')
const indexOf = (hash) => scenes.findIndex((scene) => '#' + scene.id === hash)
let current = Math.max(0, indexOf(location.hash)),
  staged = false,
  engine,
  generation = 0
const weights = new Float32Array(scenes.length),
  startWeights = new Float32Array(scenes.length)
let frame = 0,
  began = 0,
  duration = 0,
  pointerX = 0,
  pointerY = 0,
  offsetX = 0,
  offsetY = 0,
  lastTime = 0
const clamp = (index) => Math.max(0, Math.min(index, lastChapter))
// One pending frame at most. No redraws while stationary or hidden.
function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(tick)
}
function tick(time) {
  frame = 0
  if (!staged) return
  const progress = duration ? Math.min(1, Math.max(0, (time - began) / duration)) : 1
  const eased = progress * progress * (3 - 2 * progress)
  for (let i = 0; i < scenes.length; i++) {
    const weight = startWeights[i] * (1 - eased) + (i === current ? eased : 0)
    // Parallax alone should never rewrite five panels' styles.
    if (weight === weights[i] && scenes[i].style.opacity !== '') continue
    weights[i] = weight
    const style = scenes[i].style
    style.visibility = weight ? 'visible' : 'hidden'
    style.opacity = Math.max(0, weight * 1.6 - 0.6)
    style.transform = 'translateY(' + (1 - weight) * 14 + 'px)'
  }
  shade.style.setProperty('--dim', 1 - weights[0])
  offsetX += (pointerX - offsetX) * PARALLAX_EASING
  offsetY += (pointerY - offsetY) * PARALLAX_EASING
  if (engine) {
    try {
      if (!engine.draw(weights, offsetX, offsetY, lastTime ? time - lastTime : 0)) dispose()
    } catch {
      // A failed texture upload must not interrupt the HTML transition.
      dispose()
    }
  }
  lastTime = time
  if (progress < 1 || (engine && Math.abs(pointerX - offsetX) + Math.abs(pointerY - offsetY) > 0.008))
    schedule()
  else duration = lastTime = 0
}

function updateNavigation() {
  links.forEach((a, i) =>
    i === current ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'),
  )
  counter.textContent = String(current + 1).padStart(2, '0')
  points.inert = current !== 0 || !staged
  prev.disabled = current === 0
  next.disabled = current === lastChapter
  hint.disabled = current === lastChapter
  status.textContent = links[current].getAttribute('aria-label')
  body.dataset.chapter = scenes[current].id
}
function goToChapter(index, instant = false, focus = false) {
  index = clamp(index)
  const changed = current !== index
  current = index
  updateNavigation()
  if (!staged) {
    if (focus) scenes[index].focus({ preventScroll: true })
    if (!instant) scenes[index].scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' })
    return
  }
  scenes.forEach((scene, i) => (scene.inert = i !== current))
  if (changed) scenes[index].scrollTop = 0
  if (focus) {
    scenes[index].style.visibility = 'visible'
    scenes[index].focus({ preventScroll: true })
  }
  // Snapshot the currently displayed blend. Direction changes start here,
  // replacing any earlier target without queuing another animation.
  startWeights.set(weights)
  duration =
    instant || reduce.matches ? 0 : Math.max(MIN_TRANSITION_MS, TRANSITION_MS * (1 - weights[current]))
  began = performance.now()
  schedule()
}
// Context loss, slow GPUs and reduced motion all use the existing still
// image. A generation counter prevents late imports from reviving old state.
function dispose() {
  generation++
  engine?.destroy()
  engine = null
  body.dataset.quality = 'fallback'
  canvas.hidden = true
}
async function configure() {
  dispose()
  staged = desktop.matches
  body.classList.toggle('staged', staged)
  scenes.forEach((scene) => {
    scene.inert = false
    scene.removeAttribute('style')
  })
  lastTime = 0
  goToChapter(current, true)
  if (!staged) {
    scenes[current].scrollIntoView()
    return
  }
  scrollTo(0, 0)
  if (reduce.matches || navigator.connection?.saveData) return
  const token = generation
  try {
    const image = document.querySelector('.room img')
    const [{ room }] = await Promise.all([import('./room.js'), image.decode()])
    if (token !== generation) return
    const instance = room(canvas, image, scenes)
    if (!instance) return
    engine = instance
    canvas.hidden = false
    schedule()
  } catch {
    if (token === generation) dispose()
  }
}
// On mobile the visible chapter follows the reader, including native swipes.
let scrollFrame = 0
addEventListener(
  'scroll',
  () => {
    if (staged || scrollFrame) return
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      if (staged) return
      let index = lastChapter
      while (index > 0 && scenes[index].getBoundingClientRect().top > innerHeight * 0.45) index--
      if (index !== current && index >= 0) {
        current = index
        updateNavigation()
      }
    })
  },
  { passive: true },
)
// Treat momentum as part of the current gesture until a short pause.
// Opposite input always resets the lock, even during a transition.
function canScroll(panel, step) {
  return step > 0 ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1 : panel.scrollTop > 1
}
let lastWheel = -Infinity,
  direction = 0,
  wheelDistance = 0,
  locked = false
addEventListener(
  'wheel',
  (e) => {
    if (!staged || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return
    const sign = Math.sign(e.deltaY),
      now = performance.now()
    if (now - lastWheel > (duration ? 350 : 200) || sign !== direction) {
      locked = false
      wheelDistance = 0
    }
    lastWheel = now
    direction = sign
    const scene = scenes[current]
    if (locked) {
      e.preventDefault()
      return
    }
    const pixels = e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? scene.clientHeight : 1)
    if (canScroll(scene, sign)) {
      if (!scene.contains(e.target)) {
        e.preventDefault()
        scene.scrollTop += pixels
      }
      wheelDistance = -Infinity // Require a fresh gesture after reaching the edge.
      return
    }
    e.preventDefault()
    wheelDistance += Math.abs(pixels)
    if (wheelDistance >= WHEEL_THRESHOLD) {
      locked = true
      goToChapter(current + direction)
    }
  },
  { passive: false },
)
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return
  const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1, PageUp: -1, PageDown: 1 }[e.key]
  if (!step || e.target.closest('input,textarea,select,[contenteditable],.tabs')) return
  const scene = scenes[current]
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) {
    if (!staged) return
    if (canScroll(scene, step)) {
      if (!scene.contains(e.target)) {
        e.preventDefault()
        scene.scrollTop += step * (e.key.startsWith('Page') ? scene.clientHeight * 0.9 : 40)
      }
      return
    }
  }
  e.preventDefault()
  if (!e.repeat) goToChapter(current + step, false, true)
})
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]')
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return
  const index = indexOf(link.hash)
  if (index >= 0) {
    e.preventDefault()
    goToChapter(index, false, true)
  }
})
prev.onclick = () => goToChapter(current - 1)
hint.onclick = next.onclick = () => goToChapter(current + 1)
// All financial panels are readable when scripts are disabled. Only hide
// the inactive ones once their controls work.
for (const tab of document.querySelectorAll('.tabs button')) {
  document.getElementById(tab.getAttribute('aria-controls')).hidden =
    tab.getAttribute('aria-pressed') !== 'true'
  tab.onclick = () => {
    for (const button of tab.parentNode.children) {
      button.setAttribute('aria-pressed', button === tab)
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== tab
    }
  }
}
// Pointer movement changes camera offset only, never chapter selection.
addEventListener(
  'pointermove',
  (e) => {
    if (!engine || body.dataset.quality === 'low' || e.pointerType !== 'mouse') return
    pointerX = e.clientX / innerWidth - 0.5
    pointerY = e.clientY / innerHeight - 0.5
    schedule()
  },
  { passive: true },
)
addEventListener('resize', schedule)
addEventListener('hashchange', () => goToChapter(Math.max(0, indexOf(location.hash))))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(frame)
    frame = lastTime = 0
  } else schedule()
})
// Event handlers belong to this document. Reuse them on back/forward
// cache restore, but release the GPU buffers and pending callbacks.
addEventListener('pagehide', () => {
  cancelAnimationFrame(scrollFrame)
  scrollFrame = 0
  cancelAnimationFrame(frame)
  frame = 0
  dispose()
})
addEventListener('pageshow', (e) => {
  if (e.persisted) configure()
})
canvas.addEventListener('webglcontextrestored', configure)
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  dispose()
})
reduce.onchange = desktop.onchange = configure
body.classList.add('ready', 'interactive')
configure()
