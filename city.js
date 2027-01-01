'use strict'

let skyline, shoreline, windowsLit, beacons
const warmWindows = ['#ffcf85', '#f7e2a2', '#ffa849', '#efa175', '#ffffd6']

// Flat-topped, blue glass office blocks at 200 and 400 Spectrum Center.
// Two faces meet at a bright mullion. Thin horizontal bands mark the floors.
function spectrumTower(center, height, width, far = false) {
  const w = round(width),
    x = round(center - w / 2)
  const top = sea - round(height),
    split = round(w * (far ? 0.67 : 0.32))
  const h = sea - top
  shade(
    x,
    top,
    w,
    h,
    far ? ['#173853', '#0c1d36', '#081127'] : ['#215476', '#0e304d', '#0a1f33', '#050d19'],
  )
  shade(x + split, top, w - split, h, ['#10253b', '#071529', '#050a16'])
  for (let col = 1; col < w - 1; col += 3) {
    box(x + col, top + 3, 1, h - 3, col < split ? '#15405d' : '#142a40')
    if (rand() < 0.42) box(x + col + 1, top + 3, 1, h - 5, '#41608129')
  }
  for (let k = 0; k < 21; k++) {
    const py = top + 5 + floor(((h - 6) * k) / 21)
    const bright = rand() * 0.52 + 0.12
    box(x, py, w, 1, k === 0 ? '#53869e' : '#091725')
    box(x + 1, py + 1, w - 2, 1, '#476e8c55')
    for (let i = 2; i < w - 2; i += 3) {
      if (abs(i - split) < 2 || rand() > bright) continue
      const c = pick(['#3982b4', '#60b2d5', '#98d2e4', '#ffe6b0', '#ffd59b', '#cee2dc'])
      const tint = rand()
      box(x + i, py + 1, 2, h > 96 ? 2 : 1, tint > 0.65 ? c : c + '8f')
      if (tint < 0.17) windowsLit.push([x + i, py + 1, c, rand() * circle])
    }
  }
  box(x, top, 1, h, '#2f6485')
  box(x + split, top, 1, h, '#477b9b')
  box(x + w - 1, top, 1, h, '#2b495c')
  box(x, top, w, 1, '#87cffe')
  box(x + 1, top + 1, w - 2, 3, '#245576')
  for (let i = 2; i < w - 2; i += 3) box(x + i, top + 1, 2, 2, pick(['#6799af', '#4482a6', '#8fc1e4']))
  box(x, top + 4, w, 1, '#4582ac')
  halo(x + w * 0.5, top + 1, w * 0.78, '#3685bf', 0.45, 0.25)
  light(x + split, top, '#c2edff', 6)
  for (const px of [x + 3, x + w - 5]) beacons.push([px, top - 2])
}

function lowRise(x, w, h) {
  const y = sea - h
  box(x, y, w, h, '#060f1e')
  box(x, y, w, 1, '#346081')
  box(x + 1, y + 1, round(w * 0.26), h - 1, '#102135')
  box(x + 3, y - 2, round(w * 0.5), 2, '#091222')
  for (let row = y + 3; row < sea - 1; row += 4) {
    const start = int(1, 4)
    box(x + 1, row + 1, w - 2, 1, '#132b41')
    for (let i = start; i < w - 3; i += 4) {
      if (rand() < 0.6)
        box(x + i, row, 3, 1, pick(['#335373', '#9bc3df', '#446483', '#e4b57f', '#d6864e']))
    }
  }
}

function sycamore(x, base, size) {
  const y = base - size
  box(x - 1, y, 2, size, ink)
  for (let j = 0; j < 11; j++) {
    const u = x + int(-round(size * 0.5), round(size * 0.5))
    const v = y + int(-round(size * 0.4), round(size * 0.2))
    segment(x, base - 2, u, v, ink)
    const r = int(2, ceil(size * 0.36))
    disk(u, v, r, r, pick(['#030a13', '#08131a', '#05111a']))
    for (let i = 0; i < r; i++) box(u + int(-r, r), v - int(1, r + 2), 2, 2, '#0c1d24')
  }
}

// Tall fan palms. The crown is drawn frond by frond so it reads in silhouette
// against the sky and only catches a few pixels of light from the promenade.
function palm(x, base, height, lean, lit = false) {
  const h = round(height),
    width = max(1, round(h * 0.028))
  const y = base - h,
    cx = x + lean
  for (let i = 0; i < h; i++) {
    const u = round(x + lean * (i / h) ** 1.55)
    const w = width + floor((1 - i / h) * width)
    box(u - floor(w / 2), base - i, w, 1, i % 4 === 0 ? '#14121a' : '#030811')
    if (lit && i < 0.56 * h) {
      const glow = i % 3 === 0 ? '#da723a' : i % 2 ? '#7b3320' : '#43201d'
      box(u - floor(w / 2), base - i, 1, 1, glow)
    }
  }
  const reach = round(h * 0.235)
  for (const d of [-1, 1]) {
    for (const [a, b, bow] of [
      [0.32, 0.85, 0.26],
      [0.72, 0.58, 0.53],
      [1, 0.21, 0.49],
      [0.92, -0.19, 0.38],
      [0.63, -0.58, 0.19],
      [0.24, -0.82, 0.1],
    ]) {
      const dx = d * (reach * a + int(-2, 2)),
        dy = reach * b + int(-2, 2)
      const n = ceil(Math.hypot(dx, dy))
      const tint = pick(['#020911', '#031018', '#060d14'])
      for (let j = 0; j <= n; j++) {
        const f = j / n,
          u = cx + dx * f,
          v = y + dy * f - 4 * bow * reach * f * (1 - f)
        const l = round(reach * (0.17 + rand() * 0.118) * sin(PI * f))
        segment(u, v, u + d * l * 0.48, v + l, tint)
        if (j % 3 === 0) segment(u, v, u + d * l * 0.83, v + l * 1.38, tint)
        px(u, v, j % 5 === 2 ? '#183441' : '#071721')
        if (lit && j % 4 === 0 && j < n * 0.7) px(u, v + l, '#664028')
      }
    }
  }
  disk(cx, y + 1, width + 1, width * 2, '#040912')
  if (lit) halo(x, base - 5, 8, '#ff8e41', 0.3, 2)
}

function villas(left, right) {
  for (let x = left; x < right;) {
    const w = int(16, 28),
      h = int(9, 18),
      y = sea - h - 5
    box(x, y, w, h, '#191720')
    box(x, y, 5, h, '#38222a')
    for (let i = 2; i < w - 2; i += 5)
      for (let j = 2; j < h - 3; j += 6) {
        const c = rand() > 0.59 ? pick(warmWindows) : '#08101b'
        box(x + i, y + j, 3, 3, c)
        box(x + i + 1, y + j, 1, 3, '#382427')
        if (c !== '#08101b') halo(x + i, y + j, 5, '#ff8234', 0.3)
      }
    const apex = x + int(5, w - 4)
    polygon('#572b22', x - 2, y, apex, y - 6, x + w + 2, y)
    segment(x - 2, y, apex, y - 6, '#a06038')
    segment(apex, y - 6, x + w + 2, y, '#844029')
    box(x - 1, y, w + 2, 2, '#0d1119')
    if (rand() > 0.43) sycamore(x + w, sea, int(10, 20))
    x += w + int(1, 5)
  }
}

function spectrumShops() {
  const begin = round(W * 0.545)
  for (let x = begin; x < W;) {
    const w = int(17, 35),
      h = int(10, 17)
    const y = sea - h
    box(x, y, w, h, '#573027')
    box(x - 1, y, w + 2, 1, '#df8a45')
    box(x, y + 2, w, 1, '#8c5133')
    for (let i = 2; i < w - 3; i += 6) {
      const c = pick(warmWindows)
      disk(x + i + 2, y + 6, 2, 2, c)
      box(x + i, y + 6, 5, h - 6, c)
      box(x + i + 1, y + 6, 3, h - 6, '#351d1e')
      box(x + i + 1, y + 7, 2, 2, '#ad5121')
      box(x + i, y + h - 4, 5, 5, '#170f19')
      if (rand() > 0.35) halo(x + i + 2, y + 7, 8, '#ff9637', 0.37)
    }
    x += w
  }
  // Tile-roofed corner pavilions and pointed arches around the plaza.
  for (const u of [0.517, 0.793, 0.968]) {
    const x = round(u * W),
      y = sea - int(26, 34)
    box(x - 6, y, 13, sea - y, '#7d4129')
    box(x - 5, y + 1, 8, sea - y - 1, '#a66038')
    box(x - 8, y, 17, 2, '#ffd397')
    polygon('#1f5f71', x - 8, y, x, y - 9, x + 8, y)
    segment(x - 8, y, x, y - 9, '#4ca2a9')
    segment(x, y - 9, x + 8, y, '#17374c')
    box(x, y - 12, 1, 4, gold)
    for (let i = -3; i < 5; i += 4) {
      box(x + i - 1, y + 4, 3, 5, navy)
      box(x + i, y + 3, 1, 5, '#ffbe65')
    }
    box(x - 7, y + 10, 15, 1, '#ffb867')
    box(x - 7, y + 11, 15, 2, '#401d1d')
    disk(x, y + 20, 4, 5, '#ffb54a')
    box(x - 4, y + 20, 9, sea - y - 20, '#ffd891')
    box(x - 2, y + 19, 5, sea - y - 19, '#37171b')
    halo(x, y + 6, 14, '#ffa550', 0.41)
  }
  for (const [u, h, d] of [
    [0.54, 47, -2],
    [0.577, 59, 3],
    [0.757, 54, 1],
    [0.815, 63, -4],
    [0.857, 43, 3],
    [0.924, 55, 1],
    [0.987, 67, 4],
  ]) {
    const s = portrait ? 0.68 : 1
    palm(round(u * W), sea - 2, round(h * s), d, true)
  }
  box(begin, sea - 4, W - begin, 4, '#060e19')
  for (let x = begin; x < W; x += int(6, 12)) {
    box(x, sea - 7, 1, 6, ink)
    light(x, sea - 7, cream, 6, 0.46)
  }
}
// Warm under-rail lights recede along the timber crossing at North Lake.
function woodbridge() {
  const end = round(W * 0.386)
  const yAt = (u) => sea - round(mix(31, 7, u))
  const scale = portrait ? 0.72 : 1
  const rail = (u) => round((16 - 10 * u) * scale)
  for (const u of [0.12, 0.47, 0.731, 0.913]) {
    const x = round(u * end),
      y = yAt(u)
    const span = round(24 * (1 - u) + 7),
      post = round(5 - 3 * u)
    for (const offset of [-span, 0]) {
      box(x + offset, y, post, sea - y, ink)
      box(x + offset, y + 3, 1, sea - y - 4, '#55342c')
    }
    segment(x - span, y + 3, x, sea - 2, '#3f2520', 2)
    segment(x, y + 3, x - span, sea - 2, '#472a21', 2)
    box(x - span - 3, y + 1, span + 8, 3, '#281a1c')
    box(x - span - 3, y + 3, span + 8, 1, '#854327')
  }
  for (let x = 0; x < end; x++) {
    const f = x / end,
      y = yAt(f),
      r = rail(f)
    const gap = floor(((f + f * f * 0.95) * end) / 5)
    box(x, y, 1, round(7 - f * 5), '#180f15')
    box(x, y, 1, 2, '#92532f')
    box(x, y - r, 1, round(3 - f * 1.7), '#5b3426')
    px(x, y - r, '#b9723b')
    if (gap !== floor(((f - 1 / end + (f - 1 / end) ** 2 * 0.95) * end) / 5)) {
      box(x, y - r + 1, f < 0.55 ? 2 : 1, r - 1, '#321e1b')
      box(x, y - r + 2, 1, r - 3, '#815336')
    }
  }
  for (const f of [0.036, 0.197, 0.343, 0.477, 0.594, 0.696, 0.79, 0.873, 0.957]) {
    const x = round(end * f),
      y = yAt(f),
      r = rail(f)
    box(x - 1, y - r - 3, 3, r + 6, '#211619')
    box(x, y - r - 2, 1, r + 4, '#d6843a')
    box(x - 2, y - r - 5, 5, 2, '#110f17')
    box(x - 1, y - r - 3, 3, 3, '#ffc974')
    light(x, y - r - 2, cream, round(13 - 6 * f), 0.56)
    halo(x, y - r / 2, round(14 - 6 * f), '#fa8522', 0.52)
  }

  // A small shingled gazebo on a tree-lined point at the far end.
  const x = end + 4,
    y = sea - 9
  disk(x, sea, round(W * 0.063), 6, '#050d15')
  for (const k of [-13, -8, 7, 12]) {
    box(x + k, y - 13, 2, 16, '#57342a')
    box(x + k, y - 13, 1, 15, '#edba77')
  }
  box(x - 15, y - 1, 31, 3, '#a45c36')
  box(x - 16, y + 2, 33, 3, '#0e1118')
  box(x - 14, y - 5, 29, 1, '#955536')
  for (let i = -13; i < 14; i += 3) box(x + i, y - 5, 1, 5, '#915834')
  polygon('#1a2633', x - 17, y - 13, x, y - 26, x + 17, y - 13)
  for (const d of [-1, 1]) {
    segment(x, y - 25, x + d * 9, y - 13, '#374654')
    segment(x, y - 25, x + d * 17, y - 13, '#46556b')
  }
  box(x - 3, y - 27, 7, 4, '#8e5338')
  box(x - 1, y - 27, 3, 4, gold)
  polygon('#202733', x - 5, y - 27, x, y - 32, x + 5, y - 27)
  box(x - 17, y - 14, 35, 2, '#080e19')
  box(x - 16, y - 13, 33, 1, '#ffbe5d')
  box(x, y - 12, 1, 4, '#724530')
  light(x, y - 9, '#ffdc82', 10, 0.65)
  halo(x, y - 8, 17, '#ff7922', 0.62)
}

function makeCity() {
  buildLandmarks()
  windowsLit = []
  beacons = []
  skyline = raster(
    W,
    sea,
    () => {
      for (let i = 0; i < W; i += int(3, 9)) {
        const y = sea - int(5, 17)
        box(i, y, int(3, 14), sea - y, navy)
        for (let j = 1; j < 7; j += 2) px(i + j, y + 3, pick(warmWindows))
      }
      for (let x = round(0.68 * W); x < W; x += int(15, 26)) lowRise(x, int(16, 30), int(28, 53))
      const h = round(min(H * 0.317, W * 0.315))
      const w = round(min(W * 0.102, h * 0.53))
      spectrumTower(W * 0.933, h * 0.85, w * 0.92, true)
      spectrumTower(W * 0.836, h, w)
      for (let x = round(W * 0.72); x < W; x += int(14, 26)) lowRise(x, int(16, 33), int(16, 38))
      villas(0, W * 0.47)
    },
    944,
  )
  shoreline = raster(
    W,
    sea,
    () => {
      spectrumShops()
      for (const u of [0.002, 0.064, 0.154, 0.235, 0.293, 0.354, 0.443, 0.498])
        sycamore(round(W * u), sea - 4, int(11, 22))
      for (const [u, h, lean] of [
        [0.036, 106, -4],
        [0.088, 82, 4],
        [0.253, 44, -2],
        [0.286, 56, 3],
        [0.339, 34, 2],
        [0.46, 42, -2],
      ])
        palm(round(W * u), sea - 1, round(h * (portrait ? 0.68 : 1)), lean)
      // The embankment and its lights are visible through the bridge railing.
      box(0, sea - 4, W * 0.54, 4, navy)
      for (let x = 0; x < W * 0.54; x += int(4, 13)) light(x, sea - int(2, 5), pick(warmWindows), 5, 0.38)
      woodbridge()
    },
    733,
  )
}

function city(t) {
  greatPark(t)
  blit(skyline)
  for (const [x, y, c, p] of windowsLit) {
    if (sin(t * 0.19 + p) > 0.62) light(x, y, c, 4, 0.31)
  }
  for (const [x, y] of beacons) {
    if (sin(t * 2.6 + x * 0.03) > 0.17) light(x, y, '#ff4052', 6, 0.69)
  }
  sunWheel(t)
  blit(shoreline)
}
