import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import campusModelUrl from './assets/campus_3d_prototype.glb?url'
import building81IndoorUrl from './assets/indoors/building_81_indoor.glb?url'
import kmutnbLogoUrl from './assets/kmutnb_logo.svg'
import './App.css'

type Projection = 'perspective' | 'isometric'
type FloorSelection = 'all' | 1 | 2 | 3 | 4 | 5 | 6
type RoomEntry = { code: string; label: string; floor: number }
type MapApi = {
  controls: OrbitControls
  zoom: (inward: boolean) => void
  reset: () => void
  setProjection: (projection: Projection) => void
  enterIndoor81: () => void
  exitIndoor: () => void
  setIndoorFloor: (floor: FloorSelection) => void
  setExteriorVisible: (visible: boolean) => void
  moveElevatorToFloor: (floor: 1 | 2 | 3 | 4 | 5 | 6) => void
  focusRoom: (query: string) => boolean
  toggleFirstPerson: () => void
  setJoystick: (x: number, y: number) => void
  interactFirstPerson: () => void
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
    enterIndoor81: 'ดูแผนที่ภายในอาคาร 81', backCampus: 'กลับแผนที่มหาวิทยาลัย',
    indoorTitle: 'อาคาร 81 · ภายใน', floorLabel: 'เลือกชั้น', allFloors: 'ทั้งหมด',
    exteriorShell: 'เปลือกผนังอาคาร', shown: 'แสดง', hidden: 'ซ่อน',
    elevatorLabel: 'ลิฟต์ฝั่งตะวันออก (2 ตัว)', floorPrefix: 'ชั้น',
    roomSearchLabel: 'ค้นหา / กดเลือกหมายเลขห้อง', roomPlaceholder: 'พิมพ์เลขห้อง เช่น 601, 504', go: 'ไปที่ห้อง',
    roomNotFound: 'ไม่พบห้องหมายเลขนี้', readyStatus: 'พร้อมใช้งาน',
    firstPersonBtn: 'โหมดเดินสำรวจ (1st Person)', exitFirstPersonBtn: 'ออกจากโหมดเดินสำรวจ',
    fpWalk: 'เดิน', fpInteract: 'โต้ตอบ', fpExit: 'ออกจากตึก', fpClickLook: 'คลิกหน้าจอเพื่อหันมุมกล้อง',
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
    enterIndoor81: 'Explore Building 81 Indoor', backCampus: 'Back to Campus Map',
    indoorTitle: 'BUILDING 81 · INDOOR', floorLabel: 'SELECT FLOOR', allFloors: 'All',
    exteriorShell: 'Exterior Facade', shown: 'Shown', hidden: 'Hidden',
    elevatorLabel: 'EAST ELEVATORS (2 CARS)', floorPrefix: 'F',
    roomSearchLabel: 'SEARCH / SELECT ROOM', roomPlaceholder: 'Room no. e.g. 601, 504', go: 'Go',
    roomNotFound: 'Room not found', readyStatus: 'Active',
    firstPersonBtn: 'First-Person Walk', exitFirstPersonBtn: 'Exit First-Person',
    fpWalk: 'Walk', fpInteract: 'Interact', fpExit: 'Exit Building', fpClickLook: 'Click view to look around',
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
    if (current.name === 'Elevator_East_1' || current.name === 'Elevator_East_2') {
      const num = current.name.endsWith('1') ? '1' : '2'
      return {
        id: null,
        th: `ลิฟต์ฝั่งตะวันออก ${num}`,
        en: `East Elevator ${num}`,
        subTh: 'อาคาร 81 · ระบบลิฟต์โดยสาร',
        subEn: 'BUILDING 81 · ELEVATOR',
      }
    }
    const roomMatch = current.name.match(/^Room_81_(.+)$/)
    if (roomMatch) {
      const roomCode = roomMatch[1]
      if (roomCode === '100_Hall') {
        return { id: null, th: 'โถงชั้น 1 อาคาร 81', en: 'Building 81 Ground Hall', subTh: 'อาคาร 81 · ชั้น 1', subEn: 'BUILDING 81 · FLOOR 1' }
      }
      if (roomCode === 'Void_5F') {
        return { id: null, th: 'พื้นที่เปิดโล่งชั้น 5', en: '5F Open Area', subTh: 'อาคาร 81 · ชั้น 5', subEn: 'BUILDING 81 · FLOOR 5' }
      }
      return {
        id: null,
        th: `ห้อง ${roomCode}`,
        en: `Room ${roomCode}`,
        subTh: `อาคาร 81 · ชั้น ${roomCode[0]}`,
        subEn: `BUILDING 81 · FLOOR ${roomCode[0]}`,
      }
    }
    if (/^F0\d_Core_Stairs$/.test(current.name)) {
      const fl = current.name[2]
      return { id: null, th: `บันไดชั้น ${fl}`, en: `Staircase (Floor ${fl})`, subTh: 'อาคาร 81 · ทางเดินเชื่อมชั้น', subEn: 'BUILDING 81 · STAIRS' }
    }
    if (/^F0\d_Core_Restroom$/.test(current.name)) {
      const fl = current.name[2]
      return { id: null, th: `ห้องน้ำชั้น ${fl}`, en: `Restroom (Floor ${fl})`, subTh: 'อาคาร 81 · สิ่งอำนวยความสะดวก', subEn: 'BUILDING 81 · RESTROOM' }
    }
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
  const [indoorBuildingId, setIndoorBuildingId] = useState<string | null>(null)
  const [indoorFloor, setIndoorFloor] = useState<FloorSelection>('all')
  const [showExterior, setShowExterior] = useState<boolean>(false)
  const [elevatorFloor, setElevatorFloor] = useState<1 | 2 | 3 | 4 | 5 | 6>(1)
  const [indoorRooms, setIndoorRooms] = useState<RoomEntry[]>([])
  const [roomQuery, setRoomQuery] = useState<string>('')
  const [selectedRoomCode, setSelectedRoomCode] = useState<string | null>(null)
  const [roomSearchError, setRoomSearchError] = useState<string | null>(null)
  const [firstPersonMode, setFirstPersonMode] = useState<boolean>(false)
  const [fpInteractLabel, setFpInteractLabel] = useState<string | null>(null)
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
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

    const indoorPivot = new THREE.Group()
    indoorPivot.name = 'Indoor model pivot'
    indoorPivot.visible = false
    scene.add(indoorPivot)

    let activeRoot: THREE.Group = pivot
    let indoorLoaded = false
    let indoorLoading = false
    const indoorFloors: Record<number, THREE.Object3D> = {}
    const floorExtFacades: THREE.Object3D[] = []
    let roofExtFacade: THREE.Object3D | null = null
    let currentFloorSelection: FloorSelection = 'all'
    let currentExteriorVisible = false
    let exteriorShellObj: THREE.Object3D | null = null
    let indoorScale = 0.22
    let isFirstPerson = false
    let fpYaw = 0
    let fpPitch = 0
    let fpLastInteractMesh: THREE.Mesh | null = null
    const fpKeys = new Set<string>()
    const fpJoystick = { x: 0, y: 0 }
    let touchLookId: number | null = null
    let touchLookX = 0
    let touchLookY = 0
    let prevTime = performance.now()
    const fpForward = new THREE.Vector3()
    const fpRight = new THREE.Vector3()
    const fpMove = new THREE.Vector3()
    const fpRayOrigin = new THREE.Vector3()
    const fpRayDir = new THREE.Vector3()
    let elevatorEast1: { obj: THREE.Object3D; baseY: number; targetY: number } | null = null
    let elevatorEast2: { obj: THREE.Object3D; baseY: number; targetY: number } | null = null
    const roomMeshes: Array<{ code: string; floor: number; mesh: THREE.Mesh }> = []
    let campusOverviewTarget = new THREE.Vector3()
    let campusOverviewCamPos = new THREE.Vector3()
    let campusGroundY = -0.08
    let indoorOverviewTarget = new THREE.Vector3()
    let indoorOverviewCamPos = new THREE.Vector3()
    let indoorGroundY = -0.08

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
        activeRoot.position.setFromMatrixPosition(reticle.matrix)
        arPlaced = true
        reticle.visible = false
        return
      }
      const tempMatrix = new THREE.Matrix4().identity().extractRotation(event.target.matrixWorld)
      raycaster.ray.origin.setFromMatrixPosition(event.target.matrixWorld)
      raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tempMatrix)
      const hit = raycaster.intersectObject(activeRoot, true).find((item) => item.object instanceof THREE.Mesh)
      if (hit && hit.object instanceof THREE.Mesh) {
        if (activeRoot === indoorPivot && (hit.object.name === 'Elevator_East_1' || hit.object.name === 'Elevator_East_2')) {
          const curFl = currentFloorSelection === 'all' ? 1 : currentFloorSelection
          const nextFl = ((curFl % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6
          setIndoorFloor(nextFl)
          applyIndoorFloor(nextFl)
          mapApi.moveElevatorToFloor(nextFl)
          const vrScale = 1 / Math.max(indoorScale, 0.05)
          indoorPivot.position.y = -((nextFl - 1) * 4.0 + 0.22) * vrScale
        } else {
          highlightMesh(hit.object)
        }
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

    const highlightMesh = (mesh: THREE.Mesh) => {
      clearHighlight()
      highlighted = mesh
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      oldEmissives = materials.map((material) => material instanceof THREE.MeshStandardMaterial
        ? { color: material.emissive.clone(), intensity: material.emissiveIntensity }
        : { color: new THREE.Color(), intensity: 0 })
      materials.forEach((material) => {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.emissive.set('#f26522')
          material.emissiveIntensity = 0.45
        }
      })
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
      if (isFirstPerson) {
        activeCamera.rotation.order = 'YXZ'
        activeCamera.rotation.y = fpYaw
        activeCamera.rotation.x = fpPitch
        activeCamera.rotation.z = 0
        if (nextProjection === 'isometric') {
          const aspect = mount.clientWidth / Math.max(mount.clientHeight, 1)
          const halfH = 2.2 * indoorScale
          isometricCamera.left = -halfH * aspect
          isometricCamera.right = halfH * aspect
          isometricCamera.top = halfH
          isometricCamera.bottom = -halfH
          isometricCamera.near = 0.02
          isometricCamera.updateProjectionMatrix()
        } else {
          perspectiveCamera.near = 0.02
          perspectiveCamera.updateProjectionMatrix()
        }
      } else {
        activeCamera.lookAt(oldTarget)
        if (nextProjection === 'isometric' && modelReady) {
          const bounds = new THREE.Box3().setFromObject(activeRoot)
          const size = bounds.getSize(new THREE.Vector3())
          const span = Math.max(size.x, size.y, size.z)
          const aspect = mount.clientWidth / Math.max(mount.clientHeight, 1)
          const halfH = span * (aspect < 1 ? 0.72 / Math.max(aspect, 0.52) : 0.72)
          isometricCamera.left = -halfH * aspect
          isometricCamera.right = halfH * aspect
          isometricCamera.top = halfH
          isometricCamera.bottom = -halfH
          isometricCamera.near = 0.1
          isometricCamera.updateProjectionMatrix()
        }
      }
      controls = new OrbitControls(activeCamera, renderer.domElement)
      controls.enableDamping = true
      controls.dampingFactor = 0.07
      controls.minPolarAngle = 0.12
      controls.maxPolarAngle = Math.PI / 2.05
      controls.minDistance = 5
      controls.maxDistance = 70
      controls.target.copy(oldTarget)
      controls.enabled = !isFirstPerson
      if (!isFirstPerson) {
        controls.update()
        controls.saveState()
      }
      if (mapApiRef.current) mapApiRef.current.controls = controls
    }

    const applyIndoorFloor = (floor: FloorSelection) => {
      currentFloorSelection = floor
      Object.entries(indoorFloors).forEach(([numStr, obj]) => {
        const num = Number(numStr)
        obj.visible = floor === 'all' || num === floor
      })
      if (roofExtFacade) {
        roofExtFacade.visible = currentExteriorVisible && floor === 'all'
      }
    }

    const applyExteriorVisible = (visible: boolean) => {
      currentExteriorVisible = visible
      floorExtFacades.forEach((obj) => {
        obj.visible = visible
      })
      if (roofExtFacade) {
        roofExtFacade.visible = visible && currentFloorSelection === 'all'
      }
      if (exteriorShellObj) {
        exteriorShellObj.traverse((child) => {
          if (child.name === 'Elevator_East_1' || child.name === 'Elevator_East_2' || child.name === 'Ext_Elevator_Rails') {
            child.visible = true
          } else if (child === roofExtFacade) {
            child.visible = visible && currentFloorSelection === 'all'
          } else if (child !== exteriorShellObj) {
            child.visible = visible
          }
        })
      }
    }

    const frameActiveRoot = (targetPos: THREE.Vector3, camPos: THREE.Vector3, gY: number) => {
      ground.position.y = gY
      overviewTarget.copy(targetPos)
      overviewCameraPosition.copy(camPos)
      focusStartTarget.copy(controls.target)
      focusStartCameraPosition.copy(activeCamera.position)
      focusTarget.copy(targetPos)
      focusCameraPosition.copy(camPos)
      focusProgress = 0
      clearHighlight()
      setSelectedPart(null)
      labelAnchor = null
      if (spatialLabelRef.current) spatialLabelRef.current.style.display = 'none'
      resize()
    }

    const dracoLoader = new DRACOLoader()
    dracoLoader.setDecoderPath(`${import.meta.env.BASE_URL}draco/`)
    const loader = new GLTFLoader()
    loader.setDRACOLoader(dracoLoader)

    const enterIndoor81 = () => {
      const activateIndoor = () => {
        pivot.visible = false
        indoorPivot.visible = true
        activeRoot = indoorPivot
        scene.fog = new THREE.Fog('#faf6f2', 75, 220)
        setIndoorBuildingId('81')
        setIndoorFloor('all')
        setShowExterior(false)
        applyIndoorFloor('all')
        applyExteriorVisible(false)
        frameActiveRoot(indoorOverviewTarget, indoorOverviewCamPos, indoorGroundY)
      }

      if (indoorLoaded) {
        activateIndoor()
        return
      }
      if (indoorLoading) return
      indoorLoading = true
      setLoadState('loading')

      loader.load(
        building81IndoorUrl,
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
            const fMatch = child.name.match(/^Floor_0(\d)$/)
            if (fMatch) indoorFloors[Number(fMatch[1])] = child
            if (child.name === 'Exterior_Shell') exteriorShellObj = child
            if (/^F0\d_Ext_Facade$/.test(child.name)) floorExtFacades.push(child)
            if (child.name === 'Roof_Ext_Facade') roofExtFacade = child
            if (child.name === 'Elevator_East_1') {
              elevatorEast1 = { obj: child, baseY: child.position.y, targetY: child.position.y }
            }
            if (child.name === 'Elevator_East_2') {
              elevatorEast2 = { obj: child, baseY: child.position.y, targetY: child.position.y }
            }
            if (child instanceof THREE.Mesh && child.name.startsWith('Room_81_') && !child.name.includes('Void')) {
              const code = child.name.replace('Room_81_', '')
              const fl = code === '100_Hall' ? 1 : Number(code[0]) || 1
              roomMeshes.push({ code, floor: fl, mesh: child })
            }
          })
          setIndoorRooms(
            roomMeshes
              .map(({ code, floor }) => ({
                code,
                floor,
                label: code === '100_Hall' ? '100 Hall' : code,
              }))
              .sort((a, b) => a.floor - b.floor || a.code.localeCompare(b.code)),
          )

          const calibration = new THREE.Group()
          calibration.name = 'Indoor 81 calibration'
          calibration.add(model)
          const bounds = new THREE.Box3().setFromObject(calibration)
          const center = bounds.getCenter(new THREE.Vector3())
          const size = bounds.getSize(new THREE.Vector3())
          const longestSide = Math.max(size.x, size.y, size.z)
          const scale = longestSide > 0 ? 22 / longestSide : 1
          indoorScale = scale
          calibration.scale.setScalar(scale)
          calibration.position.copy(center).multiplyScalar(-scale)
          indoorPivot.add(calibration)

          const calBounds = new THREE.Box3().setFromObject(indoorPivot)
          const calCenter = calBounds.getCenter(new THREE.Vector3())
          const calSize = calBounds.getSize(new THREE.Vector3())
          const span = Math.max(calSize.x, calSize.y, calSize.z)
          indoorGroundY = calBounds.min.y - Math.max(span * 0.004, 0.015)
          indoorOverviewTarget.copy(calCenter)
          indoorOverviewCamPos.set(span * 0.65, span * 0.72, span * 0.95)
          indoorLoaded = true
          indoorLoading = false
          setLoadState('ready')
          activateIndoor()
        },
        undefined,
        (error) => {
          if (disposed) return
          indoorLoading = false
          console.error('Could not load Building 81 indoor GLB', error)
          setLoadState('error')
        },
      )
    }

    const exitFirstPerson = (restoreOverview = true) => {
      if (!isFirstPerson) return
      isFirstPerson = false
      setFirstPersonMode(false)
      setFpInteractLabel(null)
      fpKeys.clear()
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock()
      }
      perspectiveCamera.rotation.set(0, 0, 0)
      isometricCamera.rotation.set(0, 0, 0)
      perspectiveCamera.near = 0.1
      perspectiveCamera.updateProjectionMatrix()
      isometricCamera.near = 0.1
      isometricCamera.updateProjectionMatrix()
      scene.background = defaultBg
      scene.fog = activeRoot === indoorPivot ? new THREE.Fog('#faf6f2', 75, 220) : defaultFog
      controls.enabled = true
      if (restoreOverview && activeRoot === indoorPivot) {
        frameActiveRoot(indoorOverviewTarget, indoorOverviewCamPos, indoorGroundY)
      }
    }

    const placeAvatarOnFloor = (floorNum: number) => {
      const targetFloor = indoorFloors[floorNum] ? floorNum : 1
      const slab = indoorFloors[targetFloor]?.children.find((c) => c.name.endsWith('_Slab'))
      indoorPivot.updateMatrixWorld(true)
      let floorTopY = indoorGroundY + 0.3
      if (slab) {
        const box = new THREE.Box3().setFromObject(slab)
        floorTopY = box.max.y
      }
      const eyeHeight = 1.65 * indoorScale
      activeCamera.position.set(0, floorTopY + eyeHeight, 0)
      fpYaw = -Math.PI / 2
      fpPitch = 0
      activeCamera.rotation.order = 'YXZ'
      activeCamera.rotation.y = fpYaw
      activeCamera.rotation.x = fpPitch
      perspectiveCamera.position.copy(activeCamera.position)
      perspectiveCamera.rotation.copy(activeCamera.rotation)
      isometricCamera.position.copy(activeCamera.position)
      isometricCamera.rotation.copy(activeCamera.rotation)
    }

    const enterFirstPerson = () => {
      if (activeRoot !== indoorPivot || !indoorLoaded) return
      if (projectionMode !== 'perspective') {
        setProjectionMode('perspective')
        setProjection('perspective')
      }
      const targetFloor = currentFloorSelection === 'all' ? 1 : currentFloorSelection
      if (currentFloorSelection === 'all') {
        setIndoorFloor(targetFloor)
        applyIndoorFloor(targetFloor)
      }
      isFirstPerson = true
      setFirstPersonMode(true)
      controls.enabled = false
      perspectiveCamera.near = 0.02
      perspectiveCamera.updateProjectionMatrix()
      scene.background = new THREE.Color('#dfe6ec')
      scene.fog = new THREE.Fog('#dfe6ec', 45, 160)
      focusProgress = 1
      labelAnchor = null
      if (spatialLabelRef.current) spatialLabelRef.current.style.display = 'none'
      placeAvatarOnFloor(targetFloor)
      renderer.domElement.requestPointerLock?.()
    }

    const exitIndoor = () => {
      exitFirstPerson(false)
      indoorPivot.visible = false
      pivot.visible = true
      activeRoot = pivot
      scene.background = defaultBg
      scene.fog = defaultFog
      setIndoorBuildingId(null)
      setSelectedRoomCode(null)
      setRoomSearchError(null)
      frameActiveRoot(campusOverviewTarget, campusOverviewCamPos, campusGroundY)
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
          labelAnchor = activeRoot === pivot && overviewLabelAnchor ? overviewLabelAnchor.clone() : null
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
      enterIndoor81,
      exitIndoor,
      setIndoorFloor: (floor) => {
        setIndoorFloor(floor)
        applyIndoorFloor(floor)
        if (isFirstPerson && floor !== 'all') {
          placeAvatarOnFloor(floor)
        }
      },
      setExteriorVisible: (visible) => {
        setShowExterior(visible)
        applyExteriorVisible(visible)
      },
      moveElevatorToFloor: (floor) => {
        setElevatorFloor(floor)
        // Blender floor spacing is 4.0m; Elevator_East_1 starts at Floor 1, Elevator_East_2 at Floor 4
        if (elevatorEast1) elevatorEast1.targetY = elevatorEast1.baseY + (floor - 1) * 4.0
        if (elevatorEast2) elevatorEast2.targetY = elevatorEast2.baseY + (floor - 4) * 4.0
      },
      toggleFirstPerson: () => {
        if (isFirstPerson) exitFirstPerson(true)
        else enterFirstPerson()
      },
      setJoystick: (x, y) => {
        fpJoystick.x = x
        fpJoystick.y = y
      },
      interactFirstPerson: () => {
        if (isFirstPerson && fpLastInteractMesh) {
          triggerFpInteract()
        }
      },
      focusRoom: (query) => {
        const clean = query.trim().toLowerCase()
        if (!clean || !indoorLoaded) return false
        const found =
          roomMeshes.find((r) => r.code.toLowerCase() === clean) ||
          roomMeshes.find((r) => r.code.toLowerCase().startsWith(clean))
        if (!found) {
          setRoomSearchError(clean)
          return false
        }
        setRoomSearchError(null)
        setSelectedRoomCode(found.code)
        const fl = found.floor as 1 | 2 | 3 | 4 | 5 | 6
        setIndoorFloor(fl)
        applyIndoorFloor(fl)
        highlightMesh(found.mesh)
        indoorPivot.updateMatrixWorld(true)
        const box = new THREE.Box3().setFromObject(found.mesh)
        const center = box.getCenter(new THREE.Vector3())
        const partSize = box.getSize(new THREE.Vector3()).length()
        setSelectedPart(findPartInfo(found.mesh))
        focusOn(center, Math.max(partSize, 1.2))
        return true
      },
    }
    mapApiRef.current = mapApi

    const resize = () => {
      const width = mount.clientWidth
      const height = mount.clientHeight
      if (!width || !height) return
      const aspect = width / height
      perspectiveCamera.aspect = aspect
      perspectiveCamera.updateProjectionMatrix()
      const span = modelReady ? Math.max(...new THREE.Box3().setFromObject(activeRoot).getSize(new THREE.Vector3()).toArray()) : 22
      const halfH = isFirstPerson
        ? 2.2 * indoorScale
        : span * (aspect < 1 ? 0.72 / Math.max(aspect, 0.52) : 0.72)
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
        campusGroundY = ground.position.y
        campusOverviewTarget.copy(calibratedCenter)
        campusOverviewCamPos.copy(activeCamera.position)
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

    const triggerFpInteract = () => {
      if (!fpLastInteractMesh) return
      const targetMesh = fpLastInteractMesh
      if (targetMesh.name === 'Elevator_East_1' || targetMesh.name === 'Elevator_East_2') {
        const curFl = currentFloorSelection === 'all' ? 1 : currentFloorSelection
        const nextFl = ((curFl % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6
        setIndoorFloor(nextFl)
        applyIndoorFloor(nextFl)
        mapApi.moveElevatorToFloor(nextFl)
        placeAvatarOnFloor(nextFl)
        setSelectedPart(findPartInfo(targetMesh))
      } else {
        highlightMesh(targetMesh)
        const info = findPartInfo(targetMesh)
        setSelectedPart(info)
        setRoomSearchError(null)
        if (targetMesh.name.startsWith('Room_81_')) {
          setSelectedRoomCode(targetMesh.name.replace('Room_81_', ''))
        }
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      if (isFirstPerson) {
        if (event.pointerType === 'touch') {
          touchLookId = event.pointerId
          touchLookX = event.clientX
          touchLookY = event.clientY
        } else if (document.pointerLockElement !== renderer.domElement) {
          renderer.domElement.requestPointerLock?.()
        }
      }
      pointerDown.set(event.clientX, event.clientY)
    }
    const onPointerMove = (event: PointerEvent | MouseEvent) => {
      if (!isFirstPerson) return
      if ('pointerId' in event && event.pointerType === 'touch') {
        if (event.pointerId !== touchLookId) return
        const dx = event.clientX - touchLookX
        const dy = event.clientY - touchLookY
        touchLookX = event.clientX
        touchLookY = event.clientY
        const touchSens = 0.0045
        fpYaw -= dx * touchSens
        fpPitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, fpPitch - dy * touchSens))
        activeCamera.rotation.order = 'YXZ'
        activeCamera.rotation.y = fpYaw
        activeCamera.rotation.x = fpPitch
        return
      }
      if (document.pointerLockElement !== renderer.domElement) return
      const sensitivity = 0.0022
      fpYaw -= event.movementX * sensitivity
      fpPitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, fpPitch - event.movementY * sensitivity))
      activeCamera.rotation.order = 'YXZ'
      activeCamera.rotation.y = fpYaw
      activeCamera.rotation.x = fpPitch
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return
      if (event.code === 'KeyQ' && activeRoot === indoorPivot) {
        event.preventDefault()
        exitIndoor()
        return
      }
      if (!isFirstPerson) return
      fpKeys.add(event.code)
      if (event.code === 'KeyE' && fpLastInteractMesh) {
        event.preventDefault()
        triggerFpInteract()
      }
    }
    const onKeyUp = (event: KeyboardEvent) => {
      fpKeys.delete(event.code)
    }
    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId === touchLookId) touchLookId = null
      if (isFirstPerson) return
      if (!modelReady || Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 5) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(pointer, activeCamera)
      const isObjVisible = (obj: THREE.Object3D) => {
        let cur: THREE.Object3D | null = obj
        while (cur) {
          if (!cur.visible) return false
          cur = cur.parent
        }
        return true
      }
      const hit = raycaster.intersectObject(activeRoot, true).find((item) => item.object instanceof THREE.Mesh && isObjVisible(item.object))
      if (!hit || !(hit.object instanceof THREE.Mesh)) {
        clearHighlight()
        labelAnchor = null
        if (spatialLabelRef.current) spatialLabelRef.current.style.display = 'none'
        setSelectedPart(null)
        setSelectedRoomCode(null)
        setRoomSearchError(null)
        return
      }

      highlightMesh(hit.object)
      const box = new THREE.Box3().setFromObject(hit.object)
      const center = hit.point ?? box.getCenter(new THREE.Vector3())
      const partSize = box.getSize(new THREE.Vector3()).length()
      const partInfo = findPartInfo(hit.object)
      setSelectedPart(partInfo)
      setRoomSearchError(null)
      if (hit.object.name.startsWith('Room_81_')) {
        setSelectedRoomCode(hit.object.name.replace('Room_81_', ''))
      } else {
        setSelectedRoomCode(null)
      }
      focusOn(center, Math.max(partSize, 1))
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)
    renderer.domElement.addEventListener('pointermove', onPointerMove)
    window.addEventListener('mousemove', onPointerMove)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    const animate = (_time?: number, xrFrame?: XRFrame) => {
      const now = performance.now()
      const dt = Math.min((now - prevTime) / 1000, 0.1)
      prevTime = now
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
        if (session && activeRoot === indoorPivot && session.inputSources) {
          // XR Thumbstick locomotion inside Building 81
          const xrCam = renderer.xr.getCamera()
          xrCam.getWorldDirection(fpForward)
          fpForward.y = 0
          if (fpForward.lengthSq() > 0.001) fpForward.normalize()
          fpRight.set(-fpForward.z, 0, fpForward.x)
          for (const source of session.inputSources) {
            const axes = source.gamepad?.axes
            if (!axes || axes.length < 4) continue
            const strafe = Math.abs(axes[2]) > 0.15 ? axes[2] : 0
            const forward = Math.abs(axes[3]) > 0.15 ? -axes[3] : 0
            if (strafe !== 0 || forward !== 0) {
              const vrSpeed = 4.2 * dt
              indoorPivot.position.addScaledVector(fpForward, -forward * vrSpeed)
              indoorPivot.position.addScaledVector(fpRight, -strafe * vrSpeed)
            }
          }
        }
        renderer.render(scene, activeCamera)
        return
      }

      if (elevatorEast1) {
        elevatorEast1.obj.position.y += (elevatorEast1.targetY - elevatorEast1.obj.position.y) * 0.12
      }
      if (elevatorEast2) {
        elevatorEast2.obj.position.y += (elevatorEast2.targetY - elevatorEast2.obj.position.y) * 0.12
      }
      if (isFirstPerson && activeRoot === indoorPivot) {
        fpForward.set(-Math.sin(fpYaw), 0, -Math.cos(fpYaw)).normalize()
        fpRight.set(Math.cos(fpYaw), 0, -Math.sin(fpYaw)).normalize()
        fpMove.set(0, 0, 0)
        if (fpKeys.has('KeyW') || fpKeys.has('ArrowUp')) fpMove.add(fpForward)
        if (fpKeys.has('KeyS') || fpKeys.has('ArrowDown')) fpMove.sub(fpForward)
        if (fpKeys.has('KeyD') || fpKeys.has('ArrowRight')) fpMove.add(fpRight)
        if (fpKeys.has('KeyA') || fpKeys.has('ArrowLeft')) fpMove.sub(fpRight)
        if (Math.abs(fpJoystick.y) > 0.08) fpMove.addScaledVector(fpForward, -fpJoystick.y)
        if (Math.abs(fpJoystick.x) > 0.08) fpMove.addScaledVector(fpRight, fpJoystick.x)

        if (fpMove.lengthSq() > 0) {
          fpMove.normalize()
          const step = 5.5 * indoorScale * dt
          const minWallDist = 0.45 * indoorScale
          const isCollider = (obj: THREE.Object3D) =>
            obj instanceof THREE.Mesh &&
            (obj.name.endsWith('_Walls') || obj.name.endsWith('_Furniture') || obj.name.endsWith('_Ext_Facade'))

          const canMoveAxis = (dx: number, dz: number) => {
            fpRayOrigin.set(activeCamera.position.x, activeCamera.position.y - 0.55 * indoorScale, activeCamera.position.z)
            fpRayDir.set(dx, 0, dz).normalize()
            raycaster.set(fpRayOrigin, fpRayDir)
            const hits = raycaster.intersectObject(indoorPivot, true)
            const hit = hits.find((h) => {
              if (!isCollider(h.object)) return false
              let cur: THREE.Object3D | null = h.object
              while (cur) {
                if (!cur.visible) return false
                cur = cur.parent
              }
              return true
            })
            return !hit || hit.distance > minWallDist
          }

          if (Math.abs(fpMove.x) > 0.001 && canMoveAxis(fpMove.x, 0)) {
            activeCamera.position.x += fpMove.x * step
          }
          if (Math.abs(fpMove.z) > 0.001 && canMoveAxis(0, fpMove.z)) {
            activeCamera.position.z += fpMove.z * step
          }
        }

        // Center-screen raycast for [E] interact prompt
        raycaster.setFromCamera(new THREE.Vector2(0, 0), activeCamera)
        const hits = raycaster.intersectObject(indoorPivot, true)
        const maxInteract = 6.5 * indoorScale
        const targetHit = hits.find((h) => {
          if (h.distance > maxInteract || !(h.object instanceof THREE.Mesh)) return false
          let cur: THREE.Object3D | null = h.object
          while (cur) {
            if (!cur.visible) return false
            cur = cur.parent
          }
          return Boolean(findPartInfo(h.object))
        })
        if (targetHit && targetHit.object instanceof THREE.Mesh) {
          fpLastInteractMesh = targetHit.object
          const info = findPartInfo(targetHit.object)
          setFpInteractLabel(info ? info[language] : null)
        } else {
          fpLastInteractMesh = null
          setFpInteractLabel(null)
        }
      } else {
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

      const xrTarget = activeRoot
      if (mode === 'ar') {
        scene.background = null
        scene.fog = null
        ground.visible = false
        xrTarget.scale.setScalar(0.08)
        xrTarget.position.set(0, 0, -1.6)
      } else if (xrTarget === indoorPivot) {
        // 1:1 human-scale VR inside Building 81
        scene.background = new THREE.Color('#dfe6ec')
        scene.fog = new THREE.Fog('#dfe6ec', 45, 160)
        ground.visible = false
        const vrScale = 1 / Math.max(indoorScale, 0.05)
        xrTarget.scale.setScalar(vrScale)
        const fl = currentFloorSelection === 'all' ? 1 : currentFloorSelection
        xrTarget.position.set(0, -((fl - 1) * 4.0 + 0.22) * vrScale, 0)
      } else {
        scene.background = defaultBg
        scene.fog = defaultFog
        ground.visible = true
        xrTarget.scale.setScalar(0.15)
        xrTarget.position.set(0, 0.85, -2.4)
      }

      session.addEventListener('end', () => {
        xrSessionRef.current = null
        hitTestSource = null
        hitTestRequested = false
        arPlaced = false
        reticle.visible = false
        scene.background = isFirstPerson ? new THREE.Color('#dfe6ec') : defaultBg
        scene.fog = isFirstPerson
          ? new THREE.Fog('#dfe6ec', 45, 160)
          : activeRoot === indoorPivot
            ? new THREE.Fog('#faf6f2', 75, 220)
            : defaultFog
        ground.visible = true
        xrTarget.scale.setScalar(1)
        xrTarget.position.set(0, 0, 0)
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
      renderer.domElement.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('mousemove', onPointerMove)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      if (document.pointerLockElement === renderer.domElement) {
        document.exitPointerLock()
      }
      controls.dispose()
      dracoLoader.dispose()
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
            <div><strong>{indoorBuildingId === '81' ? t.indoorTitle : t.overview}</strong><small>{t.interactive}</small></div>
            <span className="arrow">↗</span>
          </button>

          {selectedPart?.id === '81' && indoorBuildingId !== '81' && (
            <button type="button" className="indoor-cta" onClick={() => mapApiRef.current?.enterIndoor81()}>
              <span>{t.enterIndoor81}</span>
              <span aria-hidden="true">↗</span>
            </button>
          )}

          {indoorBuildingId === '81' && (
            <div className="indoor-controls">
              <button type="button" className="indoor-back-btn" onClick={() => mapApiRef.current?.exitIndoor()}>
                <span aria-hidden="true">←</span> {t.backCampus}
              </button>
              <button
                type="button"
                className={`indoor-toggle-btn ${firstPersonMode ? 'active' : ''}`}
                onClick={() => mapApiRef.current?.toggleFirstPerson()}
              >
                <span>{firstPersonMode ? t.exitFirstPersonBtn : t.firstPersonBtn}</span>
                <span aria-hidden="true">{firstPersonMode ? '✕' : '🚶'}</span>
              </button>
              <div>
                <span className="indoor-group-label">{t.floorLabel}</span>
                <div className="floor-grid">
                  <button
                    type="button"
                    className={`floor-btn ${indoorFloor === 'all' ? 'active' : ''}`}
                    onClick={() => mapApiRef.current?.setIndoorFloor('all')}
                  >
                    {t.allFloors}
                  </button>
                  {([1, 2, 3, 4, 5, 6] as const).map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      className={`floor-btn ${indoorFloor === fl ? 'active' : ''}`}
                      onClick={() => mapApiRef.current?.setIndoorFloor(fl)}
                    >
                      {t.floorPrefix} {fl}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className={`indoor-toggle-btn ${showExterior ? 'active' : ''}`}
                onClick={() => mapApiRef.current?.setExteriorVisible(!showExterior)}
              >
                <span>{t.exteriorShell}</span>
                <span>{showExterior ? t.shown : t.hidden}</span>
              </button>
              <div>
                <span className="indoor-group-label">{t.elevatorLabel}</span>
                <div className="floor-grid">
                  {([1, 2, 3, 4, 5, 6] as const).map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      className={`floor-btn ${elevatorFloor === fl ? 'active' : ''}`}
                      onClick={() => mapApiRef.current?.moveElevatorToFloor(fl)}
                    >
                      {t.floorPrefix} {fl}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="indoor-group-label">{t.roomSearchLabel}</span>
                <form
                  className="room-search-row"
                  onSubmit={(e) => {
                    e.preventDefault()
                    mapApiRef.current?.focusRoom(roomQuery)
                  }}
                >
                  <input
                    type="text"
                    className="room-search-input"
                    value={roomQuery}
                    onChange={(e) => setRoomQuery(e.target.value)}
                    placeholder={t.roomPlaceholder}
                    aria-label={t.roomSearchLabel}
                  />
                  <button type="submit" className="room-search-btn">{t.go}</button>
                </form>
                <div className="room-chips">
                  {indoorRooms
                    .filter((r) => indoorFloor === 'all' || r.floor === indoorFloor)
                    .map((r) => (
                      <button
                        key={r.code}
                        type="button"
                        className={`room-chip ${selectedRoomCode === r.code ? 'active' : ''}`}
                        onClick={() => {
                          setRoomQuery(r.code)
                          mapApiRef.current?.focusRoom(r.code)
                        }}
                      >
                        {r.label}
                      </button>
                    ))}
                </div>
                {roomSearchError && (
                  <div className="room-status-box error" role="status">
                    <span>{t.roomNotFound}: <strong>{roomSearchError}</strong></span>
                  </div>
                )}
                {!roomSearchError && selectedRoomCode && selectedPart && (
                  <div className="room-status-box" role="status">
                    <div>
                      <strong>{selectedPart[language]}</strong>
                      <div style={{ fontSize: 9, color: '#8c7b70' }}>
                        {language === 'th' ? selectedPart.subTh : selectedPart.subEn}
                      </div>
                    </div>
                    <span className="room-status-badge">{t.readyStatus}</span>
                  </div>
                )}
              </div>
            </div>
          )}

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
          <div className="stage-topline"><span><i /> {indoorBuildingId === '81' ? t.indoorTitle : t.modelView}</span><div className="stage-switches">
            {selectedPart?.id === '81' && indoorBuildingId !== '81' && (
              <button type="button" className="stage-indoor-pill" onClick={() => mapApiRef.current?.enterIndoor81()}>
                {t.enterIndoor81} ↗
              </button>
            )}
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
            {firstPersonMode && (
              <>
                <div className="fp-crosshair" aria-hidden="true" />
                {fpInteractLabel && (
                  <div className="fp-prompt" role="status">
                    <kbd>E</kbd> {fpInteractLabel}
                  </div>
                )}
                <div className="fp-hud">
                  <span><kbd>WASD</kbd> {t.fpWalk}</span>
                  <span><kbd>E</kbd> {t.fpInteract}</span>
                  <span><kbd>Q</kbd> {t.fpExit}</span>
                  <span>{t.fpClickLook}</span>
                </div>
                <div
                  className="fp-joystick"
                  aria-label="Movement joystick"
                  onPointerDown={(e) => {
                    e.stopPropagation()
                    e.currentTarget.setPointerCapture(e.pointerId)
                    const rect = e.currentTarget.getBoundingClientRect()
                    const maxR = rect.width * 0.34
                    const dx = Math.max(-maxR, Math.min(maxR, e.clientX - (rect.left + rect.width * 0.5)))
                    const dy = Math.max(-maxR, Math.min(maxR, e.clientY - (rect.top + rect.height * 0.5)))
                    setJoyKnob({ x: dx, y: dy })
                    mapApiRef.current?.setJoystick(dx / maxR, dy / maxR)
                  }}
                  onPointerMove={(e) => {
                    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
                    e.stopPropagation()
                    const rect = e.currentTarget.getBoundingClientRect()
                    const maxR = rect.width * 0.34
                    const dx = Math.max(-maxR, Math.min(maxR, e.clientX - (rect.left + rect.width * 0.5)))
                    const dy = Math.max(-maxR, Math.min(maxR, e.clientY - (rect.top + rect.height * 0.5)))
                    setJoyKnob({ x: dx, y: dy })
                    mapApiRef.current?.setJoystick(dx / maxR, dy / maxR)
                  }}
                  onPointerUp={(e) => {
                    e.stopPropagation()
                    setJoyKnob({ x: 0, y: 0 })
                    mapApiRef.current?.setJoystick(0, 0)
                  }}
                  onPointerCancel={() => {
                    setJoyKnob({ x: 0, y: 0 })
                    mapApiRef.current?.setJoystick(0, 0)
                  }}
                >
                  <div
                    className="fp-joystick-knob"
                    style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
                  />
                </div>
                <div className="fp-touch-actions">
                  {fpInteractLabel && (
                    <button
                      type="button"
                      className="fp-touch-btn primary"
                      onClick={() => mapApiRef.current?.interactFirstPerson()}
                    >
                      E · {t.fpInteract}
                    </button>
                  )}
                  <button
                    type="button"
                    className="fp-touch-btn"
                    onClick={() => mapApiRef.current?.exitIndoor()}
                  >
                    Q · {t.fpExit}
                  </button>
                </div>
              </>
            )}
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
