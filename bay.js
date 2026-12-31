'use strict'
let reflection, waveRows, ferrySprite, deck, dockX, dockY, harborLights
const shoreReflections = [
  [0.107, '#ff824b', 0.65],
  [0.145, '#ff4a16', 0.7],
  [0.236, '#ffa659', 0.45],
  [0.326, '#ff8f36', 0.71],
  [0.438, '#ffb35c', 0.3],
  [0.584, '#97cfe0', 0.4],
  [0.643, '#ffb878', 0.45],
  [0.718, '#f44538', 0.35],
  [0.757, '#ffac66', 0.71],
  [0.819, '#74c8ef', 0.48],
  [0.84, '#349fdd', 0.4],
  [0.883, '#48c5e8', 0.86],
  [0.896, '#419bf7', 0.4],
  [0.958, '#a4cde0', 0.45],
]
function setWater() {
  const depth = H - sea
  reflection = screenPen.createImageData(W, depth)
  const noise = seeded(831)
  waveRows = Array.from({ length: depth }, (_, j) => {
    const f = j / depth
    const strips = []
    for (let x = -14; x < W + 14;) {
      const width = 1 + floor((0.2 + noise()) * (3 + f * 13))
      strips.push({ x, width, offset: noise() * circle, tilt: noise() - 0.5, speed: 0.49 + noise() })
      x += width
    }
    return { strips, rate: 0.85 + noise(), phase: circle * noise() }
  })
  harborLights = []
  for (let i = 0; i < W * 1.4; i++) {
    const x = noise() * W,
      y = noise() ** 1.7 * depth * 0.87
    const nearBridge = x < W * 0.42
    const nearCity = x > W * 0.6
    const col = nearBridge
      ? ['#e46129', '#ffa45e', '#e8a464', '#d1482c']
      : nearCity
        ? ['#87bad8', '#e2b88a', '#529acf', '#639cbe']
        : ['#6993ad', '#8fb9c6', '#427491']
    harborLights.push([x, y, col[floor(noise() * 4)], 1 + noise() * 6, noise() * circle])
  }
}
// Sample the live pixels above the waterline. Contiguous horizontal fragments
// share a slope so the bridge and fireworks ripple in broken bands.
function water(t) {
  const h = H - sea
  const scene = screenPen.getImageData(0, 0, W, sea).data
  const pixels = reflection.data
  for (let j = 0; j < h; j++) {
    const { strips, rate, phase } = waveRows[j],
      f = j / h
    const swell = sin(phase + rate * t * 1.5)
    const sh = 1 - f
    const ambient = [1 + 2 * sh, 4 + 4 * sh, 9 + 7 * sh]
    for (const s of strips) {
      const a = s.offset + t * s.speed
      const u = sin(a),
        v = cos(a * 0.83)
      const x0 = clamp(s.x, 0, W),
        x1 = clamp(s.x + s.width, 0, W)
      const row = clamp(
        sea - 2 - round((j + 0.5) * (1.43 + v * 0.46 + s.tilt * 0.98) + swell * (2 + j * 0.115) + u * 3),
        0,
        sea - 1,
      )
      const offset = round((u + swell) * (1 + f * 13) + s.tilt * (3 + f * 18))
      const amp = clamp((0.48 + u * 0.135 + v * 0.12 + s.tilt * 0.25) * (1 - f * 0.84), 0.06, 0.89)
      const sparkle = (u > 0.74 ? 6 : 0) * sh + v * 2.5
      for (let x = x0; x < x1; x++) {
        const sample = (row * W + clamp(x + offset, 0, W - 1)) * 4
        const out = (j * W + x) * 4
        pixels[out] = ambient[0] + scene[sample] * amp + sparkle * 0.63
        pixels[out + 1] = ambient[1] + scene[sample + 1] * amp + sparkle * 0.64
        pixels[out + 2] = ambient[2] + scene[sample + 2] * amp + sparkle
        pixels[out + 3] = 255
      }
    }
  }
  screenPen.putImageData(reflection, 0, sea)
  // Thin broken shafts beneath the bridge lamps, the wheel and the tower crowns.
  for (const [u, color, strength] of shoreReflections) {
    const cx = round(u * W)
    for (let i = 0; i < h * 0.78; i++) {
      const f = i / h
      const slope = sin(i * 11.785 + u * 39 + t * 1.52) + 0.75 * cos(i * 4.72 - t * 1.7 + cx)
      const alpha = max(0, sin(i * 23.64 + t * 0.88 + cx))
      if (alpha < 0.07) continue
      g.globalAlpha = (1 - f * 1.18) ** 2 * strength * alpha
      const left = cx + slope * (1.5 + f * 11)
      const len = 1 + alpha * (2 + f * 12)
      box(left - len / 2, sea + i, len, 1, color)
    }
  }
  g.globalAlpha = 1
  for (const [x, y, c, width, phase] of harborLights) {
    const amp = sin(phase + t * 1.78)
    if (amp < 0.1) continue
    g.globalAlpha = amp * 0.46 * (1 - y / h)
    box(x + amp * 3, sea + y, width, 1, c)
  }
  g.globalAlpha = 1
  for (const [x, y, c, p] of windowsLit) {
    const d = sea - y
    if (d < h && sin(t * 1.42 + p) > 0.38) {
      g.globalAlpha = 0.27
      box(x + sin(t * 0.73 + p) * 4, sea + d * 0.77, 4, 1, c)
    }
  }
  g.globalAlpha = 1
}
function createFerry() {
  return raster(
    64,
    32,
    () => {
      polygon('#02040a', 1, 23, 60, 23, 54, 30, 7, 30)
      box(4, 24, 51, 1, '#ef562e')
      box(6, 19, 47, 4, '#c46948')
      box(10, 13, 40, 7, '#ecd89b')
      box(12, 14, 36, 5, '#142438')
      for (let x = 12; x < 49; x += 4) {
        box(x, 15, 3, 3, pick(['#ffd474', '#ffb349', '#ffef9b']))
        box(x - 3, 20, 3, 2, pick(['#dc7735', '#ffbf47']))
      }
      box(8, 11, 44, 2, '#2a203c')
      box(9, 11, 41, 1, '#ff9562')
      box(15, 8, 12, 3, navy)
      box(33, 6, 12, 5, navy)
      box(35, 7, 9, 2, '#7fcffb')
      box(38, 7, 1, 2, navy)
      box(22, 4, 4, 7, navy)
      box(22, 6, 4, 2, salmon)
      box(31, 1, 1, 10, ink)
      box(31, 2, 5, 2, salmon)
      light(31, 1, cream, 4)
      light(49, 17, cream, 6)
      light(6, 19, salmon, 6)
      halo(29, 18, 23, '#ff953a', 0.38, 0.34)
    },
    891,
  )
}
function ferry(t) {
  const x = ((W * 0.76 + t * 3.5) % (W + 155)) - 95
  const y = sea + round((H - sea) * 0.33) + round(sin(t * 1.3))
  const s = portrait ? 0.65 : 1
  at(x, y, () => {
    g.scale(s, s)
    for (let i = 0; i < 35; i++) {
      const a = cos(i * 4.1 + t * 2)
      const b = (i * 173) % 79
      g.globalAlpha = 0.1 + 0.46 * (1 - b / 79)
      box(7 - b + a * 3, (i * 47) % 6, 2 + b * 0.14, 1, '#87b1ce')
    }
    g.globalAlpha = 1
    blit(ferrySprite, 0, -29)
    for (let i = 0; i < 8; i++) {
      const a = sin(i * 2.85 + t * 1.14)
      g.globalAlpha = 0.62 - i * 0.069
      box(12 + a * 5, i * 2 + 2, 31 - i * 3, 1, i % 2 ? '#f95534' : '#ffc45c')
    }
    g.globalAlpha = 1
    box(49, 0, 9, 1, '#ffcd9c')
    halo(51, -7, 10, '#ffbc53', 0.35)
  })
}
function post(x, y, h) {
  box(x - 3, y - h, 7, h + 9, ink)
  box(x - 2, y - h, 2, h + 2, '#231a1b')
  box(x - 2, y - h + 2, 1, h - 3, '#865036')
  box(x - 4, y - h - 1, 9, 3, '#20151e')
  box(x - 3, y - h - 2, 6, 1, '#9e5a38')
  box(x - 3, y - h + 4, 7, 2, '#573723')
}
function lantern(x, y) {
  box(x - 6, y - 13, 13, 13, ink)
  polygon(ink, x - 8, y - 13, x, y - 20, x + 8, y - 13)
  box(x - 8, y - 14, 17, 2, '#381933')
  box(x - 4, y - 12, 9, 11, '#ff902b')
  box(x - 3, y - 11, 7, 8, '#fff893')
  box(x, y - 12, 1, 11, '#aa4d32')
  px(x, y - 21, cream)
  halo(x, y - 7, 27, '#ff8526', 0.59)
  halo(x, y - 8, 10, '#ffb442', 0.74)
}
function makeDock() {
  const y = (dockY = round(H * (portrait ? 0.917 : 0.891)))
  const x = (dockX = round(min(W * (portrait ? 0.46 : 0.256), 176)))
  deck = raster(
    W,
    H,
    () => {
      for (let i = 0; i < x; i += 29) {
        box(i, y + 5, 8, 54, ink)
        box(i + 2, y + 15, 1, 39, '#41203f')
      }
      polygon(ink, 0, y, x, y, x + 18, y + 14, x + 18, y + 20, 0, y + 29)
      for (let i = 0; i < 5; i++) {
        const a = y + i * 3
        box(0, a, x + i * 4, 2, i === 0 ? '#573723' : '#161520')
        box(0, a, x + i * 4, 1, i === 0 ? '#7a4230' : '#331e22')
        for (let j = 0; j < 13; j++) box(int(0, x - 14), a, int(2, 15), 1, i % 3 ? '#1f171b' : '#54332b')
      }
      box(0, y + 14, x + 17, 1, '#090b12')
      const end = x + 14
      post(end, y + 14, 22)
      post(x - 59, y + 4, 20)
      post(6, y + 7, 21)
      const a = max(6, x - 109)
      if (x > 125) post(a, y + 5, 18)
      for (let i = 0; i < x - 59; i++) {
        const part = x > 125 ? (i < a ? i / a : (i - a) / 50) : i / (x - 59)
        const b = y - 9 + round(6 * sin(part * PI))
        box(i, b, 1, 2, ink)
        if (i % 7 === 0) light(i, b + 3, pick([gold, salmon, '#ffad55']), 5)
      }
      lantern(x - 59, y - 18)
      // Tufts of grass and stones frame the viewing point.
      for (let i = 0; i < W; i++) {
        const u = i / W
        const amount = max(0, 1 - u / (portrait ? 0.17 : 0.215))
        const height = round(2 + amount * H * 0.132 + max(0, u - 0.74) * H * 0.16 + 2 * sin(i * 0.07))
        box(i, H - height, 1, height, '#010409')
        if (rand() < 0.25 && height > 5) {
          const a = int(-3, 4)
          segment(i, H - height, i + a, H - height - int(2, round(height * 0.46)), ink)
          if (i % 5 === 0) px(i + a, H - height - 4, '#985158')
        }
      }
      for (let i = 0; i < 28; i++) {
        const u = int(0, round(x * 0.42))
        disk(u, H - int(0, 6), int(1, 8), int(2, 5), '#02060b')
      }
    },
    952,
  )
}
function spectators(t) {
  blit(deck)
  // Tiny silhouettes seen from behind. Boots swing independently over the pier.
  const y = dockY
  const x = dockX - 25
  at(x, y, () => {
    for (let j = 0; j < 2; j++) {
      const h = j ? 1 : 0
      const a = j ? 4 : -7
      const c = j ? '#276282' : '#b03249'
      const edge = j ? '#87c3dc' : '#ff7359'
      for (let k = 0; k < 2; k++) {
        const dx = round(sin(t * 1.86 + j * 3 + k * 2) * 1.5)
        segment(a + k * 4 - 3, 1, a + dx + k * 4 - 3, 6 + h, '#070a1d', 3)
        box(a + dx + k * 4 - 3, 7 + h, 4, 1, '#0f0b14')
      }
      box(a - 5, -10 - h, 11, 12 + h, ink)
      box(a - 4, -10 - h, 8, 10 + h, c)
      box(a - 4, -8, 1, 7, edge)
      box(a - 3, -8, 7, 8, '#160e1180')
      box(a - 5, -11 - h, 11, 3, ink)
      box(a - 4, -11 - h, 9, 2, j ? '#bf644b' : '#ef9155')
      disk(a, -16 - h, 5, 5, ink)
      if (j) {
        box(a - 5, -16 - h, 1, 4, '#ad6a55')
        box(a - 3, -21 - h, 6, 1, '#1b1016')
        box(a - 4, -17 - h, 1, 4, '#49213c')
      } else {
        disk(a, -18, 5, 4, '#bd3346')
        box(a - 4, -21, 8, 1, '#fc6b4e')
        box(a - 6, -18, 12, 2, '#ff8553')
        disk(a - 1, -24, 2, 2, '#ffe6a1')
        for (let i = 0; i < 10; i++) {
          const b = -10 + round(sin(i * 0.54 - t * 2) * i * 0.16)
          box(a - 5 - i, b, 1, 2, '#e44849')
        }
      }
    }
    // A cat with an idle tail.
    disk(18, -4, 4, 5, ink)
    box(14, -11, 8, 6, ink)
    box(14, -13, 2, 3, ink)
    box(20, -13, 2, 3, ink)
    px(14, -12, '#f49b69')
    box(15, -6, 6, 1, '#bf4c3e')
    segment(20, -1, 25, -1, ink, 2)
    segment(25, -1, 27, -5 + round(2 * cos(t * 2.2)), ink, 2)
    halo(-34, -25, 24, '#ff9e35', 0.12 + 0.06 * sin(t * 4))
  })
}
