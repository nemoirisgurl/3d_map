# KMUTNB 3D Campus Map | แผนที่ 3 มิติ มจพ.

เว็บแอปพลิเคชันแผนที่ 3 มิติแบบโต้ตอบสำหรับมหาวิทยาลัยเทคโนโลยีพระจอมเกล้าพระนครเหนือ (มจพ.) พัฒนาด้วย **React**, **TypeScript**, **Vite** และ **Three.js** พร้อมรองรับ **WebXR (AR/VR)**

🌐 **Live Demo:** https://nemoirisgurl.github.io/3d_map/

## ฟีเจอร์ปัจจุบัน

- **โมเดลแผนที่มหาวิทยาลัย 3 มิติ** (`src/assets/campus_3d_prototype.glb`) สามารถหมุน ซูม และกลับสู่มุมมองเริ่มต้นได้
- **สลับมุมมองกล้อง (Projection Switch):** เลือกได้ระหว่าง `Isometric` และ `Perspective`
- **เลือกอาคารและจุดสำคัญ (Interactive Selection):** คลิกที่อาคาร (`Bldg_*` / `Pin_*`) หรือจุดสำคัญ เช่น สะพาน ลานพระบรมรูป ร.4 ลานเฉลิมพระเกียรติ คลองบางเขนใหม่ สนามกีฬา ถนน ทางเดิน และลานจอดรถ เพื่อไฮไลต์และแสดงป้ายชื่อแบบ 3 มิติ
- **รองรับ 2 ภาษา:** สลับภาษาไทย (`ไทย`) และอังกฤษ (`EN`) ได้ทันที
- **รองรับ WebXR:** ปุ่มเข้าโหมด `AR` (รองรับ hit-test เพื่อวางโมเดลบนพื้นผิวจริง) และ `VR` (รองรับ controller ray selection) บนอุปกรณ์ที่รองรับ

## เทคโนโลยีที่ใช้

- **React 19** & **TypeScript**
- **Vite 8** (ตั้งค่า `base: '/3d_map/'` สำหรับ GitHub Pages)
- **Three.js** (`GLTFLoader`, `OrbitControls`, `RoomEnvironment`, WebXR)
- **Oxlint** สำหรับตรวจสอบคุณภาพโค้ด

## โครงสร้างโปรเจกต์

```text
3d_map/
├── .github/workflows/deploy.yml   # GitHub Actions สำหรับ build & deploy ขึ้น GitHub Pages
├── public/                        # ไฟล์ static (favicon, icons)
├── src/
│   ├── assets/
│   │   ├── campus_3d_prototype.blend   # ไฟล์ต้นฉบับ Blender
│   │   ├── campus_3d_prototype.glb     # โมเดล 3D ที่ใช้งานบนเว็บ
│   │   └── kmutnb_logo.svg             # โลโก้มหาวิทยาลัย
│   ├── App.tsx                    # คอมโพเนนต์หลักและระบบแสดงผล Three.js / WebXR
│   ├── App.css                    # สไตล์หน้าแอป
│   ├── index.css                  # สไตล์พื้นฐาน
│   └── main.tsx                   # จุดเริ่มต้นของแอป
├── index.html
├── package.json
└── vite.config.ts
```

## การเริ่มต้นใช้งาน (Local Development)

```bash
# ติดตั้ง dependencies
npm install

# รันเซิร์ฟเวอร์สำหรับพัฒนา
npm run dev

# ตรวจสอบโค้ดด้วย Oxlint
npm run lint

# Build สำหรับ production (ผลลัพธ์อยู่ใน dist/)
npm run build

# ทดสอบรันไฟล์ที่ build แล้ว
npm run preview
```

## การ Deploy บน GitHub Pages

โปรเจกต์นี้ตั้งค่า GitHub Actions ไว้ใน `.github/workflows/deploy.yml` เรียบร้อยแล้ว:

1. Push โค้ดไปยัง branch `main`
2. ไปที่ **Settings → Pages → Build and deployment → Source** เลือก **GitHub Actions**
3. ระบบจะรัน `npm ci` → `npm run build` และ deploy โฟลเดอร์ `dist/` ให้อัตโนมัติ

---

## แผนการพัฒนาแผนที่ภายในอาคาร (Indoor Maps Roadmap)

แผนสำหรับการต่อยอดจากแผนที่ภาพรวมมหาวิทยาลัย (Campus View) ไปสู่แผนที่ภายในแต่ละอาคาร (Indoor View)

### Phase 1: มาตรฐานข้อมูลและโมเดล 3 มิติ
- [x] กำหนดโครงสร้างข้อมูลอาคารและชั้น เช่น `Room_81_*`, `Floor_01`–`Floor_06`, `F0X_Core_Stairs`, `F0X_Core_Restroom`
- [x] กำหนดมาตรฐานการตั้งชื่อ mesh ใน Blender สำหรับไฟล์แผนที่ภายในอาคาร (`Room_<id>`, `F0X_Ext_Facade`, `Elevator_East_1/2`)
- [x] จัดเก็บโมเดลภายในแยกตามอาคาร (lazy load + Draco compression) ใน `src/assets/indoors/building_81_indoor.glb`

### Phase 2: ระบบสลับมุมมอง Campus ↔ Indoor
- [x] เพิ่มปุ่ม **"ดูแผนที่ภายในอาคาร 81"** เมื่อคลิกเลือกอาคาร 81 บนแผนที่มหาวิทยาลัย
- [x] สร้างตัวเลือกชั้น (**Floor Selector** ชั้น 1–6 / ทั้งหมด) และปุ่มเปิด/ปิดเปลือกผนังอาคารแยกตามชั้น
- [x] ปรับมุมกล้อง แสง และระยะ Fog ให้เหมาะกับการดูผังภายในอาคาร

### Phase 3: การโต้ตอบและค้นหาภายในอาคาร
- [x] คลิกเลือกห้องเรียน ห้องปฏิบัติการ ห้องน้ำ ลิฟต์ (`Elevator_East_1/2`) และบันได เพื่อดูรายละเอียด
- [x] เพิ่มช่องพิมพ์ค้นหาและปุ่มกดเลือกหมายเลขห้อง พร้อมโฟกัสกล้องไปยังชั้นและห้องนั้นโดยอัตโนมัติและแสดงสถานะ
- [x] รองรับข้อมูล 2 ภาษา (`ไทย` / `EN`) สำหรับชื่อห้องและสิ่งอำนวยความสะดวกทั้งหมด

### Phase 4: เพิ่มข้อมูลรายอาคารตามลำดับ
- [x] เริ่มต้นจากอาคารนำร่อง 1 อาคาร (อาคาร 81) เพื่อทดสอบ workflow จาก Blender → GLB (Draco) → Web
- [ ] ขยายไปยังอาคารหลักและคณะต่าง ๆ ตามลำดับความสำคัญ

| ลำดับ | รหัสอาคาร | อาคาร / คณะ | สถานะ |
| :---: | :---: | :--- | :---: |
| 1 | `81` | คณะวิศวกรรมศาสตร์ (อาคารนำร่อง — โมเดล 6 ชั้น `building_81_indoor.glb`) | ✅ เชื่อมต่อระบบ 3D Map แล้ว |
| 2 | `82–89` | คณะวิศวกรรมศาสตร์ (อาคารอื่น ๆ) | ⏳ รอดำเนินการ |
| 3 | `23` | อาคารนวมินทรราชินี | ⏳ รอดำเนินการ |
| 4 | `77` | อาคาร 40 ปี มจพ. และโรงอาหารกลาง | ⏳ รอดำเนินการ |
| 5 | `42, 62–69` | วิทยาลัยเทคโนโลยีอุตสาหกรรม | ⏳ รอดำเนินการ |

### Phase 5: ฟีเจอร์ต่อยอด (Future)
- [ ] ระบบนำทางภายในอาคาร (Indoor Wayfinding) จากจุดหนึ่งไปยังอีกห้องหนึ่ง รวมถึงข้ามชั้นผ่านบันได/ลิฟต์
- [ ] เชื่อมโยงโหมด WebXR (AR/VR) สำหรับสำรวจผังภายในอาคารแบบสมจริง

### Phase 6: โหมด Avatar มุมมองบุคคลที่หนึ่ง (First-Person Exploration)
- [x] **First-Person Camera & Avatar:** สลับจากมุมมอง Orbit เข้าสู่โหมด **โหมดเดินสำรวจ (1st Person)** ระดับสายตา (`~1.65 m`) บนพื้นชั้นที่เลือก พร้อม Pointer Lock และ Crosshair กลางจอ
- [x] **การเคลื่อนที่ (`W` `A` `S` `D`) และฟิสิกส์ชนผนัง:** เดินหน้า/ถอยหลัง/เดินข้างภายในโถงและห้อง พร้อม Raycast Collision ป้องกันการเดินทะลุผนัง (`F0X_Walls`) และเฟอร์นิเจอร์ (`F0X_Furniture`)
- [x] **การโต้ตอบด้วยปุ่ม `E` (Interact):** เล็งไปที่ห้อง บันได ห้องน้ำ หรือลิฟต์ (`Elevator_East_1` / `Elevator_East_2`) เพื่อแสดงข้อความ `[E]` แล้วกด `E` เพื่อดูข้อมูลห้องหรือขึ้น–ลงลิฟต์เปลี่ยนชั้น
- [x] **การออกจากโหมดภายในตึกด้วยปุ่ม `Q`:** กด `Q` เพื่อปลด Pointer Lock และออกจากแผนที่ภายในอาคาร กลับสู่แผนที่มหาวิทยาลัยรวมได้ทันที พร้อมแถบ HUD แนะนำปุ่มควบคุม (`WASD` · `E` · `Q`)

### Phase 7: แผนการแบ่งโครงสร้างโค้ด (Modular Architecture)
แผนสำหรับแยกโค้ดออกจาก `src/App.tsx` เป็นโมดูลย่อยเพื่อให้ดูแลและขยายต่อได้ง่ายขึ้น:

1. **ส่วนแผนที่ (`src/components/MapCanvas.tsx`):**
   - จัดการ Three.js Scene, Lighting (`RoomEnvironment`, เงา), Renderer (`SRGBColorSpace`), กล้อง (`Perspective` / `Isometric` / `First-Person`), Raycasting, Collision และ WebXR (`AR/VR`)
2. **ส่วนปุ่มต่างๆ และ HUD (`src/components/MapControls.tsx` / `FirstPersonHud.tsx`):**
   - แถบด้านบน (สลับภาษา, รีเซ็ตมุมมอง), ปุ่มซูม, สวิตช์มุมมองกล้อง, ปุ่ม WebXR, รวมถึง HUD คีย์ลัด (`WASD`, `E`, `Q`), Crosshair และ Virtual Joystick สำหรับอุปกรณ์พกพา
3. **ส่วนการเลือกชั้นและห้อง (`src/components/IndoorPanel.tsx`):**
   - ตัวเลือกชั้น (`Floor_01`–`Floor_06` / ทั้งหมด), ปุ่มเปิด/ปิดเปลือกผนังอาคาร, ปุ่มควบคุมลิฟต์, ช่องค้นหาและปุ่มกดเลือกหมายเลขห้อง พร้อมกล่องแสดงสถานะ
4. **ส่วนการดึง Model และข้อมูล (`src/services/modelLoader.ts` & `src/data/buildings.ts`):**
   - จัดการ `GLTFLoader` + `DRACOLoader`, การ calibrate ขนาด/กึ่งกลางด้วย `Box3` และ `THREE.Group` Pivot, ระบบ lazy-load โมเดลภายในรายอาคาร (`src/assets/indoors/*.glb`) รวมถึงฐานข้อมูลชื่ออาคารและจุดสำคัญ (`buildingNames`, `landmarkNames`)
