'use strict'

// A frame has one RGB sample per character. Only the colors change between
// frames. The ones and zeroes are a stable, pixel-aligned stencil.
let binary = true
const bits = document.getElementById('bits')
const display = bits.getContext('2d')
const grid = document.createElement('canvas')
const cells = grid.getContext('2d', { alpha: false })
let stencil, samples, xBounds, yBounds
const fonts = [
  ['111/101/101/101/111', '010/110/010/010/111'],
  ['0110/1001/1001/1001/1001/0110', '0010/0110/1010/0010/0010/1111'],
  ['01110/10001/10001/10001/10001/10001/01110', '00100/01100/10100/00100/00100/00100/11111'],
]
function sizeBinary() {
  titleCanvas.hidden = binary
  bits.hidden = !binary
  if (!binary) return
  const font = fonts[innerWidth < 700 || innerHeight < 590 ? 0 : innerWidth < 1650 ? 1 : 2].map((glyph) =>
    glyph.split('/'),
  )
  const dx = font[0][0].length + 1,
    dy = font[0].length + 1
  grid.width = ceil(innerWidth / dx)
  grid.height = ceil(innerHeight / dy)
  bits.width = grid.width * dx
  bits.height = grid.height * dy
  display.imageSmoothingEnabled = false
  samples = cells.createImageData(grid.width, grid.height)
  const bounds = (n, dim) => Array.from({ length: n + 1 }, (_, i) => floor((i * dim) / n))
  xBounds = bounds(grid.width, W)
  yBounds = bounds(grid.height, H)
  stencil = raster(
    bits.width,
    bits.height,
    () => {
      // Cache the grid once at layout time, including the partial edge cells.
      const glyph = font.map((rows) => raster(dx, dy, () => stamps(0, 0, rows, { 1: '#ffffff' })))
      for (let y = 0; y < bits.height; y += dy)
        for (let x = 0; x < bits.width; x += dx) blit(glyph[rand() < 0.52 ? 0 : 1], x, y)
    },
    2027,
  )
}

// Ordinary downsampling loses small light sources (especially the bridge
// lamps). Mix the average with the brightest actual pixel, preserving its hue.
function drawBinary() {
  const source = screenPen.getImageData(0, 0, W, H).data
  const dest = samples.data
  let out = 0
  for (let j = 0; j < grid.height; j++) {
    const top = yBounds[j],
      bottom = max(top + 1, yBounds[j + 1])
    for (let i = 0; i < grid.width; i++) {
      const left = xBounds[i],
        right = max(left + 1, xBounds[i + 1])
      let r = 0,
        g = 0,
        b = 0,
        bright = -1,
        peak = 0
      for (let y = top; y < bottom; y++) {
        let p = (y * W + left) * 4
        for (let x = left; x < right; x++, p += 4) {
          const v = source[p] + source[p + 1] + source[p + 2]
          if (v > bright) {
            bright = v
            peak = p
          }
          r += source[p]
          g += source[p + 1]
          b += source[p + 2]
        }
      }
      const n = 0.72 / ((right - left) * (bottom - top))
      r = r * n + source[peak] * 0.28
      g = g * n + source[peak + 1] * 0.28
      b = b * n + source[peak + 2] * 0.28
      const light = max(r, g, b)
      const lift = clamp((bright / 3 - (r + g + b) / 3) / 210)
      const gain = min(0.87 + light * 0.01, 1.67 - 0.00255 * light) + lift * 0.53
      dest[out++] = r * gain + 5
      dest[out++] = g * gain + 9
      dest[out++] = b * gain + 16
      dest[out++] = 255
    }
  }
  cells.putImageData(samples, 0, 0)
  cells.drawImage(titleCanvas, 0, 0)
  display.globalCompositeOperation = 'copy'
  display.drawImage(grid, 0, 0, bits.width, bits.height)
  display.globalCompositeOperation = 'destination-in'
  display.drawImage(stencil, 0, 0)
  // A little emitted light around each glyph keeps thin features visible.
  cells.globalCompositeOperation = 'multiply'
  cells.drawImage(grid, 0, 0)
  cells.globalCompositeOperation = 'source-over'
  display.globalCompositeOperation = 'destination-over'
  display.globalAlpha = 0.46
  display.drawImage(grid, 0, 0, bits.width, bits.height)
  display.globalAlpha = 1
}

const smallType = {
  0: '75557',
  2: '71747',
  7: '71122',
  A: '25755',
  E: '74747',
  H: '55755',
  I: '72227',
  L: '44447',
  N: '57655',
  P: '75744',
  R: '75765',
  T: '72222',
  U: '55557',
  W: '55575',
  Y: '55222',
  ' ': '00000',
}
function bitCaption(line, top) {
  const large = grid.height >= 100 && grid.width >= 145
  const width = large
    ? [...line].reduce((sum, c) => sum + glyphs[c][0].length + 1, 0) - 1
    : line.length * 4 - 1
  let x = round((grid.width - width) / 2)
  const caption = new Path2D()
  for (let i = 0; i < line.length; i++) {
    if (large) {
      const char = glyphs[line[i]]
      char.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) if (row[k] === '1') caption.rect(x + k, top + j, 1, 1)
      })
      x += char[0].length + 1
      continue
    }
    const rows = smallType[line[i]]
    for (let j = 0; j < 5; j++) {
      for (let k = 0; k < 3; k++) {
        if (Number(rows[j]) & (4 >> k)) caption.rect(x + i * 4 + k, top + j, 1, 1)
      }
    }
  }
  typePen.lineWidth = 2
  typePen.strokeStyle = 'rgba(1,5,13,.62)'
  typePen.shadowColor = 'rgba(0,6,18,.65)'
  typePen.stroke(caption)
  typePen.fillStyle = '#c3e3ff'
  typePen.fill(caption)
}

// Snap every segment to the cell grid, including the colons. A one-cell
// stroke would vanish on alternate rows if sampled from a smooth clock.
function bitClock(value, end) {
  const width = grid.width,
    height = grid.height
  const h = max(7, round(min(height * (end ? 0.14 : 0.115), width * (end ? 0.25 : 0.13))))
  const thick = max(1, round(h * 0.14))
  const wide = max(5, round(h * 0.71)),
    gap = max(2, round(h * 0.2))
  const colon = thick + gap
  const len = [...value].reduce((n, c) => n + (c === ':' ? colon : wide + gap), -gap)
  let x = round((width - len) / 2)
  const top = round(
    height * (portrait ? (end ? 0.147 : 0.18) : height < 85 ? 0.064 : end ? 0.094 : 0.125),
  )
  const mid = round((h - thick) / 2)
  const labelY = top + h + max(2, round(height * 0.024))
  typePen.save()
  typePen.fillStyle = 'rgba(1,5,12,.11)'
  typePen.shadowColor = 'rgba(0,3,10,.42)'
  typePen.shadowBlur = 6
  typePen.fillRect(x - 2, top - 1, len + 4, h + 2)
  typePen.shadowColor = 'rgba(100,175,235,.62)'
  typePen.shadowBlur = 2
  for (const chr of value) {
    typePen.fillStyle = chr === ':' ? '#a5dcff' : '#f2fcff'
    if (chr === ':') {
      typePen.fillRect(x, top + round(0.26 * h), thick, thick)
      typePen.fillRect(x, top + round(0.66 * h), thick, thick)
      x += colon
      continue
    }
    const s = segments[Number(chr)]
    const horiz = (dy) => typePen.fillRect(x + 1, top + dy, wide - 2, thick)
    const side = (dx, dy, h) => typePen.fillRect(x + dx, top + dy, thick, h)
    if (s.includes('a')) horiz(0)
    if (s.includes('b')) side(wide - thick, 1, mid)
    if (s.includes('c')) side(wide - thick, mid + thick - 1, h - mid - thick)
    if (s.includes('d')) horiz(h - thick)
    if (s.includes('e')) side(0, mid + thick - 1, h - mid - thick)
    if (s.includes('f')) side(0, 1, mid)
    if (s.includes('g')) horiz(mid)
    x += wide + gap
  }
  typePen.shadowBlur = 1
  bitCaption(end ? 'HAPPY NEW YEAR' : 'UNTIL 2027', labelY)
  typePen.restore()
}

function toggleBinary() {
  binary = !binary
  const button = document.getElementById('binary')
  button.setAttribute('aria-pressed', binary)
  button.title = binary ? 'Show pixel art (B)' : 'Show binary art (B)'
  sizeBinary()
  sizeClock()
  drawClock(getSeconds(Date.now()), hide)
  if (binary) drawBinary()
}
