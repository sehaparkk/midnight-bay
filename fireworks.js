'use strict'
const palettes = [
  ['#ff336c', '#ff78a2', '#ffd384', '#fff3c2'],
  ['#17cedc', '#6affea', '#9ec9ff', '#eeffff'],
  ['#ff752e', '#ffb33f', '#ffda71', '#fff8ad'],
  ['#a064ff', '#f284f6', '#dbbaff', '#fff2ff'],
  ['#ff466a', '#ffcf42', '#61dfef', '#fffac0'],
  ['#3b85ff', '#5faeff', '#72f5ff', '#fffaff'],
]
const marks = ['#', '*', '&', '*', '+', '#', '&', '%', '@', '*']
const choose = (items) => items[floor(Math.random() * items.length)]
const rockets = [],
  sparks = [],
  flares = []
let count = 0
// Synthesized effects only. A low filtered noise tail follows the short initial crack.
let audio,
  noiseBuffer,
  effects,
  soundOn = false
function toggleSound() {
  if (!audio) {
    audio = new AudioContext()
    effects = audio.createGain()
    effects.gain.value = 0
    const limiter = audio.createDynamicsCompressor()
    effects.connect(limiter).connect(audio.destination)
    noiseBuffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
    const channel = noiseBuffer.getChannelData(0)
    for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
  }
  audio.resume()
  soundOn = !soundOn
  effects.gain.setTargetAtTime(soundOn ? 0.44 : 0, audio.currentTime, 0.025)
  const button = document.getElementById('sound')
  button.setAttribute('aria-pressed', soundOn)
  button.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on')
  button.title = button.getAttribute('aria-label') + ' (M)'
  if (soundOn) noise(0.02, 0.17, 1050, 0.18, 0)
}
function noise(delay, duration, cutoff, gain, pan) {
  if (!soundOn || document.hidden) return
  const t = audio.currentTime + delay
  const source = audio.createBufferSource()
  source.buffer = noiseBuffer
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(cutoff, t)
  filter.frequency.exponentialRampToValueAtTime(max(56, cutoff * 0.14), t + duration)
  const envelope = audio.createGain()
  envelope.gain.setValueAtTime(0, t)
  envelope.gain.linearRampToValueAtTime(gain, t + 0.006)
  envelope.gain.exponentialRampToValueAtTime(0.0002, t + duration)
  const position = audio.createStereoPanner()
  position.pan.value = clamp(pan, -1, 1)
  source.connect(filter).connect(envelope).connect(position).connect(effects)
  source.start(t, Math.random() * 0.15, duration)
}
function boom(x, scale) {
  if (!soundOn || document.hidden) return
  const pan = (x / W) * 2 - 1
  noise(0.06, 0.29, 2800, 0.43 * scale, pan)
  noise(0.08, 1.6, 315, 1.32 * scale, pan)
  for (let i = 0; i < 6; i++) noise(0.3 + 0.68 * Math.random(), 0.09, 4300, 0.06, pan * 0.77)
}
function launch(x, y, pattern = 'bloom', palette = palettes[count++ % palettes.length], size = 1) {
  if (rockets.length >= 12) return
  const start = clamp(x + (Math.random() - 0.5) * min(W * 0.34, 145), W * 0.14, W * 0.85)
  const startY = sea + 1
  const rise = 0.56 + 0.4 * clamp((startY - y) / sea)
  rockets.push({ start, x, y, startY, pattern, palette, size, rise, t: 0, phase: Math.random() * circle })
  noise(0.01, rise, 1460, 0.11, (start / W - 0.5) * 1.5)
}
function explode(x, y, pattern, palette, scale) {
  const speed = min(W * 0.25, H * 0.36) * scale
  const density = reduceMotion ? 0.54 : 1
  flares.push({ x, y, color: palette[0], t: 0 })
  boom(x, scale)
  function scatter(n, radius, offset, charStep, ring) {
    const rot = Math.random() * circle
    n = round(n * density)
    for (let j = 0; j < n; j++) {
      const a = (j * circle) / n + rot
      const char = j % charStep === 0
      const scatter =
        pattern === 'ring' || pattern === 'heart' ? 0.025 : pattern === 'willow' ? 0.27 : 0.17
      const r = speed * radius * (1 + (Math.random() - 0.5) * scatter * 2)
      let vx = cos(a) * r,
        vy = sin(a) * r
      if (pattern === 'heart') {
        vx = pow(sin(a), 3) * r
        vy = (-(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 16) * r
      }
      if (pattern === 'willow') vy = vy * 0.81 - r * 0.3
      const lifetime = (pattern === 'willow' ? 2.4 : 1.7) + Math.random() * 0.86
      const color = palette[(ring + floor(Math.random() * 2)) % 4]
      sparks.push({
        x,
        y,
        vx,
        vy,
        t: 0,
        offset,
        lifetime,
        drag: pattern === 'willow' ? 1.05 : 1.37,
        gravity: pattern === 'willow' ? 42 : 24,
        mark: char ? choose(marks) : '',
        color,
        bright: palette[2 + (j % 2)],
        seed: Math.random() * circle,
        stream: !char && (pattern === 'willow' || j % 3 === 1),
      })
    }
  }
  scatter(portrait ? 42 : 68, 1, 0, 3, 0)
  if (pattern !== 'heart') {
    scatter(portrait ? 23 : 40, pattern === 'ring' ? 0.62 : 0.69, 0.023, 4, 1)
    scatter(22, 0.38, 0.056, 6, 2)
  }
  if (sparks.length > 2200) sparks.splice(0, sparks.length - 2200)
}
// In the binary view a symbol spans whole cells, so sparks still read as
// hashes, asterisks and ampersands made from illuminated ones and zeroes.
function codeSpark(mark, x, y, color) {
  const a = round((x / W) * grid.width) - 2,
    b = round((y / H) * grid.height) - 3
  const rows = glyphs[mark]
  for (let j = 0; j < rows.length; j++) {
    const top = floor(((b + j) * H) / grid.height)
    const h = floor(((b + j + 1) * H) / grid.height) - top
    for (let i = 0; i < rows[j].length; i++) {
      if (rows[j][i] !== '1') continue
      const left = floor(((a + i) * W) / grid.width)
      const w = floor(((a + i + 1) * W) / grid.width) - left
      box(left, top, max(1, w), max(1, h), color)
    }
  }
}
function glyphAt(mark, x, y, c) {
  const bitmap = glyphs[mark]
  for (let j = 0; j < bitmap.length; j++)
    for (let i = 0; i < bitmap[j].length; i++) {
      if (bitmap[j][i] === '1') px(x + i - 2, y + j - 3, c)
    }
}
function drawFireworks(dt) {
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (let i = rockets.length - 1; i >= 0; i--) {
    const rocket = rockets[i]
    rocket.t += dt
    const u = rocket.t / rocket.rise
    if (u >= 1) {
      explode(rocket.x, rocket.y, rocket.pattern, rocket.palette, rocket.size)
      rockets.splice(i, 1)
      continue
    }
    for (let k = 0; k < 25; k++) {
      const f = u - k * 0.008
      if (f < 0) break
      const a = mix(rocket.start, rocket.x, f) + sin(f * PI) * 7
      const b = mix(rocket.startY, rocket.y, 1 - (1 - f) ** 1.7)
      g.globalAlpha = 1 - k / 25
      if (k === 0) {
        halo(a, b, 9, rocket.palette[1], 0.69)
        gleam(a, b, 1, cream)
      } else {
        px(a + sin(k * 12 + rocket.phase) * k * 0.092, b, k % 3 ? gold : cream)
      }
    }
    g.globalAlpha = 1
  }
  for (let i = flares.length - 1; i >= 0; i--) {
    const f = flares[i]
    f.t += dt
    if (f.t > 2.4) {
      flares.splice(i, 1)
      continue
    }
    const alpha = pow(max(0, 1 - f.t / 0.95), 4) * (reduceMotion ? 0.3 : 1)
    halo(f.x, f.y, 55 + f.t * 60, f.color, 0.42 * alpha)
    halo(f.x, f.y, 16, cream, 0.84 * alpha)
    if (f.t < 0.15) gleam(f.x, f.y, 3, cream)
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]
    s.t += dt
    const t = s.t - s.offset
    if (t < 0) continue
    if (t > s.lifetime || s.y >= sea + 2) {
      sparks.splice(i, 1)
      continue
    }
    const decay = Math.exp(-dt * s.drag)
    s.vx *= decay
    s.vy = s.vy * decay + s.gravity * dt
    s.x += dt * s.vx
    s.y += dt * s.vy
    const a = clamp(t / s.lifetime),
      alpha = clamp((1 - a) * 2.2) * clamp(t * 5, 0.16, 1)
    const pulse = sin(s.seed + t * 24)
    g.globalAlpha = alpha * (0.86 + 0.13 * pulse)
    const x = round(s.x),
      y = round(s.y)
    const char = s.mark && t > 0.17 && a < 0.84
    // Reconstruct earlier positions along the drag curve. Long trails curl
    // under gravity even as the frame rate changes.
    const length = s.stream ? min(t * 0.74, 0.47) : min(t * 0.4, 0.125)
    const samples = s.stream ? 20 : 5
    const terminal = s.gravity / s.drag
    for (let k = 1; k <= samples; k++) {
      const lag = (length * k) / samples
      const offset = Math.expm1(s.drag * lag) / s.drag
      const fx = x - s.vx * offset,
        fy = y - terminal * lag - (s.vy - terminal) * offset
      g.globalAlpha = alpha * (1 - k / samples) * clamp(1 - a) * (s.stream ? 0.65 : 0.31)
      px(fx, fy, s.color)
    }
    g.globalAlpha = alpha * (0.91 + 0.08 * pulse)
    if (char) {
      halo(x, y, 8, s.color, 0.42)
      const c = a < 0.18 ? s.bright : s.color
      if (!binary) glyphAt(s.mark, x, y, c)
      else if (s.seed < (portrait ? 0.52 : 1.32) && a > 0.24 && a < 0.76) codeSpark(s.mark, x, y, c)
      else gleam(x, y, 1, c)
    } else {
      halo(x, y, a < 0.5 ? 5 : 3, s.color, 0.33)
      if (pulse > 0.83 && a > 0.38) gleam(x, y, 1, s.bright)
      else px(x, y, a < 0.32 ? s.bright : s.color)
    }
  }
  g.restore()
}

function reflectedLight(t) {
  // Disperse the light of a burst over a wider stretch of water than a window.
  for (const f of flares) {
    const energy = (1 - f.t / 2.4) ** 2 * (reduceMotion ? 0.36 : 1)
    const breadth = 12 + f.t * 28
    halo(f.x, sea + 12, breadth * 1.7, f.color, energy * 0.29, 0.81)
    for (let i = 0; i < 66; i++) {
      const y = (i * (H - sea)) / 89
      const x = f.x + sin(i * 7.8 + t * 2.2) * cos(i * 0.45 + t * 0.61) * breadth
      g.globalAlpha = energy * (0.36 + 0.32 * cos(i * 13.9 + t * 1.8)) * (1 - i / 66)
      box(x, sea + y, 2 + ((i * 7) % 9), 1, f.color)
    }
    g.globalAlpha = 1
  }
}

// A short preview and the real show share the choreography, never the time source.
let previewAt = null,
  wasMidnight = false,
  nextVolley = 0
function setPreview(on, t) {
  previewAt = on ? t : null
  const button = document.getElementById('show')
  button.setAttribute('aria-pressed', on)
  button.setAttribute('aria-label', on ? 'Stop preview' : 'Preview fireworks and sunrise')
  button.title = button.getAttribute('aria-label') + ' (P)'
  if (!on) {
    rockets.length = 0
    sparks.length = 0
    flares.length = 0
  }
  nextVolley = 0
}
function perform(now, t) {
  const live = now >= MIDNIGHT
  if (live && !wasMidnight) {
    setPreview(false, t)
    wasMidnight = true
    document.getElementById('announcement').textContent = 'Happy New Year 2027!'
    document.getElementById('show').hidden = true
    // Bursts appear on the first midnight frame without waiting for a launch climb.
    explode(W * 0.175, H * 0.278, 'bloom', palettes[0], 0.98)
    explode(W * 0.807, H * 0.298, 'ring', palettes[1], 1.04)
    explode(W * 0.48, H * 0.5, 'willow', palettes[2], 0.78)
    nextVolley = t + 0.14
  }
  if (!live && previewAt === null) return
  const elapsed = live ? (now - MIDNIGHT) * 0.001 : t - previewAt
  if (!live && elapsed >= 15) {
    setPreview(false, t)
    return
  }
  if (t < nextVolley || (!live && elapsed > 12)) return
  const finale = elapsed % 50 > 41
  const shape = choose(['bloom', 'bloom', 'ring', 'willow', 'bloom', 'heart'])
  const band = floor(elapsed * 2) % 2 === 0 || Math.random() < 0.18 ? 0.16 : 0.84
  const x = W * clamp(band + (Math.random() - 0.5) * 0.26, 0.1, 0.9)
  const y = H * (0.11 + Math.random() * 0.31)
  launch(x, y, shape, undefined, 0.7 + Math.random() * 0.43)
  if (!reduceMotion && (finale || Math.random() < 0.26 || elapsed < 0.24))
    launch(W - x, H * (0.17 + Math.random() * 0.25), choose(['ring', 'bloom', 'willow']), undefined, 0.87)
  if (!reduceMotion && Math.random() < 0.45)
    launch(
      W * (0.36 + Math.random() * 0.28),
      H * (0.43 + Math.random() * 0.11),
      'willow',
      undefined,
      0.72,
    )
  nextVolley =
    t + (reduceMotion ? 1.85 : finale ? 0.42 : elapsed < 12 ? 0.66 : 0.96) + Math.random() * 0.35
}
