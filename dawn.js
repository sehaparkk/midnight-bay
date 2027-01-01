'use strict'
// Use the same absolute Pacific deadline as the countdown. The short preview
// has its own time base and dissolves back into night without rewinding the sun.
const dawn = {}
function setDawn() {
  const x = round(W * 0.46)
  const ridge = sea - round(0.824 * min(W * 0.305, H * 0.272)) - 2
  const r = round(min(H * 0.048, W * 0.068))
  Object.assign(dawn, { x, ridge, r, light: 0, visible: 0, amount: 0 })
  dawn.sky = raster(
    W,
    sea,
    () => {
      const gradient = g.createLinearGradient(0, 0, 0, ridge)
      for (const [step, color] of [
        [0, '#060e22'],
        [0.37, '#0b1025'],
        [0.55, '#1c143b'],
        [0.68, '#40204e'],
        [0.77, '#90315b'],
        [0.845, '#c94949'],
        [0.91, '#fa7035'],
        [0.99, '#ffa74e'],
      ])
        gradient.addColorStop(step, color)
      box(0, 0, W, sea, gradient)
      halo(x, ridge, W * 0.36, '#ff7321', 0.48, 0.67)
      for (let i = 0; i < 82; i++) {
        const y = int(round(ridge * 0.66), ridge + 20)
        const left = int(-28, W)
        const width = int(3, 45)
        box(left, y, width, 1, pick(['#ffbc6733', '#ff83603b', '#6f26594a']))
      }
    },
    4321,
  )
  dawn.terrain = raster(W, sea, () => {
    blit(hills)
    g.globalCompositeOperation = 'source-atop'
    const grad = g.createLinearGradient(0, ridge - r, 0, sea - 9)
    grad.addColorStop(0, '#922d48a5')
    grad.addColorStop(0.43, '#a6384350')
    grad.addColorStop(1, '#1c172003')
    box(0, 0, W, sea, grad)
  })
}

function dawnTime(wall, t) {
  const live = wall >= MIDNIGHT
  if (!live && previewAt === null) {
    dawn.light = dawn.visible = dawn.amount = 0
    return
  }
  const seconds = live ? (wall - MIDNIGHT) * 0.001 : t - previewAt
  const p = clamp(seconds / (live ? 50 : 10))
  const amount = live ? 1 : clamp((15 - seconds) / 2.3)
  const rise = 1 - (1 - p) ** 2.35
  dawn.amount = amount
  dawn.light = amount * (1 - (1 - p) ** 5)
  const travel = (portrait ? 2.75 : 2.18) * dawn.r
  dawn.y = round(dawn.ridge + dawn.r - 1 - travel * rise)
  dawn.visible = amount * clamp(0.06 + rise * 1.38)
}

function sunrise(t) {
  const { x, y, r, ridge, amount, light } = dawn
  if (!amount) return
  g.save()
  g.globalAlpha = light
  blit(dawn.sky)
  // Overlapping wisps catch the first light along their lower edges.
  g.globalAlpha = light * 0.72
  for (const c of clouds) {
    if (c.y < ridge * 0.47) continue
    const u = c.x + sin(t * c.speed * 0.038 + c.phase) * 17
    const v = c.y + c.img.height - 6
    blit(c.img, u, c.y)
    box(u + c.img.width * 0.12, v, c.img.width * 0.53, 1, '#ee7246')
    box(u + c.img.width * 0.34, v + 2, c.img.width * 0.58, 1, '#ff9a5988')
  }
  g.globalAlpha = amount
  halo(x, y, r * 6.8, '#fd4f14', 0.43)
  halo(x, y, r * 3, '#ffad29', 0.78)
  for (let dy = -r; dy <= r; dy++) {
    const w = round(sqrt(max(0, r * r - dy * dy)))
    const col = dy < r * 0.15 ? '#fffeed' : dy < r * 0.5 ? '#fff599' : '#ffdd61'
    box(x - w, y + dy, w * 2 + 1, 1, col)
    px(x - w, y + dy, '#ffe67d')
    px(x + w, y + dy, '#ffe67d')
  }
  halo(x, y, r * 1.68, '#ffe16b', 0.46)
  g.restore()
}
function hillsAtDawn() {
  blit(hills)
  if (!dawn.amount) return
  const { x, y, r, ridge, visible, light } = dawn
  g.globalAlpha = light
  blit(dawn.terrain)
  g.globalAlpha = 1
  halo(x, ridge, r * 3.9, '#ff5424', visible * 0.47, 0.92)
  halo(x, y + r * 0.56, r * 2.6, '#ff8b32', visible * 0.38, 0.62)
  halo(x, ridge - 2, r * 3.6, '#ffb530', visible * 0.25, 0.084)
}

function sunOnWater(t) {
  const { x, r, visible } = dawn
  if (!visible) return
  const depth = H - sea
  halo(x, sea + 3, r * 2.45, '#fc7526', 0.34 * visible, 1.9)
  for (let j = 1; j < depth; j++) {
    const f = j / depth
    const a = sin(t * 1.72 + 4.72 * j) + cos(j * 1.5 - t * 1.14)
    const dx = a * (1 + f * r * 0.7)
    const w = r * (1 + 0.72 * f) * (0.32 + 0.25 * sin(j * 17 + t * 1.43))
    g.globalAlpha = visible * (1 - f) ** 1.4 * (0.65 + 0.27 * cos(j * 8.5 + t * 1.83))
    box(x + dx - w, sea + j, w * 2 + 1, 1, j % 4 === 0 ? '#ffe797' : '#f86922')
    box(x + dx * 1.8 + w, sea + j, 2 + w * 0.4, 1, '#fb954c')
  }
  g.globalAlpha = 1
}
