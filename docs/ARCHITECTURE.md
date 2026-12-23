# Dynamic content และขอบเขตสำหรับ Backend / Admin ในอนาคต

## Applications

- `yourboat.com`: Customer React app ที่ implement ในต้นแบบนี้
- `admin.yourboat.com`: React app แยก มี Admin Mock ใน apps/admin แล้ว แต่ยังไม่เชื่อม Backend
- `api.yourboat.com`: FastAPI shared service ยังไม่ implement

ทั้งสอง frontend ต้องอ่านและเขียนผ่าน Backend เดียวกัน ใช้ PostgreSQL inventory เดียวกัน ห้าม Admin หรือ browser ใดแก้ข้อมูลจอง/ที่นั่งใน Database โดยตรง

## Domain ที่เตรียมไว้

`packages/shared/src/index.ts` เป็น contract กลาง ไม่ผูกกับ UI หรือ mock storage

| Domain           | ID / ความสัมพันธ์                                        | การบริหารใน Admin ในอนาคต                                          |
| ---------------- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| Boat             | `id`, `packageIds`                                    | CRUD, active, รายละเอียด, รูป, เมนู, สิ่งอำนวยความสะดวก, ท่าเรือ, เงื่อนไข |
| CruisePackage    | `id`, `boatId`                                        | ราคาฐาน Adult/Child/Infant, เค้ก, active                           |
| ScheduleTemplate | `id`, `boatId`, `packageId`                           | รอบ, เวลาออก/กลับ, ความจุ, วันในสัปดาห์                                |
| PriceOverride    | `id`, `scheduleId`, `date`                            | ราคาเฉพาะวัน, เทศกาล, เปลี่ยนความจุ, ปิดรอบ                            |
| Sailing          | `scheduleId@date` ใน mock; production ควร UUID        | รอบเดินทางจริงหนึ่งวัน, ราคาขณะนั้น, ที่นั่งว่าง                              |
| Promotion        | `id`, `boatIds`, starts/ends, active                  | แบนเนอร์ ข้อความ ช่วงแสดงผล และเรือเป้าหมาย                            |
| SiteContent      | hero, `featuredBoatIds`, contact, FAQ, terms          | เนื้อหาหน้าแรกและหน้าให้ข้อมูล                                           |
| Booking          | UUID, reference, request, sailing/boat/quote snapshot | รายการจอง, ค้นหา, payment status, เค้ก, special requests            |

`LocalizedText` / `Locale` เป็นพื้นฐานสำหรับ schema แบบหลายภาษา ปัจจุบันข้อมูลและ UI เป็นภาษาไทย มีชื่อเรืออังกฤษ ยังไม่มีการแปลหน้าจอครบชุด การต่อยอดควรเปลี่ยน editorial fields เป็น `LocalizedText` พร้อม locale fallback และแยก UI copy เป็น dictionary

ข้อมูล dynamic อยู่ใน `packages/shared/src/demo/catalog.ts` (Customer re-export ผ่าน `data/catalog.ts`) เฉพาะ provider Mock เท่านั้น components ใช้ `bookingService` ผ่าน TanStack Query ส่วนการคำนวณฝั่ง browser มีไว้แสดง preview Backend production ต้องเป็นผู้คำนวณยอดและตรวจทุกเงื่อนไขอีกครั้ง

## Read API ที่ adapter เตรียมไว้

| Method | Path                                      | Result                                               |
| ------ | ----------------------------------------- | ---------------------------------------------------- |
| GET    | `/v1/content`                             | SiteContent                                          |
| GET    | `/v1/promotions`                          | Promotion[] (active / in-date)                       |
| GET    | `/v1/boats`                               | CatalogBoat[] (active)                               |
| GET    | `/v1/boats/{id}`                          | CatalogBoat                                          |
| GET    | `/v1/boats/{id}/sailings?date=YYYY-MM-DD` | Sailing[]                                            |
| POST   | `/v1/bookings`                            | Booking พร้อม server-calculated quote และ hold expiry |
| GET    | `/v1/bookings/{id}`                       | Booking                                              |
| POST   | `/v1/bookings/lookup`                     | Booking จาก reference + email                        |
| POST   | `/v1/bookings/{id}/cancel-hold`           | 204 หรือผลลัพธ์ void                                    |

นี่เป็น proposed contract เท่านั้น Backend ยังไม่มี และต้องเพิ่ม authorization / secure lookup token, Pydantic validation, structured errors, rate limit และ pagination ก่อนใช้งานจริง สถานะเปลี่ยนหลัง admin edit ให้ Customer Query refetch ข้อมูลใหม่ตามการนำทาง / focus / interval หรือใช้ server push ภายหลัง

## Booking และ Inventory

Mock lifecycle:

```text
selection → createBooking → held (15 minutes)
                           ├── pending/failed → retry (hold ไม่ต่ออายุ)
                           ├── successful mock payment → confirmed
                           ├── cancelHold → cancelled + release seats
                           └── timeout → expired/cancelled + release seats
```

Mock คำนวณ `capacity - seededOccupied - activeHolds - confirmedPassengers` ตาม Sailing ID และนับทารกด้วย ราคาและรายละเอียดที่ยืนยันถูก snapshot ใน Booking จึงไม่เปลี่ยนย้อนหลังเมื่อราคาเรือถูกแก้

Production ต้องย้าย authority ทั้งหมดไป Backend: transaction/row locking หรือ atomic inventory update, unique constraints, hold expiry worker, idempotency key, webhook signature validation, payment reconciliation และ race handling เมื่อ webhook มาหลัง hold หมดอายุ การซ้ำของ request, tabs และหลายอุปกรณ์ต้องไม่สร้างการจองซ้ำหรือขายเกิน

Admin ที่รับจองจากโทรศัพท์/LINE ต้องเรียก booking service เดียวกัน พร้อม `source`, staff identity และ audit trail ที่ Backend จัดให้ จัดการเปลี่ยนวัน/ยกเลิก/คืนเงินผ่าน workflow ที่ตรวจสิทธิ์และรักษา consistency กับ payment และ inventory

## Kitchen / Daily operation report

Admin Mock มีรายงานครัวและ CSV จากรายการจองสาธิตแยกแล้ว Backend ในอนาคตต้อง aggregate confirmed bookings ตาม date / boatId / sailingId และแสดงผู้ใหญ่ เด็ก ทารก เค้ก รายชื่อและข้อความบนเค้ก ข้อมูลแพ้อาหาร และ Special Requests รวม manual bookings ด้วย ไม่รวม cancelled / expired / unpaid holds Export CSV แบบ escape formula injection หรือ Excel ที่ Backend สร้าง พร้อม timezone Asia/Bangkok และ audit/access control สำหรับข้อมูลผู้โดยสาร

## Storage / Architecture เป้าหมาย

FastAPI + Pydantic, SQLAlchemy + Alembic, Supabase PostgreSQL/Auth, R2 images (ใช้ image asset IDs / sort order / alt text / upload URL validation), Cloudflare Pages/Pro, DigitalOcean Docker instances + managed load balancer, Omise/2C2P หรือ PromptPay/EasySlip, Resend, Sentry/Uptime monitoring และ GitHub Actions เป็นส่วนต่อยอดทั้งหมด ไม่มีการเชื่อมระบบเหล่านี้ใน prototype

กำหนดเวลาธุรกิจ Asia/Bangkok ที่ Backend และเก็บ timestamp แบบ timezone-aware เนื่องจาก Mock ใช้เวลาท้องถิ่นเครื่องทดสอบ ห้ามอาศัยนาฬิกา client เพื่อบังคับ hold หรือ payment expiry ใน production

## Current Admin Mock boundary

Customer และ Admin แยก build/React app แต่ใช้ Boat/Package/Schedule catalog กลางพร้อม Types/Service contracts ใน packages/shared Admin มี domain `AdminBooking`, `AdminSailing`, `AdminSnapshot`, `AdminService` แยกจาก Customer booking lifecycle เพื่อให้สลับไปใช้ authenticated Admin API ภายหลัง

Admin มีรายการสาธิตตามวัน เก็บใน `yourboat.admin-demo.v1` ส่วน Customer ใช้ `yourboat.mock-bookings.v1` ทั้งสองชุดยังไม่ซิงก์กัน และจำนวนที่นั่งจากคนละชุดไม่ควรนำมาเทียบกันว่าเป็น inventory กลาง ปุ่มบันทึกชำระใน Admin เป็น local mock mutation เท่านั้น ไม่มีการยืนยัน transaction หรือ webhook

หน้า Admin เปิด public เพื่อทดลองด้วยข้อมูลสมมติ ไม่ใช่พื้นที่พนักงานที่ผ่าน authentication ก่อนใช้งานจริงต้องติดตั้ง Supabase Auth/RBAC และให้ Backend ตรวจสิทธิ์ทุก endpoint ไม่อาศัยการซ่อน URL ฝั่ง browser

GitHub Actions build สองแอปแล้วจัด Customer ไว้ root ของ artifact `site/` และ Admin ไว้ `site/admin/` โดยใช้ HashRouter ทั้งคู่ ไม่ใช่สอง subdomain แยกกันในระยะสาธิต
