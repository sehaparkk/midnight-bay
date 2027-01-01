'use strict'
const button = (id) => document.getElementById(id)
const fullscreenButton = button('fullscreen')
const docRoot = document.documentElement
const requestFull = docRoot.requestFullscreen || docRoot.webkitRequestFullscreen
const exitFull = document.exitFullscreen || document.webkitExitFullscreen
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
let lock
async function keepAwake() {
  if (document.hidden || !isFull()) {
    await lock?.release()
    lock = null
  } else if (!lock || lock.released) {
    try {
      lock = await navigator.wakeLock?.request('screen')
      if (document.hidden || !isFull()) await lock?.release()
    } catch {
      /* Power saving or browser policy can prevent a screen lock. */
    }
  }
}
function syncFull() {
  const label = isFull() ? 'Exit fullscreen' : 'Enter fullscreen'
  fullscreenButton.title = label + ' (F)'
  fullscreenButton.setAttribute('aria-label', label)
  fullscreenButton.setAttribute('aria-pressed', isFull())
  keepAwake()
}
async function toggleFull() {
  if (fullscreenButton.hidden) return
  try {
    if (isFull()) await exitFull.call(document)
    else await requestFull.call(docRoot)
  } catch {
    syncFull()
  }
}
fullscreenButton.hidden = !(
  requestFull &&
  exitFull &&
  (document.fullscreenEnabled ?? document.webkitFullscreenEnabled)
)
document.addEventListener('fullscreenchange', syncFull)
document.addEventListener('webkitfullscreenchange', syncFull)

let hide = false,
  lastLaunch = -10,
  dragging = null
function userBurst(x, y, now) {
  if (now - lastLaunch < 0.14) return
  lastLaunch = now
  launch(clamp(x, 7, W - 7), clamp(y, 7, sea - 20), choose(['bloom', 'ring', 'willow', 'heart']))
}
function shoot(e) {
  const rect = bay.getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * W
  const y = ((e.clientY - rect.top) / rect.height) * H
  userBurst(x, y > sea ? H * (0.13 + Math.random() * 0.32) : y, performance.now() / 1000)
}
bay.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  dragging = e.pointerId
  bay.setPointerCapture(e.pointerId)
  shoot(e)
})
bay.addEventListener('pointermove', (e) => {
  if (e.pointerId === dragging) shoot(e)
})
bay.onlostpointercapture =
  bay.onpointercancel =
  bay.onpointerup =
    () => {
      dragging = null
    }
function preview() {
  if (Date.now() < MIDNIGHT) setPreview(previewAt === null, performance.now() / 1000)
}
for (const [id, act] of Object.entries({
  binary: toggleBinary,
  show: preview,
  fullscreen: toggleFull,
  sound: toggleSound,
})) {
  button(id).addEventListener('click', (e) => {
    if (e.detail) button(id).blur()
    act()
  })
}
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
  switch (e.key.toLowerCase()) {
    case ' ':
      if (e.target.tagName === 'BUTTON') return
      userBurst(
        W * (0.12 + Math.random() * 0.76),
        H * (0.12 + Math.random() * 0.34),
        performance.now() / 1000,
      )
      break
    case 'b':
      toggleBinary()
      break
    case 'p':
      preview()
      break
    case 'm':
      toggleSound()
      break
    case 'f':
      toggleFull()
      break
    case 'h':
      hide = !hide
      button('controls').hidden = hide
      break
    case 'escape':
      if (previewAt !== null) setPreview(false)
      hide = false
      button('controls').hidden = false
      return
    default:
      return
  }
  e.preventDefault()
})

function layout() {
  const aspect = innerWidth / innerHeight
  H = round(clamp(538 / aspect, 360, 558))
  W = round(H * aspect)
  portrait = W / H < 0.94
  sea = round(H * (portrait ? 0.718 : 0.698))
  bay.width = W
  bay.height = H
  screenPen.imageSmoothingEnabled = false
  sizeBinary()
  sizeClock()
  buildSky()
  setDawn()
  makeCity()
  setWater()
  makeDock()
}
let previous = 0
const origin = performance.now()
function render(now, wall) {
  const dt = clamp((now - previous) * 0.001, 0, 0.075)
  previous = now
  const t = (now - origin) * 0.001 * (reduceMotion ? 0.15 : 1)
  perform(wall, now * 0.001)
  dawnTime(wall, now * 0.001)
  sky(t)
  sunrise(t)
  drawFireworks(dt)
  hillsAtDawn()
  city(t)
  water(t)
  sunOnWater(t)
  reflectedLight(t)
  ducks(t)
  spectators(t)
  drawClock(getSeconds(wall), hide)
  if (binary) drawBinary()
}
function loop(now) {
  const wall = Date.now()
  // Poll the wall clock on every frame. Never advance a countdown by subtracting ticks.
  if (now - previous >= 1000 / 32 || (!wasMidnight && wall >= MIDNIGHT)) render(now, wall)
  else drawClock(getSeconds(wall), hide)
  requestAnimationFrame(loop)
}
let resizeTimer
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    layout()
    render(performance.now(), Date.now())
  }, 110)
})
document.addEventListener('visibilitychange', () => {
  keepAwake()
  if (!document.hidden) render(performance.now(), Date.now())
})
layout()
render(performance.now(), Date.now())
requestAnimationFrame(loop)
