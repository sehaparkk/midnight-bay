'use strict'
// The 2026–27 celebration is tied to one instant. The viewer's time zone and
// local midnight never determine the target. January in Los Angeles is UTC−8.
const MIDNIGHT = Date.parse('2027-01-01T00:00:00-08:00')
const getSeconds = (now) => max(0, ceil((MIDNIGHT - now) / 1000))
const pair = (n) => String(n).padStart(2, '0')
function timerFields(seconds) {
  return [pair(floor(seconds / 3600)), pair(floor(seconds / 60) % 60), pair(seconds % 60)]
}

const glyphs = {
  A: '01110/10001/10001/11111/10001/10001/10001',
  B: '11110/10001/10001/11110/10001/10001/11110',
  C: '01111/10000/10000/10000/10000/10000/01111',
  D: '11110/10001/10001/10001/10001/10001/11110',
  E: '11111/10000/10000/11110/10000/10000/11111',
  F: '11111/10000/10000/11110/10000/10000/10000',
  G: '01110/10001/10000/10111/10001/10001/01110',
  H: '10001/10001/10001/11111/10001/10001/10001',
  I: '111/010/010/010/010/010/111',
  J: '00111/00010/00010/00010/00010/10010/01100',
  K: '10001/10010/10100/11000/10100/10010/10001',
  L: '10000/10000/10000/10000/10000/10000/11111',
  M: '10001/11011/10101/10101/10001/10001/10001',
  N: '10001/11001/11001/10101/10011/10011/10001',
  O: '01110/10001/10001/10001/10001/10001/01110',
  P: '11110/10001/10001/11110/10000/10000/10000',
  R: '11110/10001/10001/11110/10100/10010/10001',
  S: '01111/10000/10000/01110/00001/00001/11110',
  T: '11111/00100/00100/00100/00100/00100/00100',
  U: '10001/10001/10001/10001/10001/10001/01110',
  V: '10001/10001/10001/10001/10001/01010/00100',
  W: '10001/10001/10001/10101/10101/11011/10001',
  Y: '10001/10001/01010/00100/00100/00100/00100',
  0: '01110/10001/10001/10001/10001/10001/01110',
  1: '00100/01100/00100/00100/00100/00100/01110',
  2: '01110/10001/00001/00010/00100/01000/11111',
  7: '11111/00001/00010/00010/00100/00100/00100',
  '!': '1/1/1/1/1/0/1',
  ' ': '000',
  '#': '01010/01010/11111/01010/11111/01010/01010',
  '*': '00000/10101/01110/11111/01110/10101/00000',
  '&': '01100/10010/10100/01000/10101/10010/01101',
  '+': '00000/00100/00100/11111/00100/00100/00000',
  '%': '11001/11001/00010/00100/01000/10011/10011',
  '@': '01110/10001/10111/10101/10111/10000/01110',
  x: '00000/00000/10001/01010/00100/01010/10001',
}
for (const key of Object.keys(glyphs)) glyphs[key] = glyphs[key].split('/')

// A seven-segment clock, drawn in 48 x 88 units. The cut ends are shared by
// adjacent bars so each digit has the same narrow gaps as a physical display.
const segments = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg']
const segmentShape = {
  a: 'M3 2 L6 0 H42 L45 2 L40 7 H8 Z',
  b: 'M46 3 L48 6 V40 L45 43 L41 39 V8 Z',
  c: 'M45 45 L48 48 V82 L46 85 L41 80 V49 Z',
  d: 'M3 86 L8 81 H40 L45 86 L42 88 H6 Z',
  e: 'M0 48 L3 45 L7 49 V80 L2 85 L0 82 Z',
  f: 'M0 6 L2 3 L7 8 V39 L3 43 L0 40 Z',
  g: 'M5 44 L9 40.5 H39 L43 44 L39 47.5 H9 Z',
}
const numerals = segments.map((keys) => new Path2D([...keys].map((k) => segmentShape[k]).join(' ')))
const titleCanvas = document.getElementById('type')
const typePen = titleCanvas.getContext('2d')
const timerLabel = document.getElementById('remaining')
let clockStamp = null
function sizeClock() {
  const ratio = min(2, devicePixelRatio || 1)
  titleCanvas.width = binary ? grid.width : round(innerWidth * ratio)
  titleCanvas.height = binary ? grid.height : round(innerHeight * ratio)
  clockStamp = null
}

function drawDigits(value, left, top, scale) {
  const c = typePen
  c.save()
  c.translate(left, top)
  c.scale(scale, scale)
  c.fillStyle = '#e1f4ff'
  c.shadowColor = 'rgba(90,185,252,.33)'
  c.shadowBlur = 12 * scale
  for (const char of value) {
    if (char === ':') {
      c.fillStyle = '#93bfdf'
      c.fillRect(4, 24, 8, 8)
      c.fillRect(4, 56, 8, 8)
      c.fillStyle = '#e1f4ff'
      c.translate(30, 0)
    } else {
      const digit = numerals[Number(char)]
      c.save()
      c.lineWidth = 4
      c.lineJoin = 'round'
      c.strokeStyle = 'rgba(2,6,13,.82)'
      c.shadowColor = '#02060d'
      c.shadowBlur = 5 * scale
      c.stroke(digit)
      c.restore()
      c.fill(digit)
      c.translate(62, 0)
    }
  }
  c.restore()
}

function caption(text, x, y, unit) {
  const width = [...text].reduce((sum, c) => sum + glyphs[c][0].length + 3, 0) - 3
  let left = round(x - (width * unit) / 2)
  const letters = new Path2D()
  for (const letter of text) {
    const rows = glyphs[letter]
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === '1') letters.rect(left + i * unit, y + j * unit, unit, unit)
      }
    })
    left += (rows[0].length + 3) * unit
  }
  typePen.save()
  typePen.lineWidth = 2 * unit
  typePen.strokeStyle = 'rgba(2,6,13,.86)'
  typePen.shadowColor = '#02060d'
  typePen.shadowBlur = 3 * unit
  typePen.stroke(letters)
  typePen.fillStyle = '#b5d5eb'
  typePen.fill(letters)
  typePen.restore()
}

function drawClock(seconds, hide) {
  const stamp = seconds + ':' + hide
  if (stamp === clockStamp) return
  clockStamp = stamp
  const end = seconds === 0,
    fields = timerFields(seconds)
  timerLabel.textContent = end
    ? 'Happy New Year 2027!'
    : fields.join(':') + ' until midnight Pacific time'
  const w = titleCanvas.width,
    h = titleCanvas.height
  typePen.clearRect(0, 0, w, h)
  if (hide) return
  const value = end ? '2027' : fields.join(':')
  if (binary) return bitClock(value, end)
  const y = h * (portrait ? 0.2 : 0.159)
  const digitWidth = [...value].reduce((sum, key) => sum + (key === ':' ? 30 : 62), 0) - 14
  const maxWidth = w * (end ? 0.585 : portrait ? 0.81 : 0.535)
  const maxHeight = h * (end ? 0.123 : 0.1)
  const scale = min(maxHeight / 88, maxWidth / digitWidth)
  drawDigits(value, (w - digitWidth * scale) / 2, y, scale)
  const unit = max(1, round(min(w / 205, h / 460)))
  caption(end ? 'HAPPY NEW YEAR' : 'UNTIL 2027', w / 2, round(y + scale * 88 + h * 0.029), unit)
}
