import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { buildModel } from './models'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

// [основной цвет, отделка, размер]
const STYLE = { Fender: [0xe8481c, 0xffa12b, 0.8], Yamaha: [0x151515, 0xf2c200, 1.15] }
const OTHER = [[0x1747a6, 0xdfe6f5, 1], [0x7a1730, 0xd9a441, 1.08], [0x1f7a55, 0xf0e6c8, 0.9], [0x6a35a8, 0x52d6d0, 1.02], [0xb9772f, 0x3a2416, 0.95]]

export default function Instrument3D({ slug, brand, index, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const [color, edge, size] = STYLE[brand] || OTHER[index % OTHER.length]
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, el.clientWidth / el.clientHeight, 0.1, 100)
    camera.position.z = Math.max(13, 9 / camera.aspect)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(el.clientWidth, el.clientHeight)
    el.appendChild(renderer.domElement)
    const { group, label: at } = buildModel(slug, color, edge)
    const canvas = Object.assign(document.createElement('canvas'), { width: 512, height: 128 })
    const g = canvas.getContext('2d')
    g.font = 'bold 84px sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#fff'
    g.fillText(brand, 256, 64, 500)
    const label = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.36), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true }))
    label.position.set(...at)
    group.add(label)
    // выравниваем любую модель по центру и под размер экрана
    const bounds = new THREE.Box3().setFromObject(group)
    const dim = bounds.getSize(new THREE.Vector3())
    const holder = new THREE.Group()
    group.position.sub(bounds.getCenter(new THREE.Vector3()))
    holder.add(group)
    holder.scale.setScalar((7 / Math.max(dim.x, dim.y, dim.z)) * size)
    scene.add(holder, new THREE.HemisphereLight(0xffffff, 0x333344, 2.2))
    const light = new THREE.DirectionalLight(0xffffff, 2)
    light.position.set(4, 5, 8)
    scene.add(light)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.autoRotate = true
    renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera) })
    return () => { renderer.setAnimationLoop(null); controls.dispose(); renderer.dispose(); renderer.domElement.remove() }
  }, [slug, brand, index])

  return (
    <div className="viewer">
      <button className="btn btn--white" onClick={onClose}>Закрыть</button>
      <div ref={ref} className="viewer__scene" />
      <p>{brand}: вращайте мышью или пальцем</p>
    </div>
  )
}
