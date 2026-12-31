'use strict'
// The landscape and every animated sprite share a low-resolution pixel grid.
const bay = document.querySelector('#bay')
const screenPen = bay.getContext('2d', { alpha: false, willReadFrequently: true })
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const { sin, cos, abs, min, max, round, floor, ceil, pow, sqrt, PI } = Math
const circle = 2 * PI
const clamp = (x, start = 0, end = 1) => max(start, min(x, end))
const mix = (a, b, f) => a + (b - a) * f
const navy = '#050a14',
  ink = '#02060d',
  cream = '#fff1d1',
  gold = '#ffc173',
  salmon = '#fc4c3f',
  mint = '#58c4d8'
let W,
  H,
  sea,
  portrait,
  g = screenPen
function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
}
let rand = seeded(414)
const int = (a, b) => a + floor(rand() * (b - a + 1))
const pick = (arr) => arr[floor(rand() * arr.length)]
function raster(w, h, draw, seed = 1) {
  const c = document.createElement('canvas'),
    previous = g,
    oldRand = rand
  c.width = w
  c.height = h
  g = c.getContext('2d')
  g.imageSmoothingEnabled = false
  rand = seeded(seed)
  draw()
  g = previous
  rand = oldRand
  return c
}
function at(x, y, fn) {
  g.save()
  g.translate(round(x), round(y))
  fn()
  g.restore()
}
function blit(c, x = 0, y = 0) {
  g.drawImage(c, round(x), round(y))
}
function box(x, y, w, h, col) {
  g.fillStyle = col
  g.fillRect(round(x), round(y), round(w), round(h))
}
function px(x, y, col) {
  box(x, y, 1, 1, col)
}
function segment(x, y, u, v, col, thickness = 1) {
  const n = ceil(max(abs(u - x), abs(v - y))) || 1
  for (let i = 0; i <= n; i++) box(mix(x, u, i / n), mix(y, v, i / n), thickness, thickness, col)
}
function disk(x, y, rx, ry, col) {
  for (let i = -ry; i <= ry; i++) {
    const w = round(rx * sqrt(1 - (i * i) / (ry + 0.2) ** 2))
    box(x - w, y + i, w * 2 + 1, 1, col)
  }
}
function polygon(col, ...p) {
  const ys = p.filter((v, i) => i % 2 === 1)
  for (let y = ceil(min(...ys)); y < max(...ys); y++) {
    const hit = []
    for (let i = 0; i < p.length; i += 2) {
      const j = (i + 2) % p.length
      if (y < p[i + 1] !== y < p[j + 1])
        hit.push(round(mix(p[i], p[j], (y - p[i + 1]) / (p[j + 1] - p[i + 1]))))
    }
    hit.sort((a, b) => a - b)
    for (let i = 0; i < hit.length; i += 2) box(hit[i], y, hit[i + 1] - hit[i] + 1, 1, col)
  }
}
function shade(x, y, w, h, colors) {
  const gradient = g.createLinearGradient(0, y, 0, y + h)
  colors.forEach((col, i) => gradient.addColorStop(i / (colors.length - 1), col))
  box(x, y, w, h, gradient)
}
function gleam(x, y, r, color = cream) {
  box(x - r, y, 2 * r + 1, 1, color)
  box(x, y - r, 1, 2 * r + 1, color)
  if (r >= 4) box(x - 1, y - 1, 3, 3, color)
}
const haloMaps = new Map()
function halo(x, y, r, color, amount = 0.42, ratio = 1) {
  if (amount <= 0) return
  let map = haloMaps.get(color)
  if (!map) {
    map = raster(64, 64, () => {
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      grad.addColorStop(0, color)
      grad.addColorStop(0.17, color + 'a0')
      grad.addColorStop(0.44, color + '49')
      grad.addColorStop(1, color + '00')
      box(0, 0, 64, 64, grad)
    })
    haloMaps.set(color, map)
  }
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha *= min(1, amount)
  g.drawImage(map, round(x - r), round(y - r * ratio), round(2 * r + 1), round(2 * r * ratio + 1))
  g.restore()
}
function stamps(x, y, rows, palette) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (palette[row[i]]) px(x + i, y + j, palette[row[i]])
  })
}
function light(x, y, color = gold, r = 5, a = 0.54) {
  halo(x, y, r, color, a)
  px(x, y, color)
}
