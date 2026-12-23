# Prototype validation

ตรวจสอบบนเครื่องพัฒนาโดยใช้ Node 24 และ Google Chrome แบบ headless ผลเหล่านี้เป็นการตรวจ Frontend/Mock ในเครื่อง ไม่ใช่การรับรอง Production หรือการทดสอบกับผู้ให้บริการเรือ/Payment จริง

## Checks

- `npm run build`: TypeScript ตรวจผ่าน และ Vite production build ผ่าน แยก lazy-loaded page chunks
- `npm test`: รวม 16 unit/service cases ผ่าน (Customer 8 + Admin 8) โดย Customer ครอบคลุม ครอบคลุมราคาผู้โดยสารแต่ละประเภทและเค้ก, validation, date/price/capacity overrides, วันปิดรอบ, วันที่ผิด/อดีต/เกิน horizon, hold และ confirmed inventory, ชำระใหม่หลัง failed/pending, lookup, ยกเลิก/หมดอายุแล้วคืนที่นั่ง, และปฏิเสธการจองเกินจำนวนที่นั่งในคำขอแบบลำดับ
- `npm run test:e2e`: 9 browser tests ผ่าน (3 flows × 3 viewport projects) ใช้ Playwright + Chrome ที่ viewport Desktop 1440×1000, Tablet 820×1180 และ Mobile 390×664 (iPhone 13 device emulation)
- Browser flows: ค้นหา/กรองเรือ, gallery/detail, ข้อมูลผู้จอง, เพิ่มเด็กและทารก, จำนวนเค้กเกินจำนวนผู้โดยสาร, ข้อความเค้ก/แพ้อาหาร, countdown ที่คงอยู่หลัง reload, Pending/Failed/Success, card แบบ read-only, PromptPay success, download, lookup, cancellation/rebooking, expiry UI, FAQ/contact, 404 และเมนูมือถือ
- ตรวจ `pageerror` ใน flow และ horizontal overflow ในหน้าแรก/ใบยืนยัน
- ตรวจรูปประกอบ local assets โหลดสำเร็จ และบันทึกภาพ Desktop / Tablet / Mobile ในโฟลเดอร์นี้

## Limits

- Mobile/Tablet เป็น browser emulation ไม่ใช่อุปกรณ์จริง ไม่ได้ทดสอบ Safari/WebKit หรือ Firefox
- การหมดเวลาใน unit/browser tests จำลองด้วยการแก้ expiry ของรายการ mock เฉพาะ test ไม่ได้เปิดรอจริง 15 นาที
- ไม่มีการทดสอบ Backend, database transaction/concurrency, payment webhook, อีเมลจริง, authentication/authorization, ไฟล์ XLSX หรือ accessibility audit เต็มรูปแบบ
- Browser tests เริ่มต้นด้วย storage ว่างแยก context จึงไม่เก็บรายการจองทดสอบไว้ใน browser ส่วนตัวของผู้ใช้

## GitHub Pages compatibility

- Build สำหรับ `/reserveTrip/` ด้วย HashRouter และ asset base path ผ่าน
- Unit test runner แยก `src/**/*.test.ts` จากชุด Playwright ชัดเจน
- ตรวจ production build ผ่าน static HTTP server ที่ไม่มี SPA fallback ด้วย Booking Flow ทั้ง 9 tests บน Desktop / Tablet / Mobile รวม refresh ลิงก์ย่อยและลิงก์ไป section ในหน้าแรก
- ทดสอบโดยเปิดพอร์ต 4173 ชั่วคราว และหยุดหลังตรวจเสร็จ ไม่จำเป็นต้องเปิดเครื่องทิ้งไว้สำหรับ GitHub Pages

## Admin Mock และการรวมสองแอป

- `npm run build:pages` build TypeScript/Vite ทั้งสองแอปและรวม artifact ใน `site/` (Customer root, Admin ใน `admin/`)
- Admin unit 8 cases: reconcile ที่นั่งรวมทารก, ยอดค้างและครัวไม่นับ expired/cancelled, filter scope, หมดเวลาคืนที่นั่ง, CSV escape/BOM/formula neutralization, mark paid แบบ idempotent/persisted โดยไม่หักที่นั่งซ้ำ, reject expired, reset ไม่แตะ Customer storage และ invalid date/corrupt storage
- Admin Playwright 6 cases บน Chrome Desktop 1440×1050 และ iPhone 13 emulation: ภาพรวม/กรองเรือและรอบ/รีโหลด, ค้นหาด้วยเบอร์และ Reference, drawer, ยืนยันชำระแล้วและ reload ตรวจยอดหนี้/เค้ก/ที่นั่ง, CSV download, รายงานครัว, reset, กรองสถานะ/empty state และตรวจ document scrollWidth เทียบ clientWidth เพื่อจับหน้ามือถือล้น
- หลังย้าย catalog ไป shared package ตรวจ Customer regression บน static build ผ่าน 3 browser flows บน Desktop (Customer baseline 9 cases เคยผ่านครบ 3 viewports ก่อนเพิ่ม Admin)
- ตัวเลข Admin เป็นรายงานจาก bookings สาธิตแยกชุด ไม่ใช่การทดสอบ sync กับ Customer หรือ inventory กลาง
- การทดสอบเบราว์เซอร์ใช้ context แยกและข้อมูลสมมติเท่านั้น ไม่ได้บันทึกเปลี่ยนสถานะใน browser ส่วนตัวของผู้ใช้
