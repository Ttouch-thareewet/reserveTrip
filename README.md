# Yourboat — Customer & Admin Frontend Prototypes

ต้นแบบเว็บจองเรือล่องเจ้าพระยาและ Dinner Cruise ภาษาไทย ออกแบบ Navy / Ivory / Gold รองรับมือถือ แท็บเล็ต และเดสก์ท็อป ทดลองจองได้ตั้งแต่เลือกเรือถึงใบยืนยัน ใช้ข้อมูลจำลองทั้งหมด

## เดโมออนไลน์สองแอป

- **Customer:** https://ttouch-thareewet.github.io/reserveTrip/
- **Admin:** https://ttouch-thareewet.github.io/reserveTrip/admin/

Admin เป็น React app แยกใน `apps/admin` มีภาพรวม ที่นั่ง จำนวนเค้ก รายการจอง สถานะจ่ายเงินรายคน ยอดค้างชำระ และรายงานครัว/CSV **ใช้รายการจอง mock แยกจาก Customer ยังไม่เชื่อมการจองจริงข้ามสองแอป** ดู [คู่มือ Admin](apps/admin/README.md)

## เริ่มใช้งาน

ต้องมี Node.js 22.12+ หรือ 24+ และ npm

```bash
npm install
npm run dev
```

เปิด **http://localhost:5173** (ผูกกับ `127.0.0.1` เท่านั้น) กด `Ctrl+C` ใน Terminal เพื่อหยุดเซิร์ฟเวอร์

```bash
npm run dev:admin  # เปิด Admin ที่ http://localhost:5174
npm run build      # TypeScript + production build ทั้งสองแอป
npm run preview    # เปิด production build ที่ http://localhost:4173
npm test           # unit / mock service tests
npm run test:e2e   # browser tests; เปิด dev server อีก terminal ก่อน
```

Browser tests ใช้ Google Chrome ที่ `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` บนเครื่องนี้ หากอยู่เครื่องอื่น กำหนด `PLAYWRIGHT_CHROME_PATH` ไปยัง Chrome/Chromium ของเครื่อง หรือแก้ `launchOptions` ใน `apps/customer/playwright.config.ts` และติดตั้ง Playwright Chromium ตาม environment

## วิธีทดลองจอง

1. หน้าแรกเลือกวันที่และผู้โดยสาร แล้วกด **ค้นหาเรือ**
2. เลือกเรือ กำหนดวันและรอบที่พร้อมจอง ดูราคา Adult / Child / Infant และที่นั่งว่าง
3. กด **จองประสบการณ์นี้** กรอกข้อมูลสมมติ เช่น `Demo Guest`, `demo@example.com`, `0812345678`
4. เพิ่มผู้โดยสาร / เค้ก / ข้อความ / ข้อมูลแพ้อาหาร แล้วรับทราบเงื่อนไข
5. หน้าชำระเงินจะสำรองที่นั่งไว้ **15 นาที** ทดสอบ Pending, Failed หรือ Success ได้ทั้ง PromptPay และบัตรทดสอบ
6. เมื่อสำเร็จจะแสดง Booking Reference, รายละเอียดผู้โดยสาร, เค้ก, คำขอพิเศษ, จุดเช็กอิน, และยอดรวม บันทึกเป็น `.txt` หรือพิมพ์เป็น PDF ผ่าน browser ได้
7. **การจองของฉัน** ค้นหาด้วย Reference และอีเมลเดิมบนเบราว์เซอร์เดียวกัน

ลองเปลี่ยนวันที่เพื่อพบสถานะว่าง / เหลือน้อย / เต็ม ราคาเสาร์–อาทิตย์เพิ่มจากราคาฐาน 100 บาทสำหรับผู้ใหญ่และเด็ก มีวันที่ override ราคา/ความจุ และรอบหยุดให้ดูใน Mock Data ราคาเริ่มต้นบนการ์ดเป็นราคาฐาน ราคาจริงสาธิตคำนวณจากวันและรอบที่เลือก ทารกนับในจำนวนที่นั่งด้วย

## โครงสร้าง

```text
apps/
  customer/
    src/
      components/          # Presentation และ shadcn/ui source components
      data/catalog.ts      # re-export catalog กลางจาก packages/shared
      services/
        index.ts           # สลับ provider จุดเดียว
        mock-service.ts    # Mock API + inventory/hold lifecycle
        api-service.ts     # FastAPI HTTP adapter scaffold
        pricing.ts         # ฟังก์ชันคำนวณราคา
      store/booking.ts     # Zustand: จำนวนผู้โดยสารใน sessionStorage
      pages/               # React Router pages (lazy loaded)
      lib/                 # formatting / utility / UI status labels
    public/images/         # รูปตัวอย่างในเครื่อง
    e2e/                   # Playwright desktop + mobile tests
  admin/                   # React Admin Mock แยก app (ภาพรวม/จอง/ที่นั่ง/ครัว)
backend/README.md          # ขอบเขตในอนาคต ยังไม่มี Backend
packages/shared/src/       # Types, Service contracts และ demo/catalog กลาง
docs/
  ARCHITECTURE.md           # API contract และแนวทาง Admin/Inventory
  IMAGE_CREDITS.md          # ที่มาภาพประกอบ
  VALIDATION.md             # ขอบเขตและผลการตรวจสอบ
```

ใช้ React + TypeScript + Vite, Tailwind CSS v4, source components รูปแบบ shadcn/ui (Button / Input / Radix Checkbox), Lucide, React Router, React Hook Form + Zod, date-fns, Zustand และ TanStack Query

## Dynamic Data และการต่อ Backend

UI อ่านข้อมูลผ่าน `BookingService` และ TanStack Query ไม่ import Mock Data โดยตรง ทุก Boat, Package, Schedule, Sailing, Promotion และ Booking มี ID ของตัวเอง ข้อมูลตามวัน/รอบแยกจากข้อมูลเรือ เพิ่มเรือและแพ็กเกจใน provider ได้โดยไม่แก้ UI Components และใช้ `featuredBoatIds` จัดลำดับเรือแนะนำ

ค่าเริ่มต้นเป็น Mock Provider เสมอ มี `.env.example` สำหรับอธิบายตัวแปร API หากมี FastAPI ที่ตรวจ contract แล้วจึงกำหนด `VITE_DATA_SOURCE=api` และ `VITE_API_BASE_URL=https://api.yourboat.com` วิธีนี้เปลี่ยน provider โดยไม่เปลี่ยนหน้าเว็บ ตัว API adapter **ยังไม่ผ่าน integration กับ Backend จริง** และตั้งใจไม่ส่งคำสั่งชำระเงินจำลองไป production อ่านแผนต่อยอดที่ [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## ขอบเขตต้นแบบ

- ไม่มี Backend, Database, Authentication, Payment Gateway หรืออีเมลจริง (มี Admin Mock แยกชุดข้อมูล) ภาพ QR ใช้ชำระเงินไม่ได้ ช่องบัตรทดสอบอ่านอย่างเดียว ไม่รับหรือเก็บข้อมูลบัตร
- รายการจองและข้อมูลสมมติของผู้จองเก็บใน `localStorage` (`yourboat.mock-bookings.v1`) ของเบราว์เซอร์นี้ ไม่ควรกรอกข้อมูลส่วนตัวจริง ปิดแท็บแล้วการจองยังอยู่จนล้าง Site Data
- จำนวนผู้โดยสารร่างเก็บใน `sessionStorage` (`yourboat.draft.v1`) ไม่เก็บข้อมูลบัตร
- Mock recheck ที่นั่งและหมดอายุ hold ได้ในเครื่องเดียว **ไม่ใช่ inventory ที่รองรับ concurrent clients** ไม่มี transaction, auth, webhook, cross-device sync หรือระบบส่งอีเมล
- ไม่มีการรับประกันที่นั่งจริง ชื่อเรือ ราคา รีวิว เงื่อนไข จุดเช็กอินและรูปเป็นข้อมูลสาธิต รูปอาจไม่ตรงกับเรือในรายการ ไม่สามารถนำใบยืนยันไปขึ้นเรือได้
- Google Fonts ต้องใช้อินเทอร์เน็ต แต่มี system font fallback รูปประกอบบรรจุไว้ในโปรเจกต์แล้ว

## GitHub Pages demo

เดโมเผยแพร่ผ่าน GitHub Pages ที่ **https://ttouch-thareewet.github.io/reserveTrip/** ใช้ HashRouter สำหรับ static hosting (เช่น `/reserveTrip/#/boats`) เพื่อเปิดลิงก์ย่อยและ refresh ได้โดยไม่ต้องมี rewrite rule รูปและ assets อ้างอิง Vite `BASE_URL` ตาม subdirectory

`.github/workflows/pages.yml` ติดตั้ง dependencies, ทดสอบ unit, build และ deploy ทุกครั้งที่ push ไป `main` โดยตั้งค่า Mock Provider เสมอ หาก fork หรือเปลี่ยนชื่อ repo workflow จะใช้ชื่อ repo ใหม่เป็น base path อัตโนมัติ ต้องเลือก GitHub Actions เป็น Pages source ใน Settings → Pages

```bash
npm run build:pages
```

คำสั่งนี้ build Customer สำหรับ `/reserveTrip/` และ Admin สำหรับ `/reserveTrip/admin/` รวมเป็น `site/` โดยค่า base เปลี่ยนผ่าน `VITE_BASE_PATH` ได้ ส่วน `npm run dev` ตามปกติยังใช้ BrowserRouter และรันที่ root localhost ได้เหมือนเดิม

การจองบนเดโมเป็น mock และข้อมูลแยกกันตาม browser/device ไม่มีการรับเงินหรือส่งอีเมลจริง ไม่ต้องเปิดเครื่องเจ้าของโปรเจกต์ค้างไว้เพื่อให้ผู้อื่นดูเดโม

Admin local ใช้ BrowserRouter เช่นเดียวกัน และ production ใช้ HashRouter ตัว build script ส่ง base path ให้แต่ละแอปแยกกัน ตัวอย่างทดสอบ static preview:

```bash
PLAYWRIGHT_ADMIN_URL=http://127.0.0.1:4173/reserveTrip/admin/ PLAYWRIGHT_ROUTER_MODE=hash npm run test:e2e:admin
```

ต้องเปิด static server ที่แมป `site/` ใต้ `/reserveTrip/` ก่อนทดสอบคำสั่งนี้ หรือกำหนด `PLAYWRIGHT_ADMIN_URL` เป็นลิงก์ Pages เพื่อทดสอบเดโมออนไลน์
