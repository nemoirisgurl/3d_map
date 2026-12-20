import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import campusModelUrl from './assets/campus_3d_prototype.glb?url'
import kmutnbLogoUrl from './assets/kmutnb_logo.svg'
import './App.css'

type Projection = 'perspective' | 'isometric'
type MapApi = {
  controls: OrbitControls
  zoom: (inward: boolean) => void
  reset: () => void
  setProjection: (projection: Projection) => void
}

const buildingNames: Record<string, { th: string; en: string }> = {
  '11': { th: 'อาคารบัณฑิตวิทยาลัยวิศวกรรมศาสตร์นานาชาติสิรินธรไทย–เยอรมัน', en: 'Sirindhorn International Thai–German Graduate School of Engineering (TGGS)' },
  '12': { th: 'อาคารกองอาคารสถานที่และยานพาหนะ', en: 'Building and Vehicle Department' },
  '13': { th: 'อาคารปฏิบัติการเทคโนโลยีเครื่องจักรกลไฟฟ้าและเครื่องจักรกลหนัก', en: 'Operation Building of Electrical and Heavy Equipment Technology' },
  '14': { th: 'สถานีไฟฟ้าย่อย', en: 'Electrical Substation' },
  '21': { th: 'อาคารอเนกประสงค์', en: 'President Office Building' },
  '22': { th: 'อาคารอเนกประสงค์', en: 'President Office Building' },
  '23': { th: 'อาคารนวมินทรราชินี', en: 'Navamindra Rajini Building' },
  '41': { th: 'คณะสถาปัตยกรรมและการออกแบบ', en: 'Faculty of Architecture and Design' },
  '42': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '43': { th: 'สถาบันนวัตกรรมเทคโนโลยีไทย–ฝรั่งเศส', en: 'Thai–French Innovation Institute (TFII)' },
  '44': { th: 'คณะครุศาสตร์อุตสาหกรรม', en: 'Faculty of Technical Education' },
  '46': { th: 'คณะศิลปศาสตร์ประยุกต์', en: 'Faculty of Applied Arts' },
  '47': { th: 'สถาบันวิจัยวิทยาศาสตร์และเทคโนโลยี', en: 'Science and Technology Research Institute (STRI)' },
  '52': { th: 'คณะครุศาสตร์อุตสาหกรรม', en: 'Faculty of Technical Education' },
  '62': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '63': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '64': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '65': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '66': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '67': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '68': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '69': { th: 'วิทยาลัยเทคโนโลยีอุตสาหกรรม', en: 'College of Industrial Technology' },
  '72': { th: 'อาคารยิมเนเซียม', en: 'Gymnasium' },
  '73': { th: 'สถาบันสหกิจศึกษาและพัฒนาสื่ออิเล็กทรอนิกส์ไทย–เยอรมัน', en: 'Thai–German Dual Education and e-Learning Development Institute (TGDE)' },
  '75': { th: 'คณะวิทยาศาสตร์ประยุกต์', en: 'Faculty of Applied Science' },
  '76': { th: 'อาคารสำนักพัฒนาเทคนิคศึกษา', en: 'Institute for Technical Education (ITED)' },
  '77': { th: 'อาคาร 40 ปี มจพ. และโรงอาหารกลาง', en: '40th Year Building and Main Canteen' },
  '78': { th: 'คณะวิทยาศาสตร์ประยุกต์', en: 'Faculty of Applied Science' },
  '79': { th: 'อาคารสโมสรบุคลากร มจพ.', en: 'Health Service and Recreation Center' },
  '81': { th: 'คณะวิศวกรรมศาสตร์', en: 'Faculty of Engineering' },
  '82': { th: 'คณะวิศวกรรมศาสตร์', en: 'Faculty of Engineering' },
  '83': { th: 'คณะวิศวกรรมศาสตร์', en: 'Faculty of Engineering' },
  '84': { th: 'คณะวิศวกรรมศาสตร์', en: 'Faculty of Engineering' },
  '85': { th: 'คณะวิศวกรรมศาสตร์', en: 'Faculty of Engineering' },
  '86': { th: 'คณะวิศวกรรมศาสตร์', en: 'Faculty of Engineering' },
  '88': { th: 'คณะวิศวกรรมศาสตร์', en: 'Faculty of Engineering' },
  '89': { th: 'คณะวิศวกรรมศาสตร์', en: 'Faculty of Engineering' },
  '90': { th: 'โรงเรียนเตรียมวิศวกรรมศาสตร์ ไทย–เยอรมัน', en: 'Thai–German Pre-Engineering School' },
  '91': { th: 'โรงเรียนเตรียมวิศวกรรมศาสตร์ ไทย–เยอรมัน', en: 'Thai–German Pre-Engineering School' },
  '92': { th: 'อาคารศูนย์ที่พักเพื่อการเรียนรู้และสันทนาการ', en: 'KMUTNB Dormitory' },
  '93': { th: 'อาคารศูนย์ที่พักเพื่อการเรียนรู้และสันทนาการ', en: 'KMUTNB Dormitory' },
  '94': { th: 'สนามกีฬา', en: 'Stadium' },
  '95': { th: 'วิทยาลัยนานาชาติ', en: 'International College' },
  '96': { th: 'คณะพัฒนาธุรกิจและอุตสาหกรรม', en: 'Faculty of Business and Industrial Development' },
  '97': { th: 'โรงเรียนเตรียมวิศวกรรมศาสตร์ ไทย–เยอรมัน', en: 'Thai–German Pre-Engineering School' },
  '98': { th: 'โรงอาหาร', en: 'Canteen' },
  '99': { th: 'อาคารเก็บเอกสาร', en: 'Document Storage Building' },
}

const uiText = {
  th: {
    campusView: 'แผนที่สามมิติภายในมหาวิทยาลัย', reset: 'กลับมุมมองเริ่มต้น', campusMap: 'แผนที่มหาวิทยาลัย',
    explore: 'สำรวจ', grounds: 'พื้นที่โดยรอบ', intro: 'สำรวจอาคาร เส้นทาง และพื้นที่ต่าง ๆ ภายในมหาวิทยาลัย',
    currentView: 'พื้นที่ที่กำลังดู', overview: 'ภาพรวมมหาวิทยาลัย', interactive: 'โมเดลสามมิติแบบโต้ตอบ', mapKey: 'สัญลักษณ์แผนที่',
    buildings: 'อาคาร', learning: 'การเรียนและกิจกรรม', green: 'พื้นที่สีเขียว', gardens: 'สวนและพื้นที่เปิด', paths: 'ทางเดิน', walkways: 'เส้นทางภายในมหาวิทยาลัย',
    drag: 'ลากเพื่อหมุน', scroll: 'เลื่อนเพื่อซูม', modelView: 'มุมมองโมเดล', perspective: 'มุมมองเปอร์สเปกทีฟ', isometric: 'มุมมองไอโซเมตริก',
    loading: 'กำลังโหลดแผนที่', wait: 'โปรดรอสักครู่', loadError: 'โหลดแผนที่ไม่สำเร็จ', checkAsset: 'ตรวจสอบว่าไฟล์ GLB พร้อมใช้งาน',
    siteModel: 'โมเดลพื้นที่มหาวิทยาลัย', selected: 'อาคารที่เลือก', selectedArea: 'พื้นที่ส่วนกลาง', clickPart: 'คลิกอาคารบนแผนที่เพื่อดูชื่อ',
    model: 'โมเดล', campus: 'มหาวิทยาลัย', built: 'แผนที่สำหรับสำรวจ',
  },
  en: {
    campusView: 'CAMPUS SPATIAL VIEW', reset: 'Reset view', campusMap: 'CAMPUS MAP',
    explore: 'Explore', grounds: 'the grounds.', intro: 'A closer look at the places, paths, and spaces that bring our campus to life.',
    currentView: 'CURRENT VIEW', overview: 'Campus overview', interactive: 'Interactive 3D model', mapKey: 'MAP KEY',
    buildings: 'Buildings', learning: 'Learning & community', green: 'Green spaces', gardens: 'Gardens & open areas', paths: 'Walkways', walkways: 'Paths around campus',
    drag: 'DRAG TO ORBIT', scroll: 'SCROLL TO ZOOM', modelView: 'MODEL VIEW', perspective: 'Perspective', isometric: 'Isometric',
    loading: 'Preparing campus model', wait: 'This may take a moment', loadError: 'Could not load the map', checkAsset: 'Check that the GLB asset is available.',
    siteModel: '3D SITE MODEL', selected: 'SELECTED BUILDING', selectedArea: 'Campus area', clickPart: 'CLICK A BUILDING TO SEE ITS NAME',
    model: 'MODEL', campus: 'CAMPUS', built: 'BUILT FOR EXPLORATION',
  },
}

type SelectedPart = {
  id: string | null
  th: string
  en: string
  subTh: string
  subEn: string
}

const landmarkNames: Array<{ prefix: string; th: string; en: string; subTh: string; subEn: string }> = [
  { prefix: 'Bridge_CentralWest', th: 'สะพานรถยนต์กลาง–ตะวันตก', en: 'Central–West Road Bridge', subTh: 'สะพานข้ามคลองบางเขนใหม่', subEn: 'VEHICULAR BRIDGE' },
  { prefix: 'Bridge_NorthEast', th: 'สะพานรถยนต์ตะวันออกเฉียงเหนือ', en: 'North–East Road Bridge', subTh: 'สะพานข้ามคลองบางเขนใหม่', subEn: 'VEHICULAR BRIDGE' },
  { prefix: 'Footbridge_SW', th: 'สะพานคนเดินฝั่งตะวันตกเฉียงใต้', en: 'Southwest Pedestrian Footbridge', subTh: 'สะพานสำหรับเดินเท้า', subEn: 'PEDESTRIAN FOOTBRIDGE' },
  { prefix: 'Footbridge_CentralEast', th: 'สะพานคนเดินกลาง–ตะวันออก', en: 'Central–East Pedestrian Footbridge', subTh: 'สะพานสำหรับเดินเท้า', subEn: 'PEDESTRIAN FOOTBRIDGE' },
  { prefix: 'Monument_Rama4', th: 'ลานพระบรมรูป ร.4', en: 'Statue of King Mongkut (Rama IV)', subTh: 'จุดสำคัญภายในมหาวิทยาลัย', subEn: 'CAMPUS LANDMARK' },
  { prefix: 'Plaza_Ochre', th: 'ลานเฉลิมพระเกียรติ', en: 'Chaloem Phrakiat Plaza', subTh: 'ลานกิจกรรมส่วนกลาง', subEn: 'CENTRAL PLAZA' },
  { prefix: 'Stadium_94', th: 'สนามกีฬา (อาคาร 94)', en: 'Campus Stadium (No. 94)', subTh: 'อาคารหมายเลข 94', subEn: 'BUILDING NO. 94' },
  { prefix: 'Detail_Stadium_94', th: 'สนามกีฬา (อาคาร 94)', en: 'Campus Stadium (No. 94)', subTh: 'อาคารหมายเลข 94', subEn: 'BUILDING NO. 94' },
  { prefix: 'Canal_', th: 'คลองบางเขนใหม่', en: 'Khlong Bang Khen Mai', subTh: 'แนวคลองผ่านกลางมหาวิทยาลัย', subEn: 'CAMPUS CANAL' },
  { prefix: 'Detail_Canal', th: 'คลองบางเขนใหม่', en: 'Khlong Bang Khen Mai', subTh: 'แนวคลองผ่านกลางมหาวิทยาลัย', subEn: 'CAMPUS CANAL' },
  { prefix: 'Detail_Roads', th: 'ถนนภายในมหาวิทยาลัย', en: 'Campus Road Network', subTh: 'เส้นทางสัญจร', subEn: 'ROADWAY' },
  { prefix: 'Detail_Walkways', th: 'ทางเดินเท้า', en: 'Pedestrian Walkway', subTh: 'เส้นทางเดินเท้า', subEn: 'WALKWAY' },
  { prefix: 'Detail_Parking', th: 'พื้นที่จอดรถ', en: 'Campus Parking Area', subTh: 'จุดจอดรถ', subEn: 'PARKING AREA' },
]

function findPartInfo(object: THREE.Object3D): SelectedPart | null {
  let current: THREE.Object3D | null = object
  while (current) {
    const match = current.name.match(/^(?:Bldg|Pin)_(\d+)(?:_|$)/)
    if (match) {
      const id = match[1]
      const info = buildingNames[id]
      return {
        id,
        th: info?.th ?? `อาคาร ${id}`,
        en: info?.en ?? `Building ${id}`,
        subTh: `อาคารหมายเลข ${id}`,
        subEn: `BUILDING NO. ${id}`,
      }
    }
    const landmark = landmarkNames.find((item) => current!.name.startsWith(item.prefix))
    if (landmark) {
      return { id: null, th: landmark.th, en: landmark.en, subTh: landmark.subTh, subEn: landmark.subEn }
    }
    current = current.parent
  }
  return null
}

function App() {
  const mountRef = useRef<HTMLDivElement>(null)
  const mapApiRef = useRef<MapApi | null>(null)
  const spatialLabelRef = useRef<HTMLDivElement>(null)
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [projection, setProjection] = useState<Projection>('isometric')
  const [language, setLanguage] = useState<'th' | 'en'>('th')
  const [selectedPart, setSelectedPart] = useState<SelectedPart | null>(null)
  const [xrSupport, setXrSupport] = useState<{ ar: boolean; vr: boolean }>({ ar: false, vr: false })
  const [xrMode, setXrMode] = useState<'none' | 'ar' | 'vr'>('none')
  const [xrNotice, setXrNotice] = useState<string | null>(null)
  const xrSessionRef = useRef<XRSession | null>(null)
  const t = uiText[language]
  const selectedName = selectedPart ? selectedPart[language] : t.selectedArea

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#faf6f2')
    scene.fog = new THREE.Fog('#faf6f2', 34, 100)

    const perspectiveCamera = new THREE.PerspectiveCamera(38, 1, 0.1, 1000)
    perspectiveCamera.position.set(18, 18, 24)
    const isometricCamera = new THREE.OrthographicCamera(-18, 18, 18, -18, 0.1, 1000)
    isometricCamera.position.copy(perspectiveCamera.position)
    let activeCamera: THREE.Camera = isometricCamera
    let projectionMode: Projection = 'isometric'

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.xr.enabled = true
    renderer.xr.setReferenceSpaceType('local-floor')
    mount.appendChild(renderer.domElement)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    const environmentTarget = pmrem.fromScene(room, 0.04)
    scene.environment = environmentTarget.texture
    room.dispose()
    pmrem.dispose()

    scene.add(new THREE.HemisphereLight('#f7fff9', '#718479', 1.25))
    const sun = new THREE.DirectionalLight('#fff4da', 3.2)
    sun.position.set(18, 30, 12)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -35
    sun.shadow.camera.right = 35
    sun.shadow.camera.top = 35
    sun.shadow.camera.bottom = -35
    sun.shadow.bias = -0.00015
    scene.add(sun)

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.MeshStandardMaterial({ color: '#f3ece5', roughness: 1 }),
    )
    ground.rotation.x = -Math.PI / 2
    // The asset is centered in all three axes, so its base is usually below y = 0.
    // Reposition this after calibration so the floor meets the model instead of cutting through it.
    ground.position.y = -0.08
    ground.receiveShadow = true
    scene.add(ground)

    let controls = new OrbitControls(activeCamera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.07
    controls.minPolarAngle = 0.12
    controls.maxPolarAngle = Math.PI / 2.05
    controls.minDistance = 5
    controls.maxDistance = 70
    controls.target.set(0, 0, 0)

    const pivot = new THREE.Group()
    pivot.name = 'Campus model pivot'
    scene.add(pivot)

    // WebXR AR/VR controllers & reticle
    const reticle = new THREE.Mesh(
      new THREE.RingGeometry(0.12, 0.16, 32).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: '#f26522' }),
    )
    reticle.matrixAutoUpdate = false
    reticle.visible = false
    scene.add(reticle)

    const controller0 = renderer.xr.getController(0)
    const controller1 = renderer.xr.getController(1)
    const laserGeom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -5),
    ])
    const laserMat = new THREE.LineBasicMaterial({ color: '#f26522' })
    controller0.add(new THREE.Line(laserGeom, laserMat))
    controller1.add(new THREE.Line(laserGeom.clone(), laserMat))
    scene.add(controller0)
    scene.add(controller1)

    let hitTestSource: XRHitTestSource | null = null
    let hitTestRequested = false
    let arPlaced = false
    const defaultBg = new THREE.Color('#faf6f2')
    const defaultFog = new THREE.Fog('#faf6f2', 34, 100)

    const onXrSelect = (event: { target: THREE.Object3D }) => {
      if (!modelReady) return
      if (xrSessionRef.current && reticle.visible && !arPlaced) {
        pivot.position.setFromMatrixPosition(reticle.matrix)
        arPlaced = true
        reticle.visible = false
        return
      }
      const tempMatrix = new THREE.Matrix4().identity().extractRotation(event.target.matrixWorld)
      raycaster.ray.origin.setFromMatrixPosition(event.target.matrixWorld)
      raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix)
      const hit = raycaster.intersectObject(pivot, true).find((item) => item.object instanceof THREE.Mesh)
      if (hit && hit.object instanceof THREE.Mesh) {
        const partInfo = findPartInfo(hit.object)
        setSelectedPart(partInfo)
      }
    }
    controller0.addEventListener('select', onXrSelect)
    controller1.addEventListener('select', onXrSelect)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const pointerDown = new THREE.Vector2()
    const focusTarget = new THREE.Vector3()
    const focusCameraPosition = new THREE.Vector3()
    const focusStartTarget = new THREE.Vector3()
    const focusStartCameraPosition = new THREE.Vector3()
    let focusProgress = 1
    const overviewTarget = new THREE.Vector3()
    const overviewCameraPosition = new THREE.Vector3()
    let overviewLabelAnchor: THREE.Vector3 | null = null
    let labelAnchor: THREE.Vector3 | null = null
    let modelReady = false
    let disposed = false
    let highlighted: THREE.Mesh | null = null
    let oldEmissives: Array<{ color: THREE.Color; intensity: number }> = []

    const clearHighlight = () => {
      if (!highlighted) return
      const materials = Array.isArray(highlighted.material) ? highlighted.material : [highlighted.material]
      materials.forEach((material, index) => {
        if (material instanceof THREE.MeshStandardMaterial && oldEmissives[index]) {
          material.emissive.copy(oldEmissives[index].color)
          material.emissiveIntensity = oldEmissives[index].intensity
        }
      })
      highlighted = null
      oldEmissives = []
    }

    const focusOn = (point: THREE.Vector3, size: number) => {
      focusStartTarget.copy(controls.target)
      focusStartCameraPosition.copy(activeCamera.position)
      focusTarget.copy(point)
      const direction = new THREE.Vector3().subVectors(activeCamera.position, controls.target)
      if (direction.lengthSq() < 0.001) direction.set(1, 0.8, 1)
      direction.normalize()
      const distance = projectionMode === 'isometric'
        ? Math.max(size * 1.7, 7)
        : Math.max(size * 2.2, 9)
      focusCameraPosition.copy(point).addScaledVector(direction, distance)
      focusProgress = 0
      labelAnchor = point.clone().add(new THREE.Vector3(0, Math.max(size * 0.55, 0.8), 0))
      const label = spatialLabelRef.current
      if (label) label.style.display = 'block'
    }

    const setProjectionMode = (nextProjection: Projection) => {
      if (projectionMode === nextProjection) return
      const oldCamera = activeCamera
      const oldTarget = controls.target.clone()
      const oldPosition = oldCamera.position.clone()
      controls.dispose()

      projectionMode = nextProjection
      activeCamera = nextProjection === 'perspective' ? perspectiveCamera : isometricCamera
      activeCamera.position.copy(oldPosition)
      activeCamera.lookAt(oldTarget)
      if (nextProjection === 'isometric' && modelReady) {
        const bounds = new THREE.Box3().setFromObject(pivot)
        const size = bounds.getSize(new THREE.Vector3())
        const span = Math.max(size.x, size.y, size.z)
        const aspect = mount.clientWidth / Math.max(mount.clientHeight, 1)
        const halfH = span * (aspect < 1 ? 0.72 / Math.max(aspect, 0.52) : 0.72)
        isometricCamera.left = -halfH * aspect
        isometricCamera.right = halfH * aspect
        isometricCamera.top = halfH
        isometricCamera.bottom = -halfH
        isometricCamera.updateProjectionMatrix()
      }
      controls = new OrbitControls(activeCamera, renderer.domElement)
      controls.enableDamping = true
      controls.dampingFactor = 0.07
      controls.minPolarAngle = 0.12
      controls.maxPolarAngle = Math.PI / 2.05
      controls.minDistance = 5
      controls.maxDistance = 70
      controls.target.copy(oldTarget)
      controls.update()
      controls.saveState()
      if (mapApiRef.current) mapApiRef.current.controls = controls
    }

    const mapApi: MapApi = {
      controls,
      zoom: (inward) => inward ? controls.dollyIn(1.2) : controls.dollyOut(1.2),
      reset: () => {
        if (modelReady) {
          focusStartTarget.copy(controls.target)
          focusStartCameraPosition.copy(activeCamera.position)
          focusTarget.copy(overviewTarget)
          focusCameraPosition.copy(overviewCameraPosition)
          focusProgress = 0
          labelAnchor = overviewLabelAnchor ? overviewLabelAnchor.clone() : null
          if (spatialLabelRef.current) {
            spatialLabelRef.current.style.display = labelAnchor ? 'flex' : 'none'
          }
        } else {
          controls.reset()
          labelAnchor = null
          if (spatialLabelRef.current) spatialLabelRef.current.style.display = 'none'
        }
        clearHighlight()
        setSelectedPart(null)
      },
      setProjection: setProjectionMode,
    }
    mapApiRef.current = mapApi

    const resize = () => {
      const width = mount.clientWidth
      const height = mount.clientHeight
      if (!width || !height) return
      const aspect = width / height
      perspectiveCamera.aspect = aspect
      perspectiveCamera.updateProjectionMatrix()
      const span = modelReady ? Math.max(...new THREE.Box3().setFromObject(pivot).getSize(new THREE.Vector3()).toArray()) : 22
      const halfH = span * (aspect < 1 ? 0.72 / Math.max(aspect, 0.52) : 0.72)
      isometricCamera.left = -halfH * aspect
      isometricCamera.right = halfH * aspect
      isometricCamera.top = halfH
      isometricCamera.bottom = -halfH
      isometricCamera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(mount)
    resize()

    const loader = new GLTFLoader()
    loader.load(
      campusModelUrl,
      (gltf) => {
        if (disposed) return
        const model = gltf.scene
        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true
            child.receiveShadow = true
            const materials = Array.isArray(child.material) ? child.material : [child.material]
            materials.forEach((material) => {
              if (material instanceof THREE.MeshStandardMaterial) material.envMapIntensity = 0.8
            })
          }
        })

        // Calibrate the asset in its own group, then put that group under a clean origin pivot.
        const calibration = new THREE.Group()
        calibration.name = 'Campus calibration'
        calibration.add(model)
        const bounds = new THREE.Box3().setFromObject(calibration)
        const center = bounds.getCenter(new THREE.Vector3())
        const size = bounds.getSize(new THREE.Vector3())
        const longestSide = Math.max(size.x, size.y, size.z)
        const scale = longestSide > 0 ? 22 / longestSide : 1
        calibration.scale.setScalar(scale)
        calibration.position.copy(center).multiplyScalar(-scale)
        pivot.add(calibration)

        const calibratedBounds = new THREE.Box3().setFromObject(pivot)
        const calibratedCenter = calibratedBounds.getCenter(new THREE.Vector3())
        const calibratedSize = calibratedBounds.getSize(new THREE.Vector3())
        const span = Math.max(calibratedSize.x, calibratedSize.y, calibratedSize.z)
        ground.position.y = calibratedBounds.min.y - Math.max(span * 0.004, 0.015)
        controls.target.copy(calibratedCenter)
        const aspect = mount.clientWidth / Math.max(mount.clientHeight, 1)
        const halfH = span * (aspect < 1 ? 0.72 / Math.max(aspect, 0.52) : 0.72)
        const zoomOut = aspect < 1 ? 1.15 : 1.0
        perspectiveCamera.position.set(span * 0.92 * zoomOut, span * 0.82 * zoomOut, span * 1.18 * zoomOut)
        perspectiveCamera.far = Math.max(1000, span * 30)
        perspectiveCamera.updateProjectionMatrix()
        isometricCamera.position.copy(perspectiveCamera.position)
        isometricCamera.left = -halfH * aspect
        isometricCamera.right = halfH * aspect
        isometricCamera.top = halfH
        isometricCamera.bottom = -halfH
        isometricCamera.far = Math.max(1000, span * 30)
        isometricCamera.updateProjectionMatrix()
        activeCamera.position.copy(perspectiveCamera.position)
        activeCamera.lookAt(calibratedCenter)
        controls.target.copy(calibratedCenter)
        controls.minDistance = span * 0.22
        controls.maxDistance = span * 5
        controls.update()
        controls.saveState()
        overviewTarget.copy(calibratedCenter)
        overviewCameraPosition.copy(activeCamera.position)
        focusTarget.copy(calibratedCenter)
        focusCameraPosition.copy(activeCamera.position)
        overviewLabelAnchor = calibratedCenter.clone().add(new THREE.Vector3(0, calibratedSize.y * 0.58, 0))
        labelAnchor = overviewLabelAnchor.clone()
        if (spatialLabelRef.current) spatialLabelRef.current.style.display = 'block'
        modelReady = true
        resize()
        setLoadState('ready')
      },
      undefined,
      (error) => {
        if (disposed) return
        console.error('Could not load the campus GLB model', error)
        setLoadState('error')
      },
    )

    const onPointerDown = (event: PointerEvent) => pointerDown.set(event.clientX, event.clientY)
    const onPointerUp = (event: PointerEvent) => {
      if (!modelReady || Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 5) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(pointer, activeCamera)
      const hit = raycaster.intersectObject(pivot, true).find((item) => item.object instanceof THREE.Mesh)
      if (!hit || !(hit.object instanceof THREE.Mesh)) {
        clearHighlight()
        labelAnchor = null
        if (spatialLabelRef.current) spatialLabelRef.current.style.display = 'none'
        setSelectedPart(null)
        return
      }

      clearHighlight()
      highlighted = hit.object
      const materials = Array.isArray(hit.object.material) ? hit.object.material : [hit.object.material]
      oldEmissives = materials.map((material) => material instanceof THREE.MeshStandardMaterial
        ? { color: material.emissive.clone(), intensity: material.emissiveIntensity }
        : { color: new THREE.Color(), intensity: 0 })
      materials.forEach((material) => {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.emissive.set('#f26522')
          material.emissiveIntensity = 0.45
        }
      })
      const box = new THREE.Box3().setFromObject(hit.object)
      const center = hit.point ?? box.getCenter(new THREE.Vector3())
      const partSize = box.getSize(new THREE.Vector3()).length()
      const partInfo = findPartInfo(hit.object)
      setSelectedPart(partInfo)
      focusOn(center, Math.max(partSize, 1))
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)

    const animate = (_time?: number, xrFrame?: XRFrame) => {
      if (renderer.xr.isPresenting && xrFrame) {
        const session = renderer.xr.getSession()
        if (session && !hitTestRequested) {
          hitTestRequested = true
          session.requestReferenceSpace('viewer').then((refSpace) => {
            session.requestHitTestSource?.({ space: refSpace })?.then((source) => {
              hitTestSource = source
            }).catch(() => {})
          }).catch(() => {})
        }
        if (hitTestSource && !arPlaced) {
          const refSpace = renderer.xr.getReferenceSpace()
          if (refSpace) {
            const hits = xrFrame.getHitTestResults(hitTestSource)
            if (hits.length > 0) {
              const pose = hits[0].getPose(refSpace)
              if (pose) {
                reticle.visible = true
                reticle.matrix.fromArray(pose.transform.matrix)
              }
            } else {
              reticle.visible = false
            }
          }
        }
        renderer.render(scene, activeCamera)
        return
      }

      if (focusProgress < 1) {
        focusProgress = Math.min(1, focusProgress + 0.055)
        const eased = focusProgress * focusProgress * (3 - 2 * focusProgress)
        controls.target.lerpVectors(focusStartTarget, focusTarget, eased)
        activeCamera.position.lerpVectors(focusStartCameraPosition, focusCameraPosition, eased)
      }
      controls.update()
      if (labelAnchor && spatialLabelRef.current) {
        const point = labelAnchor.clone().project(activeCamera)
        const isVisible = point.z >= -1 && point.z <= 1
        spatialLabelRef.current.style.display = isVisible ? 'flex' : 'none'
        if (isVisible) {
          const x = (point.x * 0.5 + 0.5) * mount.clientWidth
          const y = (-point.y * 0.5 + 0.5) * mount.clientHeight
          spatialLabelRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -120%)`
        }
      }
      renderer.render(scene, activeCamera)
    }
    renderer.setAnimationLoop(animate)

    if (navigator.xr) {
      Promise.all([
        navigator.xr.isSessionSupported('immersive-ar').catch(() => false),
        navigator.xr.isSessionSupported('immersive-vr').catch(() => false),
      ]).then(([ar, vr]) => {
        if (!disposed) setXrSupport({ ar, vr })
      })
    }

    const startXrSession = async (mode: 'ar' | 'vr') => {
      if (!navigator.xr) {
        setXrNotice(language === 'th' ? 'เบราว์เซอร์นี้ไม่รองรับ WebXR' : 'WebXR is not supported in this browser')
        return
      }
      if (xrSessionRef.current) {
        await xrSessionRef.current.end()
        return
      }
      const sessionType = mode === 'ar' ? 'immersive-ar' : 'immersive-vr'
      const supported = await navigator.xr.isSessionSupported(sessionType).catch(() => false)
      if (!supported) {
        setXrNotice(
          language === 'th'
            ? `อุปกรณ์นี้ยังไม่รองรับโหมด ${mode.toUpperCase()} (ต้องใช้แว่น XR/VR หรืออุปกรณ์ที่รองรับ)`
            : `${mode.toUpperCase()} mode is not supported on this device`,
        )
        return
      }
      setXrNotice(null)
      const sessionInit: XRSessionInit = mode === 'ar'
        ? { optionalFeatures: ['local-floor', 'hit-test', 'dom-overlay'], domOverlay: { root: document.body } }
        : { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] }
      const session = await navigator.xr.requestSession(sessionType, sessionInit)
      xrSessionRef.current = session
      setXrMode(mode)
      hitTestRequested = false
      hitTestSource = null
      arPlaced = false

      if (mode === 'ar') {
        scene.background = null
        scene.fog = null
        ground.visible = false
        pivot.scale.setScalar(0.08)
        pivot.position.set(0, 0, -1.6)
      } else {
        scene.background = defaultBg
        scene.fog = defaultFog
        ground.visible = true
        pivot.scale.setScalar(0.15)
        pivot.position.set(0, 0.85, -2.4)
      }

      session.addEventListener('end', () => {
        xrSessionRef.current = null
        hitTestSource = null
        hitTestRequested = false
        arPlaced = false
        reticle.visible = false
        scene.background = defaultBg
        scene.fog = defaultFog
        ground.visible = true
        pivot.scale.setScalar(1)
        pivot.position.set(0, 0, 0)
        setXrMode('none')
      })

      await renderer.xr.setSession(session)
    }
    ;(window as unknown as { __startXrSession?: (m: 'ar' | 'vr') => Promise<void> }).__startXrSession = startXrSession

    return () => {
      disposed = true
      renderer.setAnimationLoop(null)
      controller0.removeEventListener('select', onXrSelect)
      controller1.removeEventListener('select', onXrSelect)
      if (xrSessionRef.current) {
        xrSessionRef.current.end().catch(() => {})
      }
      resizeObserver.disconnect()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      controls.dispose()
      environmentTarget.dispose()
      renderer.dispose()
      renderer.domElement.remove()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose()
          const materials = Array.isArray(object.material) ? object.material : [object.material]
          materials.forEach((material) => material.dispose())
        }
      })
      mapApiRef.current = null
    }
  }, [])

  const resetView = () => mapApiRef.current?.reset()
  const chooseProjection = (mode: Projection) => {
    mapApiRef.current?.setProjection(mode)
    setProjection(mode)
  }

  return (
    <main className="map-app" lang={language}>
      <header className="topbar">
        <a className="brand" href="#home" aria-label="KMUTNB Campus Map home">
          <img className="brand-logo" src={kmutnbLogoUrl} alt="KMUTNB Logo" />
          <span className="brand-sub"><small>{language === 'th' ? 'มจพ. · แผนที่ 3 มิติ' : '3D CAMPUS MAP'}</small></span>
        </a>
        <div className="topbar-center"><span className="live-dot" /> {t.campusView}</div>
        <div className="topbar-actions">
          <div className="language-switch" aria-label="เลือกภาษา / Select language">
            <button type="button" className={language === 'th' ? 'active' : ''} onClick={() => setLanguage('th')}>ไทย</button>
            <button type="button" className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>EN</button>
          </div>
          <button className="share-button" type="button" onClick={resetView}>
            <span aria-hidden="true">↻</span> {t.reset}
          </button>
        </div>
      </header>

      <section className="workspace" id="home">
        <aside className="side-panel">
          <div className="eyebrow"><span>01</span> {t.campusMap}</div>
          <h1>{t.explore}<br /><em>{t.grounds}</em></h1>
          <p className="intro">{t.intro}</p>

          <div className="section-rule" />
          <div className="location-heading"><span>{t.currentView}</span><span className="location-pulse" /></div>
          <button
            type="button"
            className="location-card"
            onClick={resetView}
            style={{ width: '100%', textAlign: 'left', cursor: 'pointer' }}
          >
            <span className="location-icon">⌖</span>
            <div><strong>{t.overview}</strong><small>{t.interactive}</small></div>
            <span className="arrow">↗</span>
          </button>

          <div className="section-rule places-rule" />
          <div className="location-heading"><span>{t.mapKey}</span><span className="key-count">03</span></div>
          <ul className="map-key">
            <li><span className="key-symbol building">▰</span><span><strong>{t.buildings}</strong><small>{t.learning}</small></span></li>
            <li><span className="key-symbol green">✳</span><span><strong>{t.green}</strong><small>{t.gardens}</small></span></li>
            <li><span className="key-symbol path">⌁</span><span><strong>{t.paths}</strong><small>{t.walkways}</small></span></li>
          </ul>
          <div className="panel-footer"><span className="compass">N</span><span>{t.drag} <b>·</b> {t.scroll}</span></div>
        </aside>

        <div className="map-stage">
          <div className="stage-topline"><span><i /> {t.modelView}</span><div className="stage-switches">
            <div className="xr-switch" aria-label="WebXR AR/VR">
              <button
                type="button"
                className={xrMode === 'ar' ? 'active' : ''}
                title={xrSupport.ar ? 'Enter AR' : 'AR requires WebXR device'}
                onClick={() => (window as unknown as { __startXrSession?: (m: 'ar' | 'vr') => void }).__startXrSession?.('ar')}
              >
                {xrMode === 'ar' ? 'EXIT AR' : 'AR'}
              </button>
              <button
                type="button"
                className={xrMode === 'vr' ? 'active' : ''}
                title={xrSupport.vr ? 'Enter VR' : 'VR requires WebXR headset'}
                onClick={() => (window as unknown as { __startXrSession?: (m: 'ar' | 'vr') => void }).__startXrSession?.('vr')}
              >
                {xrMode === 'vr' ? 'EXIT VR' : 'VR'}
              </button>
            </div>
            <div className="projection-switch" aria-label={language === 'th' ? 'มุมมองกล้อง' : 'Camera projection'}>
              <button className={projection === 'perspective' ? 'active' : ''} type="button" onClick={() => chooseProjection('perspective')}>{t.perspective}</button>
              <button className={projection === 'isometric' ? 'active' : ''} type="button" onClick={() => chooseProjection('isometric')}>{t.isometric}</button>
            </div>
          </div></div>
          {xrNotice && <div className="xr-notice" role="status">{xrNotice}</div>}
          <div className="canvas-wrap" ref={mountRef} aria-label="Interactive 3D campus map" role="application">
            {loadState !== 'ready' && (
              <div className={`load-status ${loadState}`}>
                <span className="loader-orbit" />
                <strong>{loadState === 'loading' ? t.loading : t.loadError}</strong>
                <small>{loadState === 'loading' ? t.wait : t.checkAsset}</small>
              </div>
            )}
            <div className="spatial-label" ref={spatialLabelRef}>
              <span className="spatial-label-dot" /><span><strong>{selectedPart ? selectedName : t.siteModel}</strong><small>{selectedPart ? (language === 'th' ? selectedPart.subTh : selectedPart.subEn) : t.campusMap}</small></span>
            </div>
            <div className="map-controls" aria-label="Map controls">
            <button type="button" aria-label={language === 'th' ? 'ซูมเข้า' : 'Zoom in'} onClick={() => mapApiRef.current?.zoom(true)}>+</button>
              <span />
            <button type="button" aria-label={language === 'th' ? 'ซูมออก' : 'Zoom out'} onClick={() => mapApiRef.current?.zoom(false)}>−</button>
              <span />
            <button type="button" aria-label={t.reset} onClick={resetView}>⌖</button>
            </div>
            <div className="scale-indicator"><span /> 50 m</div>
          </div>
          <div className="selection-hint">{selectedPart ? `${language === 'th' ? 'เลือกแล้ว' : 'SELECTED'} · ${selectedName}` : t.clickPart}</div>
          <div className="stage-footer"><span>{t.model} <b>·</b> {t.campus} 01</span><span>{t.built} <b>↗</b></span></div>
        </div>
      </section>
    </main>
  )
}

export default App
