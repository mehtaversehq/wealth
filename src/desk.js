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
const indexOf = (hash) => scenes.findIndex((s) => '#' + s.id === hash)
let current = Math.max(0, indexOf(location.hash)),
  staged = false,
  engine,
  generation = 0
const weights = new Float32Array(5),
  start = new Float32Array(5)
let frame = 0,
  began = 0,
  duration = 0,
  mx = 0,
  my = 0,
  x = 0,
  y = 0,
  lastTime = 0
const clamp = (n) => Math.max(0, Math.min(n, 4))
function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(tick)
}
function tick(time) {
  frame = 0
  const t = duration ? Math.min(1, Math.max(0, (time - began) / duration)) : 1
  const f = t * t * (3 - 2 * t)
  for (let i = 0; i < 5; i++) {
    weights[i] = start[i] * (1 - f) + (i === current ? f : 0)
    if (staged) {
      const style = scenes[i].style
      style.visibility = weights[i] ? 'visible' : 'hidden'
      style.opacity = Math.max(0, weights[i] * 1.6 - 0.6)
      style.transform = 'translateY(' + (1 - weights[i]) * 14 + 'px)'
    }
  }
  shade.style.setProperty('--dim', 1 - weights[0])
  x += (mx - x) * 0.24
  y += (my - y) * 0.24
  if (engine && !engine.draw(weights, x, y, lastTime ? time - lastTime : 0)) dispose()
  lastTime = time
  if (t < 1 || (engine && Math.abs(mx - x) + Math.abs(my - y) > 0.008)) schedule()
  else {
    duration = lastTime = 0
  }
}
function mark() {
  links.forEach((a, i) =>
    i === current ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'),
  )
  document.querySelector('.count b').textContent = '0' + (current + 1)
  document.querySelector('.points').inert = current !== 0 || !staged
  prev.disabled = current === 0
  next.disabled = current === 4
  hint.disabled = current === 4
  status.textContent = links[current].ariaLabel
  body.dataset.chapter = scenes[current].id
}
function go(n, instant = false, focus = false) {
  n = clamp(n)
  const changed = current !== n
  current = n
  mark()
  if (!staged) {
    if (focus) scenes[n].focus({ preventScroll: true })
    if (!instant) scenes[n].scrollIntoView({ behavior: reduce.matches ? 'instant' : 'smooth' })
    return
  }
  scenes.forEach((s, i) => (s.inert = i !== current))
  if (changed) scenes[n].scrollTop = 0
  if (focus) {
    scenes[n].style.visibility = 'visible'
    scenes[n].focus({ preventScroll: true })
  }
  start.set(weights)
  duration = instant || reduce.matches ? 0 : Math.max(140, 620 * (1 - weights[current]))
  began = performance.now()
  schedule()
}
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
  scenes.forEach((s) => {
    s.inert = false
    s.removeAttribute('style')
  })
  go(current, true)
  if (!staged) {
    scenes[current].scrollIntoView()
    return
  }
  scrollTo(0, 0)
  if (reduce.matches || navigator.connection?.saveData) return
  const token = generation
  try {
    const { room } = await import('./room.js')
    if (token !== generation) return
    const instance = await room(canvas)
    if (token !== generation) {
      instance?.destroy()
      return
    }
    if (!instance) return
    engine = instance
    canvas.hidden = false
    schedule()
  } catch {
    dispose()
  }
}
let scrollFrame = 0
addEventListener(
  'scroll',
  () => {
    if (staged || scrollFrame) return
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      if (staged) return
      const n = scenes.findLastIndex((s) => s.getBoundingClientRect().top <= innerHeight * 0.45)
      if (n !== current && n >= 0) {
        current = n
        mark()
      }
    })
  },
  { passive: true },
)
let lastWheel = -Infinity,
  dir = 0,
  amount = 0,
  locked = false
addEventListener(
  'wheel',
  (e) => {
    if (!staged || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return
    const sign = Math.sign(e.deltaY),
      now = performance.now()
    if (now - lastWheel > (duration ? 350 : 200) || sign !== dir) {
      locked = false
      amount = 0
    }
    lastWheel = now
    dir = sign
    const s = scenes[current]
    if (locked) {
      e.preventDefault()
      return
    }
    if (sign === 1 ? s.scrollTop + s.clientHeight < s.scrollHeight - 1 : s.scrollTop > 1) {
      if (!s.contains(e.target)) {
        e.preventDefault()
        s.scrollTop += e.deltaY * (e.deltaMode ? 20 : 1)
      }
      amount = -Infinity
      return
    }
    e.preventDefault()
    amount += Math.abs(e.deltaY) * (e.deltaMode ? 20 : 1)
    if (amount >= 32) {
      locked = true
      go(current + dir)
    }
  },
  { passive: false },
)
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.defaultPrevented) return
  const step = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1, PageUp: -1, PageDown: 1 }[e.key]
  if (!step || e.target.closest('input,textarea,select,[contenteditable],.tabs')) return
  const s = scenes[current]
  if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) {
    if (!staged || (step > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 1 : s.scrollTop > 1)) return
  }
  e.preventDefault()
  if (!e.repeat) go(current + step, false, true)
})
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]')
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return
  const n = indexOf(link.hash)
  if (n >= 0) {
    e.preventDefault()
    go(n, false, true)
  }
})
prev.onclick = () => go(current - 1)
hint.onclick = next.onclick = () => go(current + 1)
for (const tab of document.querySelectorAll('.tabs button')) {
  tab.onclick = () => {
    for (const b of tab.parentNode.children) {
      b.setAttribute('aria-pressed', b === tab)
      document.getElementById(b.getAttribute('aria-controls')).hidden = b !== tab
    }
  }
}
addEventListener(
  'pointermove',
  (e) => {
    if (!engine || body.dataset.quality === 'low' || e.pointerType !== 'mouse') return
    mx = e.clientX / innerWidth - 0.5
    my = e.clientY / innerHeight - 0.5
    schedule()
  },
  { passive: true },
)
addEventListener('resize', schedule)
addEventListener('hashchange', () => go(Math.max(0, indexOf(location.hash))))
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(frame)
    frame = lastTime = 0
  } else schedule()
})
addEventListener('pagehide', () => {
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
