import { test, expect } from '@playwright/test';
const errors: string[] = [];
const route = (path: string) =>
  process.env.PLAYWRIGHT_ROUTER_MODE === 'hash'
    ? `${process.env.PLAYWRIGHT_BASE_URL}#${path}`
    : path;
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
});
test('find a cruise, validate guest and cake count, retry payments, confirm and look up booking', async ({
  page,
}, testInfo) => {
  await page.goto(route('/'));
  await expect(page.getByRole('heading', { name: /ค่ำคืนที่พิเศษกว่า/ })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('.hero-image')).toHaveJSProperty('naturalWidth', 933);
  for (const image of await page.locator('main img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.screenshot({ path: `../../docs/home-${testInfo.project.name}.png`, fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'ค้นหาเรือ', exact: true }).click();
  await expect(page.getByText('ค้นพบ', { exact: false }).first()).toBeVisible();
  await page.getByRole('link', { name: 'ดูรายละเอียด Chao Phraya Princess' }).click();
  await expect(
    page.getByRole('heading', { name: 'Chao Phraya Princess', exact: true }).first(),
  ).toBeVisible();
  // Fixtures can be sold out on a specific date; move to a future date with seats.
  for (
    let i = 0;
    i < 5 && !(await page.getByRole('link', { name: /จองประสบการณ์นี้/ }).count());
    i++
  ) {
    const date = new Date();
    date.setDate(date.getDate() + i + 2);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    await page.locator('#sailing-date').fill(value);
    await page.waitForTimeout(400);
  }
  await page.getByRole('link', { name: /จองประสบการณ์นี้/ }).click();
  await expect(page.getByRole('heading', { name: 'เตรียมตัวสำหรับค่ำคืนพิเศษ' })).toBeVisible();
  await page.getByRole('button', { name: /ไปหน้าชำระเงิน/ }).click();
  await expect(page.getByText('กรุณากรอกชื่อ', { exact: true })).toBeVisible();
  await page.getByPlaceholder('เช่น สมชาย').fill('Demo');
  await page.getByPlaceholder('เช่น ใจดี').fill('Guest');
  await page.getByPlaceholder('you@example.com').fill('demo@example.com');
  await page.getByPlaceholder('0812345678').fill('0812345678');
  await page.getByRole('button', { name: 'เพิ่มเด็ก', exact: true }).click();
  await page.getByRole('button', { name: 'เพิ่มทารก', exact: true }).click();
  await page.getByText('ฉลองวันเกิดบนเรือ', { exact: true }).click();
  await page.getByRole('spinbutton', { name: 'จำนวนเค้ก', exact: true }).fill('5');
  await expect(page.getByText(/จำนวนเค้กต้องเป็น 1–4 ชิ้น/)).toBeVisible();
  await expect(page.getByRole('button', { name: /ไปหน้าชำระเงิน/ })).toBeDisabled();
  await page.getByRole('spinbutton', { name: 'จำนวนเค้ก', exact: true }).fill('2');
  await page.getByPlaceholder('เช่น Happy Birthday คุณเมย์').fill('Happy Birthday Demo');
  await page.getByPlaceholder(/เช่น แพ้ถั่ว/).fill('แพ้ถั่ว / Vegetarian');
  await page.locator('.terms-check [role="checkbox"]').click();
  await page.screenshot({
    path: `../../docs/booking-${testInfo.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole('button', { name: /ไปหน้าชำระเงิน/ }).click();
  await expect(page.getByRole('heading', { name: 'ตรวจสอบและชำระเงิน' })).toBeVisible();
  const checkoutUrl = page.url();
  await page.reload();
  await expect(page.getByText('สำรองที่นั่งของคุณไว้แล้ว', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'จำลองชำระไม่สำเร็จ', exact: true }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'จำลองการชำระเงินไม่สำเร็จ' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'จำลองรอชำระเงิน', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: 'สถานะ Pending' })).toBeVisible();
  await page.getByRole('button', { name: /บัตรเครดิต/ }).click();
  await expect(page.locator('input[value="4242 4242 4242 4242"]')).toHaveAttribute('readonly', '');
  await page.getByRole('button', { name: 'จำลองชำระเงินสำเร็จ', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'แล้วพบกัน…บนสายน้ำ' })).toBeVisible();
  await expect(page.getByText('แพ้ถั่ว / Vegetarian', { exact: true })).toBeVisible();
  await expect(page.getByText('เค้กวันเกิด 2 ชิ้น', { exact: true }).first()).toBeVisible();
  const ref = await page.locator('.booking-reference strong').innerText();
  await page.screenshot({
    path: `../../docs/confirmation-${testInfo.project.name}.png`,
    fullPage: true,
  });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'บันทึกรายละเอียดจำลอง' }).click();
  expect((await downloadPromise).suggestedFilename()).toContain(ref);
  await page.getByRole('link', { name: /การจองของฉัน/ }).click();
  await page.getByPlaceholder('YB-XXXXXX-XXXXXXXX').fill(ref);
  await page.getByPlaceholder('you@example.com').fill('demo@example.com');
  await page.getByRole('button', { name: 'ค้นหาการจอง', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'แล้วพบกัน…บนสายน้ำ' })).toBeVisible();
  await page.goto(checkoutUrl);
  await expect(page).toHaveURL(/confirmation/);
  expect(errors).toEqual([]);
});
test('navigation, content, category filters and missing route', async ({ page }, testInfo) => {
  await page.goto(route('/'));
  await page.getByRole('link', { name: 'ดูประสบการณ์ที่แนะนำ', exact: true }).click();
  await expect(page.locator('#discover')).toBeInViewport();
  await page.reload();
  await expect(page.locator('#discover')).toBeInViewport();
  await page
    .locator('.site-footer')
    .getByRole('link', { name: 'โปรโมชั่นและช่วงเวลาพิเศษ', exact: true })
    .click();
  await expect(page.locator('#promotions')).toBeInViewport();
  await page.goto(route('/boats'));
  await page.getByRole('button', { name: 'ซันเซ็ตครูซ', exact: true }).click();
  await expect(page.locator('.boat-card')).toHaveCount(1);
  await expect(
    page.getByRole('heading', { name: 'Golden Hour Cruise', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'บูติกครูซ', exact: true }).click();
  await expect(page.locator('.boat-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'ประสบการณ์ทั้งหมด', exact: true }).click();
  await expect(page.locator('.boat-card')).toHaveCount(6);
  await page.goto(route('/information/faq'));
  await page.getByText('ควรไปถึงท่าเรือก่อนกี่นาที?', { exact: true }).click();
  await expect(page.getByText(/กรุณามาถึงจุดเช็กอินก่อนเรือออกอย่างน้อย/)).toBeVisible();
  await page.goto(route('/information/contact'));
  await expect(page.getByText('hello@yourboat.example', { exact: true }).first()).toBeVisible();
  await page.goto(route('/this-page-does-not-exist'));
  await expect(page.getByRole('heading', { name: /ดูเหมือนจะออกนอกเส้นทาง/ })).toBeVisible();
  if (testInfo.project.name === 'mobile') {
    await page.getByRole('button', { name: 'เปิดเมนู', exact: true }).click();
    await page.locator('.main-nav').getByRole('link', { name: 'หน้าแรก', exact: true }).click();
    await expect(page.getByRole('heading', { name: /ค่ำคืนที่พิเศษกว่า/ })).toBeVisible();
  }
  expect(errors).toEqual([]);
});
test('release a hold, rebook with PromptPay, and expire a pending booking', async ({ page }) => {
  async function makeHold() {
    await page.goto(route('/boats/boat-princess'));
    await page.getByRole('link', { name: /จองประสบการณ์นี้/ }).click();
    await page.getByPlaceholder('เช่น สมชาย').fill('Prompt');
    await page.getByPlaceholder('เช่น ใจดี').fill('Test');
    await page.getByPlaceholder('you@example.com').fill('prompt@example.com');
    await page.getByPlaceholder('0812345678').fill('0812345678');
    await page.locator('.terms-check [role="checkbox"]').click();
    await page.getByRole('button', { name: /ไปหน้าชำระเงิน/ }).click();
    await expect(page.getByRole('heading', { name: 'ตรวจสอบและชำระเงิน' })).toBeVisible();
  }
  await makeHold();
  await page.getByRole('button', { name: 'คืนที่นั่งและกลับไปแก้ไขการจอง' }).click();
  await expect(page).toHaveURL(/\/boats\/boat-princess/);
  await expect(
    page.getByRole('heading', { name: 'Chao Phraya Princess', exact: true, level: 1 }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('yourboat.mock-bookings.v1')!)[0].status,
    ),
  ).toBe('cancelled');
  await makeHold();
  await expect(page.getByText('ภาพประกอบเท่านั้น ไม่ใช่ QR ชำระเงินจริง', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'จำลองชำระเงินสำเร็จ', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'แล้วพบกัน…บนสายน้ำ' })).toBeVisible();
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('yourboat.mock-bookings.v1')!)[1].paymentMethod,
    ),
  ).toBe('promptpay');
  await makeHold();
  // Expire only this test's local mock record, then exercise the real expiry UI.
  await page.evaluate(() => {
    const records = JSON.parse(localStorage.getItem('yourboat.mock-bookings.v1')!);
    records[2].holdExpiresAt = new Date(Date.now() - 1000).toISOString();
    localStorage.setItem('yourboat.mock-bookings.v1', JSON.stringify(records));
  });
  await page.reload();
  await expect(page.getByText('หมดเวลาสำรองที่นั่งแล้ว', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'จำลองชำระเงินสำเร็จ', exact: true })).toHaveCount(0);
  expect(errors).toEqual([]);
});
