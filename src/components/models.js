import * as THREE from 'three'

// Простые 3D-модели из фигур. c1 — основной цвет бренда, c2 — отделка
export function buildModel(slug, c1, c2) {
  const g = new THREE.Group()
  const DARK = 0x1c120c, WHITE = 0xf4f1e8, STEEL = 0xcfd3d8
  const add = (geo, color, x = 0, y = 0, z = 0, rz = 0, rx = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: color === STEEL ? 0.8 : 0.25, side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.rotation.set(rx, 0, rz)
    g.add(m)
    return m
  }
  const box = (w, h, d, c, ...p) => add(new THREE.BoxGeometry(w, h, d), c, ...p)
  const cyl = (a, b, h, c, ...p) => add(new THREE.CylinderGeometry(a, b, h, 32), c, ...p)
  const ball = (r, c, ...p) => add(new THREE.SphereGeometry(r, 24, 16), c, ...p)
  const ring = (r, t, c, ...p) => add(new THREE.TorusGeometry(r, t, 12, 48), c, ...p)
  const tube = (points, r, c) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([x, y, z = 0]) => new THREE.Vector3(x, y, z))), 80, r, 12), c)
  const strings = (n, len, y, z) => { for (let i = 0; i < n; i++) box(0.015, len, 0.015, STEEL, (i - (n - 1) / 2) * 0.09, y, z) }
  const keys = (n, w, y, z) => {
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + 0.5) * (w / n)
      box((w / n) * 0.9, 0.15, 0.8, WHITE, x, y, z)
      if (![2, 6].includes(i % 7) && i < n - 1) box((w / n) * 0.55, 0.14, 0.5, 0x111111, x + w / n / 2, y + 0.12, z - 0.15)
    }
  }
  const body = (rx, top, waist) => {
    const s = new THREE.Shape()
    s.moveTo(0, -2)
    s.bezierCurveTo(rx * 1.4, -2, rx * 1.3, -0.2, waist, 0)
    s.bezierCurveTo(top * 1.3, 0.3, top, 1.8, 0, 1.7)
    s.bezierCurveTo(-top, 1.8, -top * 1.3, 0.3, -waist, 0)
    s.bezierCurveTo(-rx * 1.3, -0.2, -rx * 1.4, -2, 0, -2)
    add(new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelSize: 0.12, bevelThickness: 0.1, curveSegments: 32 }), c1, 0, 0, -0.3)
  }
  const neck = (len, n) => {
    box(0.45, len, 0.2, DARK, 0, 1.2 + len / 2, 0.35)
    box(0.7, 0.9, 0.2, c1, 0, 1.6 + len, 0.35)
    box(1, 0.15, 0.15, DARK, 0, -1.2, 0.5)
    strings(n, len + 2.4, len / 2, 0.55)
  }
  let label = [0, -0.55, 0.55]

  if (['guitar', 'ukulele', 'bass-guitar', 'mandolin'].includes(slug)) {
    const [rx, top, waist, len, n] = { guitar: [1.7, 1.4, 1, 3, 6], ukulele: [1.3, 1, 0.8, 2, 4], 'bass-guitar': [1.5, 1.1, 0.8, 4.6, 4], mandolin: [1.9, 0.8, 0.9, 2.2, 8] }[slug]
    body(rx, top, waist); neck(len, n)
    if (slug === 'bass-guitar') { box(1.1, 0.3, 0.1, 0x111111, 0, 0.2, 0.45); box(1.1, 0.3, 0.1, 0x111111, 0, 0.8, 0.45) }
    else { ring(0.5, 0.08, c2, 0, 0.3, 0.42); add(new THREE.CircleGeometry(0.46, 32), 0x050505, 0, 0.3, 0.42) }
  } else if (['violin', 'viola', 'cello', 'double-bass'].includes(slug)) {
    const w = { violin: 1.2, viola: 1.35, cello: 1.5, 'double-bass': 1.8 }[slug]
    body(w, w * 0.85, 0.65); neck(slug === 'double-bass' ? 3.2 : 2.2, 4)
    ring(0.25, 0.1, c2, 0, slug === 'double-bass' ? 5 : 4, 0.35)
    for (const x of [-0.65, 0.65]) box(0.08, 1, 0.05, 0x050505, x, -0.2, 0.45, x / 3)
    if (slug === 'cello' || slug === 'double-bass') cyl(0.05, 0.02, 1.4, STEEL, 0, -2.7)
    else ball(0.45, DARK, -0.6, -1.5, 0.4)
  } else if (slug === 'banjo') {
    cyl(1.7, 1.7, 0.6, c1, 0, -0.3, 0, 0, Math.PI / 2); cyl(1.5, 1.5, 0.65, WHITE, 0, -0.3, 0, 0, Math.PI / 2)
    ring(1.6, 0.13, c2, 0, -0.3, 0.33); neck(3, 5)
  } else if (slug === 'piano') {
    box(5, 3.2, 1.4, c1); box(5.2, 0.2, 1.7, c2, 0, 1.7); keys(21, 4.6, -0.2, 1.1)
    for (const x of [-2.3, 2.3]) box(0.3, 1.5, 1.2, c1, x, -2.3)
    label = [0, 0.8, 0.75]
  } else if (slug === 'synthesizer' || slug === 'organ') {
    box(6, 0.5, 2.2, c1); keys(24, 5.6, 0.35, 0.5)
    for (let i = 0; i < 10; i++) cyl(0.12, 0.12, 0.2, c2, -2.5 + i * 0.55, 0.35, -0.6)
    if (slug === 'organ') { box(6, 2.6, 0.5, c1, 0, 1.5, -1); for (let i = 0; i < 11; i++) cyl(0.14, 0.14, 1.2 + (5 - Math.abs(i - 5)) * 0.35, STEEL, -2.5 + i * 0.5, 3.4, -1); box(5.6, 2.4, 1.6, c1, 0, -1.4, -0.3) }
    g.rotation.x = 0.35
    label = slug === 'organ' ? [0, 1.8, -0.7] : [0, 0, 1.15]
  } else if (slug === 'accordion' || slug === 'bayan') {
    for (const x of [-1.7, 1.7]) box(1.1, 3.4, 1.6, c1, x)
    for (let i = 0; i < 9; i++) box(0.16, i % 2 ? 2.9 : 3.2, i % 2 ? 1.2 : 1.5, i % 2 ? c2 : DARK, -1 + i * 0.25)
    for (let i = 0; i < 8; i++) {
      if (slug === 'accordion') box(0.55, 0.3, 0.2, WHITE, 1.8, 1.3 - i * 0.37, 0.9)
      else for (const x of [1.45, 1.75, 2.05]) ball(0.11, WHITE, x, 1.3 - i * 0.37, 0.85)
      for (const x of [-1.9, -1.55]) ball(0.09, STEEL, x, 1.1 - i * 0.3, 0.85)
    }
    label = [-1.7, 1.45, 0.82]
  } else if (slug === 'drums') {
    const drum = (r, h, x, y, z, flat) => { cyl(r, r, h, c1, x, y, z, 0, flat); cyl(r * 0.93, r * 0.93, h + 0.05, WHITE, x, y, z, 0, flat); ring(r, 0.07, STEEL, x, y, z + (flat ? h / 2 : 0), 0, flat ? 0 : Math.PI / 2) }
    drum(1.5, 1.4, 0, -0.8, 0, Math.PI / 2); drum(0.7, 0.7, -0.9, 1.3, 0, 0.5); drum(0.7, 0.7, 0.9, 1.3, 0, 0.5); drum(0.8, 0.6, -2.4, -0.4, 0.5, 0.25)
    for (const x of [-2.7, 2.7]) { cyl(0.05, 0.05, 4, STEEL, x, 0); cyl(1, 1, 0.05, c2, x, 2, 0, x / 12, 0.3) }
    label = [0, -0.8, 0.8]
  } else if (slug === 'flute' || slug === 'clarinet') {
    const col = slug === 'flute' ? STEEL : 0x151515
    cyl(0.28, 0.28, 7, col); for (const y of [-2.5, 0, 2.6]) cyl(0.33, 0.33, 0.45, c1, 0, y)
    for (let i = 0; i < 9; i++) cyl(0.16, 0.16, 0.12, c2, 0, 2 - i * 0.48, 0.3, 0, Math.PI / 2)
    if (slug === 'clarinet') { cyl(0.28, 0.7, 1, c1, 0, -4); cyl(0.1, 0.26, 0.8, DARK, 0, 3.9) }
    g.rotation.z = -0.7
    label = [0, 2.6, 0.4]
  } else if (slug === 'saxophone') {
    tube([[-1.4, 3.2], [-0.5, 3.4], [-0.3, 2], [0, -1.5], [0.6, -2.5], [1.5, -2], [1.7, -0.6]], 0.38, c1)
    cyl(0.95, 0.4, 1.2, c1, 1.75, -0.1); ring(0.95, 0.07, c2, 1.75, 0.5, 0, 0, Math.PI / 2)
    for (let i = 0; i < 7; i++) ball(0.17, c2, -0.25 + i * 0.03, 1.5 - i * 0.45, 0.4)
    label = [1.75, -0.1, 0.8]
  } else if (slug === 'trumpet' || slug === 'trombone') {
    const L = slug === 'trombone' ? 4 : 2.6
    tube([[-L, 0.6], [0, 0.6], [L - 1, 0.6]], 0.17, c1)
    tube([[L - 1, -0.6], [-L + 1, -0.6], [-L + 0.4, 0], [-L + 1, 0.4], [L - 1.4, 0]], 0.17, c1)
    cyl(1, 0.18, 1.8, c1, L - 0.1, 0.6, 0, -Math.PI / 2); ring(1, 0.07, c2, L + 0.8, 0.6).rotation.y = Math.PI / 2
    if (slug === 'trumpet') for (const x of [-0.6, 0, 0.6]) { cyl(0.2, 0.2, 1.9, c2, x, 0.2); ball(0.2, WHITE, x, 1.35) }
    label = [0, -0.1, 0.5]
  } else if (slug === 'harp') {
    cyl(0.22, 0.22, 6, c1, -2, 0); tube([[-2, 3], [-0.8, 3.5], [0.6, 2.2], [2, 2.6]], 0.2, c1); tube([[2, 2.6], [0, -0.5], [-2, -3]], 0.35, c1); box(1.5, 0.4, 1, c2, -2, -3.1)
    for (let i = 0; i < 14; i++) { const x = -1.7 + i * 0.25, lo = -2.55 + i * 0.36, hi = 2.9 - i * 0.04; box(0.02, hi - lo, 0.02, STEEL, x, (hi + lo) / 2) }
    label = [-2, -3.1, 0.55]
  } else if (slug === 'harmonica') {
    box(5, 0.5, 1.4, DARK); for (const y of [-0.38, 0.38]) box(5.2, 0.3, 1.5, c1, 0, y)
    for (let i = 0; i < 10; i++) box(0.28, 0.25, 0.05, 0x050505, -2.1 + i * 0.47, 0, 0.72)
    g.rotation.x = 0.4
    label = [0, 0.38, 0.8]
  } else if (slug === 'bagpipes') {
    ball(1.6, c1, 0, -0.5).scale.set(1.3, 1, 0.7)
    for (const [x, h] of [[-0.9, 3], [-0.2, 3.8], [0.5, 3]]) { cyl(0.14, 0.14, h, DARK, x, h / 2); cyl(0.26, 0.18, 0.5, c2, x, h) }
    tube([[1.4, 0], [2.6, 1], [2.9, 2.2]], 0.13, DARK); cyl(0.14, 0.32, 2.6, DARK, 1.2, -2.7, 0, 0.4)
    label = [0, -0.5, 1.2]
  } else if (slug === 'xylophone') {
    for (let i = 0; i < 10; i++) { box(0.45, 3.6 - i * 0.2, 0.25, i % 2 ? c1 : c2, -2.5 + i * 0.56); cyl(0.14, 0.14, 2 - i * 0.12, STEEL, -2.5 + i * 0.56, 0, -0.6) }
    for (const y of [-0.7, 0.7]) box(6, 0.18, 0.2, DARK, 0, y, -0.2)
    g.rotation.x = -0.4
    label = [0, -2.3, 0.2]
  } else {
    ball(2.4, c1).scale.set(1, 0.4, 1); ring(2.4, 0.1, c2, 0, 0, 0, 0, Math.PI / 2); ball(0.45, c2, 0, 0.9)
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; ring(0.35, 0.05, c2, Math.cos(a) * 1.55, 0.74, Math.sin(a) * 1.55, 0, Math.PI / 2 + Math.sin(a) * 0.35) }
    g.rotation.x = 0.6
    label = [0, 0, 2.5]
  }
  return { group: g, label }
}
