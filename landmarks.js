'use strict'
let balloon, wheel

function buildLandmarks() {
  const r = round(min(W * 0.066, H * 0.07))
  balloon = {
    r,
    x: round(W * 0.175),
    y: round(H * (portrait ? 0.434 : 0.302)),
    sprite: raster(2 * r + 3, 4 * r, () => at(r + 1, r + 1, () => envelope(r)), 191),
  }
  const radius = round(min(H * 0.126, W * 0.109))
  wheel = { x: round(W * 0.662), y: sea - radius - 15, r: radius }
}

// Great Park's round, internally illuminated balloon, with a suspended ring
// for passengers and a single cable running down to the mooring.
function envelope(r) {
  const bottom = round(r * 2.02)
  const half = round(r * 0.39)
  for (let i = -4; i <= 4; i++) {
    const x = round(i * r * 0.24)
    segment(x, round(0.1 * r), round((i * half) / 4), bottom, i % 2 ? '#62432f' : '#a66b41')
  }
  const orange = [
    '#8a260d',
    '#b7380e',
    '#d94b09',
    '#ef5a0a',
    '#ff6d0c',
    '#ff7c11',
    '#ff8a14',
    '#ff9b20',
    '#ffa92b',
    '#ffb637',
    '#ffca52',
    '#ffd775',
  ]
  for (let j = -r; j <= r; j++) {
    const v = j / r
    const w = round(sqrt(max(0, 1 - v * v)) * r)
    for (let i = -w; i <= w; i++) {
      const u = i / r
      const z = sqrt(max(0, 1 - u * u - v * v))
      const meridian = Math.atan2(i, max(0.1, r * z))
      const seam = Math.cos(meridian * 18)
      const falloff = 0.63 * z + 0.32 * v - 0.1 * u + 0.19
      const dither = ((i + j) & 1) * 0.25 + rand() * 0.22
      let color = floor(orange.length * falloff + dither)
      if (seam > 0.91) color--
      if (abs(v - 0.2 + 0.12 * z) < 0.021) color -= 2
      if (i === w || i === -w) color = j < 0 ? 4 : 2
      px(i, j, orange[clamp(color, 0, orange.length - 1)])
    }
  }
  box(-round(r * 0.18), r, 2 * round(r * 0.18) + 1, 2, '#8d350d')
  box(-2, r, 5, 2, '#ff9e2a')
  const h = round(r * 0.28)
  box(-half, bottom - h, 2 * half + 1, h, ink)
  box(-half - 1, bottom - h - 1, 2 * half + 3, 1, '#b95c20')
  box(-half, bottom - h, 2 * half + 1, 1, '#ffcb65')
  for (let x = -half + 1; x < half; x += 3) {
    box(x, bottom - h + 1, 2, h - 2, pick(['#894520', '#ffac47', '#fece81', '#563123']))
    if (rand() < 0.43) box(x, bottom - 3, 1, 3, navy)
  }
  box(-half - 1, bottom - 1, half * 2 + 3, 2, '#ea6216')
  box(-half + 1, bottom + 1, half * 2 - 1, 1, '#843a18')
  box(-half + 3, bottom + 2, half * 2 - 5, 1, ink)
  light(-half + 1, bottom - 1, '#ffdc86', 4)
  light(half - 1, bottom - 1, '#ffdc86', 4)
}
function greatPark(t) {
  const { r, sprite } = balloon
  const x = round(balloon.x + 3 * sin(t * 0.23) + sin(t * 0.4))
  const y = round(balloon.y + 1.55 * sin(t * 0.32 + 0.8))
  const base = y + round(r * 2.02)
  segment(x, base, balloon.x + 4, sea - 12, '#211b1d')
  segment(x + 1, base, balloon.x + 5, sea - 12, '#ce875122')
  halo(x, y, r * 2.6, '#f7540f', 0.33)
  halo(x, y, r * 1.55, '#ff7a1b', 0.24)
  blit(sprite, x - r - 1, y - r - 1)
  halo(x - r * 0.19, y + r * 0.59, r * 1.05, '#ff8922', 0.24 + 0.024 * sin(t * 1.5))
  halo(x, base - 1, r * 0.73, '#ff8323', 0.41, 0.57)
  if (sin(t * 3) > 0.75) light(x, y - r - 1, '#ff5042', 4)
}

const wheelLights = [
  '#73f5ff',
  '#49bfff',
  '#5999ff',
  '#8c78ff',
  '#af71ff',
  '#f18aff',
  '#ff9ae4',
  '#9dc0ff',
]
function sunWheel(t) {
  const { x, y, r } = wheel
  const rotation = t * 0.078
  const n = 24
  const step = circle / n
  // Support legs stay fixed. The cabins hang vertically from rotating pivots.
  at(x, y, () => {
    halo(0, 0, r * 1.83, '#4342fd', 0.34)
    for (const d of [-1, 1]) {
      const foot = d * round(0.47 * r)
      segment(0, 0, foot, r + 10, '#171b30', 4)
      segment(0, 1, foot, r + 10, '#7d95bc', 2)
      segment(-d * 3, 0, foot - d * 8, r + 9, '#b1c4e7')
    }
    for (let i = 0; i < n; i++) {
      const a = rotation + i * step,
        b = a + step
      const dx = cos(a),
        dy = sin(a)
      const shade = floor(((i + floor(t * 0.93)) % n) / 3)
      const c = wheelLights[shade]
      const x0 = round(dx * r),
        y0 = round(dy * r)
      segment(0, 0, x0, y0, '#445289')
      segment(dx * r * 0.24, dy * r * 0.24, cos(b) * r * 0.85, sin(b) * r * 0.85, '#3c4473')
      for (let j = 4; j < r * 0.86; j += 2) {
        const a = sin(j * 0.32 + i * step * 3 - t * 1.12)
        if (a > -0.34) px(dx * j, dy * j, a > 0.84 ? cream : c)
      }
      const q = r - 5
      segment(dx * q, dy * q, cos(b) * q, sin(b) * q, c)
      segment(x0, y0, cos(b) * r, sin(b) * r, '#b6d5ed')
      segment(dx * q, dy * q, cos(b) * r, sin(b) * r, '#5c6992')
      light(x0, y0, c, 7, 0.57)
    }
    for (let i = 0; i < n; i++) {
      const a = rotation + i * step
      const u = round(cos(a) * r),
        v = round(sin(a) * r)
      const c = wheelLights[floor(((i + floor(t * 0.93)) % n) / 3)]
      box(u - 2, v + 1, 5, 4, '#080e25')
      box(u - 2, v + 1, 5, 1, '#bdedff')
      box(u - 1, v + 2, 3, 2, c)
      px(u, v + 2, '#454274')
      box(u - 1, v + 4, 3, 1, '#768bb4')
      px(u, v, cream)
    }
    disk(0, 0, 6, 6, '#242257')
    disk(0, 0, 5, 5, '#fbabff')
    disk(0, 0, 4, 4, '#4564bf')
    halo(0, 0, 16, '#68afff', 0.64)
    gleam(0, 0, 3, '#fff4dd')
  })
}
