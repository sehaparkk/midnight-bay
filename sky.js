'use strict'
let night, hills, starfield, clouds, comets, nextComet
function moon(x, y, r) {
  halo(x, y, r * 5.4, '#639ce0', 0.1)
  halo(x, y, r * 2.3, '#89c7ff', 0.19)
  // Crescent with a stepped rim and a silver edge.
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const edge = Math.hypot(i, j) / r
      const cover = Math.hypot(i - r * 0.4, j + r * 0.29) / r
      if (edge > 1.01 || cover < 0.88) continue
      let col = edge > 0.94 || cover < 0.93 ? '#99b8d8' : j > r * 0.55 ? '#c0d9ef' : '#e8f4fc'
      if (rand() < 0.07 && j > 0) col = '#bad9ee'
      px(x + i, y + j, col)
    }
}
function puff(w, h, colors, seed) {
  return raster(
    w,
    h + 6,
    () => {
      const shape = Array.from({ length: 11 }, (_, i) => ({
        x: rand(),
        r: rand() * 0.09 + 0.04,
        h: rand() * 0.73 + 0.2,
      }))
      for (let i = 0; i < w; i++) {
        const x = i / w
        let top = 0.035
        for (const l of shape) top = max(top, l.h * sqrt(max(0, 1 - ((x - l.x) / l.r) ** 2)))
        top *= pow(sin(PI * x), 0.55)
        const bottom = round(h + 0.84 * sin(i * 0.15) + 0.6 * cos(i * 0.22))
        const depth = max(1, round(top * h))
        box(i, bottom - depth, 1, depth, colors[0])
        const lip = max(1, round(depth * 0.33 * sin(i * 0.06 + 5) + depth * 0.4))
        box(i, bottom - lip, 1, lip, colors[1])
        if ((i + 6) % 31 < 23) px(i, bottom, colors[2])
        if (i % 11 === 0) box(i, bottom + int(1, 4), int(3, 18), 1, colors[int(1, 2)])
      }
    },
    seed,
  )
}
function buildSky() {
  starfield = []
  clouds = []
  comets = []
  nextComet = 9
  night = raster(
    W,
    sea + 1,
    () => {
      const gradient = g.createLinearGradient(0, 0, 0, sea)
      for (const [f, c] of [
        [0, '#010409'],
        [0.18, '#030810'],
        [0.42, '#060e1d'],
        [0.6, '#0a192d'],
        [0.72, '#102840'],
        [0.83, '#173b54'],
        [0.93, '#2d4e61'],
        [1, '#515765'],
      ])
        gradient.addColorStop(f, c)
      box(0, 0, W, sea + 1, gradient)
      // Skyglow behind the downtown towers and a dim band of fog at the narrows.
      halo(W * 0.8, sea * 0.79, H * 0.48, '#2277ac', 0.24, 0.75)
      halo(W * 0.24, sea * 0.88, H * 0.43, '#95514f', 0.18, 0.38)
      halo(W * 0.49, sea * 0.91, H * 0.37, '#f19258', 0.21, 0.21)
      // Broken banks of sky dust, densest around the edges.
      for (let i = 0; i < W * 1.3; i++) {
        const x = int(0, W),
          y = sea * (0.28 + 0.13 * sin((x / W) * 8)) + int(-50, 50)
        if (abs(x / W - 0.5) < 0.26) continue
        halo(x, y, int(3, 22), pick(['#4d669a', '#174773']), 0.011)
      }
      for (let i = 0; i < (W * sea) / 385; i++) {
        const x = int(0, W),
          y = int(0, sea * 0.8),
          v = y / H,
          u = x / W
        const behindClock =
          v > (portrait ? 0.118 : 0.058) &&
          v < (portrait ? 0.34 : 0.365) &&
          abs(u - 0.5) < (portrait ? 0.45 : 0.285)
        const c = pick(['#8298ac', '#adb4c2', '#c0ddf5', '#a7caeb', '#c5ced7'])
        const power = rand()
        if (behindClock) continue
        if (power < 0.885) {
          g.globalAlpha = 0.1 + power * 0.35
          px(x, y, c)
          g.globalAlpha = 1
        } else {
          const size = power > 0.989 ? 1 : 0
          starfield.push({ x, y, size, color: c, phase: rand() * circle, speed: 0.43 + rand() * 1.5 })
        }
      }
      const mx = W * (portrait ? 0.81 : 0.844),
        my = H * (portrait ? 0.095 : 0.163)
      moon(round(mx), round(my), portrait ? 8 : 10)
      for (let i = 0; i < 52; i++) {
        const x = int(0, W),
          y = round(sea * rand() * 0.32 + sea * 0.57)
        if (y / sea < 0.72 && abs(x / W - 0.5) < 0.28) continue
        box(x, y, int(5, 44), 1, pick(['#3f628432', '#264a6960', '#0314266b', '#38729029']))
      }
      const types = [
        ['#08121f', '#0b1825', '#142638'],
        ['#091321', '#0d1b2d', '#172e43'],
        ['#0b1c2c', '#102537', '#1d384b'],
        ['#142c42', '#213b50', '#385461'],
      ]
      const bands = [
        [-0.07, 0.37, 0.23, 21, 0],
        [0.039, 0.43, 0.14, 9, 0],
        [0.82, 0.34, 0.24, 23, 0],
        [-0.04, 0.53, 0.37, 19, 1],
        [0.68, 0.52, 0.26, 13, 1],
        [0.83, 0.5, 0.3, 25, 1],
        [0.215, 0.7, 0.25, 12, 2],
        [0.53, 0.65, 0.18, 8, 2],
        [-0.05, 0.64, 0.22, 18, 2],
        [0.33, 0.8, 0.11, 4, 3],
        [0.56, 0.83, 0.19, 9, 3],
        [0.39, 0.74, 0.1, 4, 2],
      ]
      for (const [u, v, w, h, type] of bands) {
        clouds.push({
          x: W * u,
          y: sea * v - h,
          img: puff(round(max(42, W * w)), h, types[type], int(2, 65535)),
          speed: 0.33 + rand() * 0.7,
          phase: rand() * circle,
        })
      }
    },
    433,
  )
  hills = raster(
    W,
    sea + 1,
    () => {
      for (let layer = 0; layer < 4; layer++) {
        const c = ['#193044', '#112235', '#0a1726', '#07101d'][layer]
        let noise = 0
        for (let x = 0; x < W; x++) {
          const f = x / W
          noise = clamp(noise * 0.94 + rand() * 1.5 - 0.75, -3, 3)
          const r = 27 + 9 * sin(18 * f + layer * 2) + 4 * cos(f * 47 + layer) + 2 * sin(f * 88) + noise
          const height = round((r + 19 * abs(f - 0.49)) * (1 - layer * 0.22) * (portrait ? 0.82 : 1))
          const y = sea - height
          box(x, y, 1, height, c)
          if (layer > 0 && rand() < 0.4) {
            const h = int(1, 5)
            box(x, y - h, int(1, 4), h, c)
            if (rand() < 0.46) px(x, y - h + 1, pick(['#d19269', '#917960', '#6a9fc4']))
          }
          if (layer >= 2) {
            for (let i = 0; i < 3; i++)
              if (rand() < 0.28)
                light(x, int(y, sea), pick(['#d18b4f', '#ffd996', '#95bcdd', '#5e829a']), 3, 0.31)
          }
        }
      }
      // A radio tower on the far headland.
      const beacon = round(W * 0.465)
      for (let i = 0; i < 3; i++) box(beacon - 3 + i * 3, sea - 34 - int(2, 6), 1, 32, '#111a23')
      light(beacon, sea - 40, '#ff425c', 5)
    },
    455,
  )
}
function sky(t) {
  blit(night)
  for (const s of starfield) {
    const p = sin(t * s.speed + s.phase)
    g.globalAlpha = clamp(0.48 + p * 0.3)
    if (s.size > 0) {
      gleam(s.x, s.y, s.size, s.color)
      halo(s.x, s.y, 4 + s.size * 2, s.color, 0.19 + 0.13 * p)
      px(s.x, s.y, cream)
    } else px(s.x, s.y, s.color)
  }
  g.globalAlpha = 1
  if (t > nextComet && !reduceMotion) {
    comets.push({ x: int(0, W * 0.6), y: int(0, sea * 0.3), start: t })
    nextComet = t + 12 + rand() * 23
  }
  for (const comet of comets) {
    const u = t - comet.start
    if (u > 1.5) continue
    for (let i = 0; i < 45; i++) {
      g.globalAlpha = (1 - i / 45) * sin((PI * u) / 1.5)
      px(comet.x + u * 93 - i, comet.y + u * 34 - i * 0.37, '#def4ff')
    }
    g.globalAlpha = 1
  }
  comets = comets.filter((s) => t - s.start < 1.5)
  for (const c of clouds) blit(c.img, c.x + sin(t * c.speed * 0.038 + c.phase) * 17, c.y)
}
