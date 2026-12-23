# Prototype validation

ตรวจสอบบนเครื่องพัฒนาโดยใช้ Node 24 และ Google Chrome แบบ headless ผลเหล่านี้เป็นการตรวจ Frontend/Mock ในเครื่อง ไม่ใช่การรับรอง Production หรือการทดสอบกับผู้ให้บริการเรือ/Payment จริง

## Checks

- `npm run build`: TypeScript ตรวจผ่าน และ Vite production build ผ่าน แยก lazy-loaded page chunks
- `npm test`: 8 unit/service cases ผ่าน ครอบคลุมราคาผู้โดยสารแต่ละประเภทและเค้ก, validation, date/price/capacity overrides, วันปิดรอบ, วันที่ผิด/อดีต/เกิน horizon, hold และ confirmed inventory, ชำระใหม่หลัง failed/pending, lookup, ยกเลิก/หมดอายุแล้วคืนที่นั่ง, และปฏิเสธการจองเกินจำนวนที่นั่งในคำขอแบบลำดับ
- `npm run test:e2e`: 9 browser tests ผ่าน (3 flows × 3 viewport projects) ใช้ Playwright + Chrome ที่ viewport Desktop 1440×1000, Tablet 820×1180 และ Mobile 390×664 (iPhone 13 device emulation)
- Browser flows: ค้นหา/กรองเรือ, gallery/detail, ข้อมูลผู้จอง, เพิ่มเด็กและทารก, จำนวนเค้กเกินจำนวนผู้โดยสาร, ข้อความเค้ก/แพ้อาหาร, countdown ที่คงอยู่หลัง reload, Pending/Failed/Success, card แบบ read-only, PromptPay success, download, lookup, cancellation/rebooking, expiry UI, FAQ/contact, 404 และเมนูมือถือ
- ตรวจ `pageerror` ใน flow และ horizontal overflow ในหน้าแรก/ใบยืนยัน
- ตรวจรูปประกอบ local assets โหลดสำเร็จ และบันทึกภาพ Desktop / Tablet / Mobile ในโฟลเดอร์นี้

## Limits

- Mobile/Tablet เป็น browser emulation ไม่ใช่อุปกรณ์จริง ไม่ได้ทดสอบ Safari/WebKit หรือ Firefox
- การหมดเวลาใน unit/browser tests จำลองด้วยการแก้ expiry ของรายการ mock เฉพาะ test ไม่ได้เปิดรอจริง 15 นาที
- ไม่มีการทดสอบ Backend, database transaction/concurrency, payment webhook, อีเมล, Admin, auth, CSV/Excel reports หรือ accessibility audit เต็มรูปแบบ เพราะยังไม่มีในขอบเขตนี้
- Browser tests เริ่มต้นด้วย storage ว่างแยก context จึงไม่เก็บรายการจองทดสอบไว้ใน browser ส่วนตัวของผู้ใช้

## GitHub Pages compatibility

- Build สำหรับ `/reserveTrip/` ด้วย HashRouter และ asset base path ผ่าน
- Unit test runner แยก `src/**/*.test.ts` จากชุด Playwright ชัดเจน
- ตรวจ production build ผ่าน static HTTP server ที่ไม่มี SPA fallback ด้วย Booking Flow ทั้ง 9 tests บน Desktop / Tablet / Mobile รวม refresh ลิงก์ย่อยและลิงก์ไป section ในหน้าแรก
- ทดสอบโดยเปิดพอร์ต 4173 ชั่วคราว และหยุดหลังตรวจเสร็จ ไม่จำเป็นต้องเปิดเครื่องทิ้งไว้สำหรับ GitHub Pages
