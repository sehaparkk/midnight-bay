'use strict'
let skyline, windowsLit, beacons, wheel
const paneTints = ['#e9a86a', '#faca82', '#fff0c6', '#a5cdea', '#ffd2a0', '#619cc3']
function spire(x, y, h) {
  box(x - 1, y - h + 4, 3, h - 3, '#0a111d')
  box(x, y - h, 1, h, '#31526c')
  for (let i = 5; i < h - 3; i += 6) box(x - 1, y - i, 3, 1, '#98b7c8')
  beacons.push([x, y - h])
}
function block(x, y, w, h, layer, style = 0, accent = gold) {
  const top = y - h
  const faces = [
    ['#122538', '#182c3d', '#21405a', '#0e1d2f'],
    ['#0b1926', '#112232', '#1f3549', '#050e1a'],
    ['#060e1d', '#0d1a2a', '#20344b', '#040b14'],
    ['#030811', '#07111b', '#132335', '#030609'],
  ][layer]
  const side = round(w * 0.29)
  box(x, top, w, h, faces[0])
  box(x, top, side, h, faces[1])
  box(x, top, 1, h, faces[2])
  box(x + side, top, 1, h, faces[3])
  box(x + 1, top, w - 1, 1, faces[2])
  if (style === 3) {
    for (let i = 1; i < w; i += 4) box(x + i, top + 1, 1, h - 1, faces[2])
  }
  if (layer >= 1) {
    const n = int(1, 3)
    for (let i = 0; i < n; i++) {
      const s = int(2, max(3, floor(w * 0.4))),
        a = int(0, w - s),
        b = int(1, 5)
      box(x + a, top - b, s, b, faces[3])
      box(x + a, top - b, 1, b, faces[2])
    }
    if (w >= 12 && rand() < 0.34) spire(x + int(4, w - 4), top, int(7, 16))
    if (style === 1 || style === 2) {
      box(x, top, w, 1, accent)
      halo(x + w * 0.5, top, round(w * 0.95), accent, 0.46, 0.18)
      if (style === 2) {
        box(x + side + 1, top + 2, 1, h - 4, accent)
        box(x + w - 2, top + 2, 1, h - 4, accent)
      }
    }
  }
  const step = layer === 0 ? 2 : style === 1 ? 3 : 4,
    unit = style === 1 ? 3 : layer < 2 ? 1 : 2
  const cold = accent === mint || accent === '#80baff'
  for (let j = 3; j < h - 1; j += step) {
    const power = rand()
    for (let i = 2; i <= w - unit - 1; i += style === 1 ? 4 : step) {
      if (i === side || i === side + 1) continue
      const on = rand() < power * 0.5 + 0.18
      const color = cold ? pick(['#559cc3', '#39649c', '#9ad9fa', '#ebbd84', '#e1dcbe']) : pick(paneTints)
      const amplitude = (layer === 0 ? 0.55 : 0.94) * (i <= side ? 0.85 : 1)
      if (!on) {
        if (rand() < 0.6) box(x + i, top + j, unit, 1, pick([faces[2], faces[1], faces[3]]))
        continue
      }
      g.globalAlpha = amplitude * (rand() * 0.66 + 0.34)
      box(x + i, top + j, min(w - i, unit), layer > 1 && style === 0 ? 2 : 1, color)
      g.globalAlpha = 1
      if (rand() < 0.039) windowsLit.push([x + i, top + j, color, rand() * circle])
    }
  }
}
function pyramid(cx, base, h, w) {
  const y = base - h
  const half = floor(w / 2)
  for (let j = 0; j < h; j++) {
    const x = round(half * (j / h) ** 0.92)
    box(cx - x, y + j, x + 1, 1, '#0e1e30')
    box(cx + 1, y + j, x + 1, 1, '#070d19')
    px(cx - x, y + j, j < 12 ? cream : '#ffba71')
    px(cx + x + 1, y + j, j < 12 ? gold : '#355771')
    if (j % 4 === 2 && j > 10)
      for (let k = -x + 2; k < x - 1; k += 3)
        box(cx + k, y + j, 2, 1, rand() < 0.5 ? pick(paneTints) : '#1d3346')
    if (j % 7 === 0 && j > 12) px(cx, y + j, cream)
  }
  for (const side of [-1, 1]) {
    const x = cx + side * round(w * 0.31)
    const a = y + round(h * 0.45)
    box(x - 2, a, 5, round(h * 0.56), side === 1 ? '#0c1d29' : '#19334b')
    box(x - 2, a, 1, round(h * 0.54), side === 1 ? '#416078' : '#cf8c52')
    box(x - 2, a, 5, 2, cream)
    for (let i = 0; i < h * 0.55; i += 5) px(x, a + i, gold)
  }
  spire(cx, y, 10)
  halo(cx, y, 10, gold, 0.5)
}
function crownTower(x, base, h, w) {
  const y = base - h
  const tint = ['#1b4067', '#254153', '#152539', '#0b1d30']
  for (let i = 0; i < h; i++) {
    const n = i / h
    const r = round(w * 0.5 * (0.57 + 0.43 * Math.sqrt(n)))
    box(x - r, y + i, r * 2 + 1, 1, '#061221')
    box(x - r, y + i, round(r * 0.74), 1, i < 13 ? '#144358' : '#132333')
    if (i < 15 || i % 3 === 0) {
      for (let k = 1 - r; k <= r; k++) {
        px(
          x + k,
          y + i,
          i < 13
            ? pick(['#6fb1d8', '#2b739a', '#3988b3', '#86d7e0'])
            : rand() < 0.24
              ? pick(['#85c8df', '#f6cf90', '#759dbc'])
              : pick(tint),
        )
      }
    }
    if (i % 5 !== 0) px(x - r, y + i, i < h * 0.34 ? mint : '#28668b')
    if (i === 0 || i === 13 || i === 16) box(x - r, y + i, r * 2 + 1, 1, cream)
  }
  spire(x, y, 7)
  halo(x, y + 5, w, mint, 0.39)
}
function makeCity() {
  windowsLit = []
  beacons = []
  const tall = round(min(H * 0.36, W * 0.23))
  const unit = portrait ? 0.7 : 1
  wheel = { x: round(W * (portrait ? 0.554 : 0.584)), r: round(min(23, W * 0.044)) }
  wheel.y = sea - wheel.r - 6
  skyline = raster(
    W,
    sea + 1,
    () => {
      // Four depth bands with different window spacing and contrast.
      for (let layer = 0; layer < 2; layer++) {
        for (let x = round(W * (0.484 + layer * 0.066)); x < W;) {
          const w = int(6, round(unit * 20))
          const limit = clamp((x / W - 0.48) * 2.9)
          const h = round(tall * (0.08 + (0.32 + rand() * 0.46) * limit) * (1 - 0.22 * layer))
          block(x, sea, w, h, layer)
          x += max(w - int(0, 3), 2)
        }
      }
      const high = (u, w, f, style, col) =>
        block(round(W * u), sea, round(w * unit), round(f * tall), 2, style, col)
      high(0.608, 14, 0.32, 0)
      high(0.642, 22, 0.58, 3)
      high(0.678, 14, 0.53, 0, mint)
      high(0.706, 24, 0.73, 1, '#f75a4d')
      high(0.784, 18, 0.67, 0)
      high(0.819, 21, 0.76, 2, '#74c2ed')
      high(0.902, 22, 0.76, 3, mint)
      high(0.944, 28, 0.65, 1, gold)
      high(0.985, 32, 0.8, 0, mint)
      const base = sea - 3
      pyramid(round(W * 0.755), base, round(tall * 0.97), round(35 * unit))
      crownTower(round(W * 0.883), base, round(tall * 1.09), round(30 * unit))
      for (let x = round(W * 0.62); x < W;) {
        const w = round(unit * int(12, 28))
        const h = round(tall * rand() * 0.27 + tall * (x / W - 0.51) * 0.46)
        block(x, sea, w, h, 3, pick([1, 0, 0, 2]), pick(['#d4484c', '#f29c59', mint, '#395a87']))
        x += w - int(0, 3)
      }
      // Lower shore and rows of lamps along the wharf.
      box(W * 0.492, sea - 3, W * 0.51, 5, navy)
      for (let x = round(W * 0.49); x < W; x += int(2, 5)) {
        const y = sea - int(2, 5)
        light(x, y, pick([gold, cream, salmon, '#faa958']), int(4, 8), 0.54)
        if (rand() < 0.35) box(x, y + 1, 3, 1, pick(['#7f4736', '#cd783e']))
      }
      for (let i = 0; i < 18; i++) {
        const a = int(W * 0.65, W)
        box(a, sea - 9, 2, 8, navy)
        light(a, sea - 9, gold, 5)
      }
    },
    987,
  )
}
function city(t) {
  blit(skyline)
  for (const [x, y, c, f] of windowsLit) if (sin(f + t * 0.68) > 0.72) light(x, y, c, 4, 0.49)
  for (const [x, y] of beacons) {
    const flash = sin(t * 2.6 + x)
    light(x, y, '#ff2a2e', 6, flash > 0.5 ? 0.95 : 0.2)
  }
  const { x, y, r } = wheel
  for (const side of [-1, 1]) {
    segment(x, y, x + side * r * 0.56, sea - 2, navy, 2)
    segment(x, y, x + side * r * 0.56, sea - 2, '#ffb475')
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * circle) / 12 + t * 0.062
    segment(x, y, x + cos(a) * r, y + sin(a) * r, '#29546a')
    light(x + cos(a) * r, y + sin(a) * r, '#ffd585', 3, 0.67)
  }
  for (let i = 0; i < r * 7; i++) {
    const a = (i * circle) / (r * 7)
    px(x + r * cos(a), y + r * sin(a), sin(4 * a - t * 0.5) < 0 ? '#ffa65f' : '#91e0ff')
  }
  light(x, y, cream, 6)
  box(x - r - 2, sea - 5, r * 2 + 4, 5, '#060c13')
  for (let i = -r; i <= r; i += 3) light(x + i, sea - 4, i % 2 ? gold : salmon, 5)
}
let bridgeImage, bridgeSpan, bridgeScale
function roadway(x) {
  const u = clamp(x / bridgeSpan)
  return round(sea - bridgeScale * (13 + 60 * pow(1 - u, 1.75)))
}
function bridgePylon(cx, top, w, size) {
  const deck = roadway(cx)
  const post = max(3, round(6 * size)),
    half = round(w / 2)
  const foot = sea - round(4 * size)
  const x = cx - half
  box(x - post, foot, w + post * 2, sea - foot + 2, '#040812')
  box(x - post, foot - 2, w + post * 2, 2, '#531f21')
  box(x - post, foot - 2, w + post * 2, 1, '#964839')
  for (const side of [-1, 1]) {
    const a = side === 1 ? x + w - post : x
    box(a - 1, top, post + 3, foot - top, '#1d1119')
    box(a, top, post, foot - top, '#6b2426')
    box(a, top, 2, foot - top, '#c84424')
    box(a + post - 1, top, 1, foot - top, '#45141d')
    for (let j = 1; j <= 3; j++) {
      const b = top + round((j * (deck - top)) / 4)
      box(a - 1, b, post + 2, 2, '#591c22')
      box(a, b - 1, post, 1, '#ef6637')
    }
    box(a, top - 2, post, 3, '#e76032')
    box(a + 1, top - 4, max(post - 2, 1), 2, '#471423')
    box(a - 1, deck + 3, post + 2, 3, '#a02719')
    beacons.push([a + round(post / 2), top - 5])
    light(a + 1, top - 3, '#ff3722', 12, 0.69)
    halo(a, deck - 3, round(size * 11), '#ff4616', 0.5, 1.8)
  }
  const xs = x + post - 1,
    xe = x + w - post + 1
  const ties = [0.015, 0.184, 0.412, 0.7, 0.952]
  for (let j = 0; j < ties.length; j++) {
    const b = top + round(ties[j] * (deck - top))
    const ht = max(2, round((j < 2 ? 4 : 5) * size))
    box(xs, b, xe - xs, ht + 1, '#3e1a1a')
    box(xs, b, xe - xs, ht - 1, '#a2301b')
    box(xs, b, xe - xs, 1, '#ec7441')
    for (let i = 0; i < ht; i++) {
      box(xs, b + i + ht - 1, ht - i, 1, '#982927')
      box(xe - ht + i, b + i + ht - 1, ht - i, 1, '#61151d')
    }
  }
  for (let i = 0; i < 2; i++) {
    const a = x + (i ? post : 0)
    light(a, deck - 2, '#ffb23d', 7)
  }
}
function buildBridge() {
  bridgeSpan = round(W * (portrait ? 0.51 : 0.462))
  bridgeScale = clamp(min(H / 360, W / 540), 0.56, 1.27)
  const a = round(W * (portrait ? 0.1 : 0.125)),
    b = round(W * (portrait ? 0.329 : 0.326))
  const t1 = roadway(a) - round(105 * bridgeScale),
    t2 = roadway(b) - round(64 * bridgeScale)
  const w1 = round(28 * bridgeScale),
    w2 = round(15 * bridgeScale)
  bridgeImage = raster(
    W,
    sea + 2,
    () => {
      // The parabolic main cables meet the two towers at different depths.
      for (let side = 0; side <= 1; side++) {
        const d = side === 1 ? 1 : -1
        const i = a + round(w1 * 0.4 * d),
          j = b + round(w2 * 0.4 * d)
        const span = bridgeSpan + 5
        let prev = null
        for (let x = 0; x < span; x++) {
          let v
          if (x < i) {
            const u = (i - x) / i
            v = mix(t1, roadway(x) - 17, u * (2 - u))
          } else if (x < j) {
            const u = (x - i) / (j - i)
            v = mix(t1, t2, u) + bridgeScale * 4 * 64 * u * (1 - u)
          } else {
            const u = (x - j) / (span - j)
            v = mix(t2, roadway(span), u) + bridgeScale * 30 * 4 * u * (1 - u)
          }
          const y = round(min(v, roadway(x) - 1))
          const thick = x < b && bridgeScale > 0.8 ? 2 : 1
          const gap = x < a ? 6 : x < b ? 5 : 4
          if (x % gap === 0) {
            box(x, y, 1, roadway(x) - y, side ? '#8e4129' : '#462732')
            if (side && x < b) light(x, roadway(x) - 2, gold, 5)
          }
          if (prev !== null) {
            segment(x - 1, prev, x, y, '#4b2024', thick)
            segment(x - 1, prev - 1, x, y - 1, side ? '#ffa250' : '#c05329')
          }
          if (side && x % 4 === 0) light(x, y - 1, cream, x < b ? 5 : 3, 0.54)
          prev = y
        }
      }
      for (let x = 2; x < bridgeSpan; x += x < a ? 29 : 18) {
        const y = roadway(x)
        if (x > a + 15 && x < b - 10) continue
        box(x - 2, y, 4, sea - y, '#110b13')
        box(x - 2, y, 1, sea - y, '#763025')
      }
      for (let x = 0; x < bridgeSpan; x++) {
        const y = roadway(x),
          d = round(bridgeScale * mix(13, 4, x / bridgeSpan))
        box(x, y - 1, 1, d + 3, '#1b1015')
        px(x, y - 1, '#fba545')
        px(x, y, '#f57b30')
        px(x, y + d, '#832f1a')
        px(x, y + d - 1, '#ce3e1d')
        px(x, y + round(2 + ((d - 4) * abs((x % 10) - 5)) / 5), '#58251b')
        if (x % 8 === 0) {
          box(x, y - 4, 1, 4, '#491f1d')
          light(x, y - 4, '#ffcf75', 5, 0.56)
        }
      }
      bridgePylon(b, t2, w2, bridgeScale * 0.68)
      bridgePylon(a, t1, w1, bridgeScale)
      for (let i = 0; i < 2; i++) {
        const x = i ? b : a
        halo(x, sea - 3, 18, '#ff6b31', 0.4, 0.32)
      }
      // Near bank, retaining wall and street lamps.
      for (let i = 0; i < W * 0.09; i++) {
        const hi = round(bridgeScale * (20 + 4 * sin(0.14 * i)) * (1 - i / (W * 0.1))) + int(0, 7)
        box(i, sea - hi, 1, hi, navy)
        if (i % 4 === 0) light(i, sea - int(2, 5), gold, 4, 0.56)
      }
    },
    713,
  )
}
function bridge(t) {
  blit(bridgeImage)
  for (let i = 0; i < 26; i++) {
    const oncoming = i % 2 === 0
    const x = (((t * (oncoming ? -9 : 10) + i * 89) % bridgeSpan) + bridgeSpan) % bridgeSpan
    const y = roadway(x) - 2
    const c = oncoming ? '#fff2c1' : '#ff3524'
    box(x, y, 2, 1, c)
    light(x, y, c, 5, 0.49)
  }
}
