import { test, expect, type Page } from '@playwright/test';
const base = process.env.PLAYWRIGHT_ADMIN_URL || 'http://127.0.0.1:5174/';
const route = (path: string) =>
  process.env.PLAYWRIGHT_ROUTER_MODE === 'hash'
    ? `${base}#${path}`
    : new URL(path.replace(/^\//, ''), base).href;
const amount = (value: string) => Number(value.replace(/[^\d]/g, ''));
async function nav(page: Page, name: string) {
  const toggle = page.getByRole('button', { name: 'เปิดเมนูหลัก', exact: true });
  if (await toggle.isVisible()) await toggle.click();
  await page
    .getByRole('navigation', { name: 'เมนูผู้ดูแล' })
    .getByRole('link', { name, exact: true })
    .click();
}
test('overview reconciles data, filters boat/round and shows inventory cards', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(route('/'));
  await expect(page.getByRole('heading', { name: 'ทุกการเดินทาง อยู่ในสายตาคุณ' })).toBeVisible();
  await expect(page.getByTestId('cakes')).not.toBeEmpty();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: `../../docs/admin-overview-${info.project.name}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  await page.getByLabel('เลือกเรือ', { exact: true }).selectOption('boat-princess');
  await expect(page.locator('.sailing-list-row')).toHaveCount(2);
  const round = await page
    .getByLabel('เลือกรอบเดินทาง', { exact: true })
    .locator('option')
    .nth(1)
    .getAttribute('value');
  await page.getByLabel('เลือกรอบเดินทาง', { exact: true }).selectOption(round!);
  await expect(page.locator('.sailing-list-row')).toHaveCount(1);
  await nav(page, 'รอบเรือและที่นั่ง');
  await expect(page.locator('.inventory-card')).toHaveCount(1);
  await page.getByRole('link', { name: 'ดูรายการจองในรอบนี้' }).click();
  await expect(page.getByTestId('result-count')).toHaveText('8');
  await page.reload();
  await expect(page.getByTestId('result-count')).toHaveText('8');
  expect(errors).toEqual([]);
});
test('search, inspect, record payment and reconcile debt/cakes after reload, then export and reset', async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(route('/'));
  await expect(page.getByTestId('unpaid')).not.toBeEmpty();
  const before = {
    debt: amount(await page.getByTestId('unpaid').innerText()),
    cakes: amount(await page.getByTestId('cakes').innerText()),
    remaining: amount(await page.getByTestId('remaining').innerText()),
  };
  const sample = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('yourboat.admin-demo.v1')!);
    const day = Object.values(state.days)[0] as {
      bookings: {
        id: string;
        reference: string;
        cakeCount: number;
        amount: number;
        paymentStatus: string;
        contact: { phone: string; firstName: string };
      }[];
    };
    return day.bookings.find((b) => b.paymentStatus === 'pending' && b.cakeCount > 0)!;
  });
  await nav(page, 'รายการจองและชำระเงิน');
  await page.getByLabel('ค้นหาการจอง', { exact: true }).fill(sample.contact.phone);
  await expect(page.getByTestId('result-count')).toHaveText('1');
  await page.getByLabel('ค้นหาการจอง', { exact: true }).fill(sample.reference);
  await expect(page.getByTestId('result-count')).toHaveText('1');
  await page.getByRole('button', { name: `ดูการจอง ${sample.reference}`, exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.screenshot({
    path: `../../docs/admin-booking-${info.project.name}.png`,
    fullPage: true,
  });
  await page.getByRole('button', { name: 'บันทึกชำระแล้ว (จำลอง)', exact: true }).click();
  await page.getByRole('button', { name: 'ยืนยันชำระแล้ว (จำลอง)', exact: true }).click();
  await expect(page.getByRole('dialog').locator('.status-badge')).toHaveText('ชำระแล้ว');
  await page.getByRole('button', { name: 'ปิดรายละเอียด', exact: true }).click();
  await page.reload();
  await expect(page.getByTestId('result-count')).not.toBeEmpty();
  await page.getByLabel('ค้นหาการจอง', { exact: true }).fill(sample.reference);
  await expect(page.locator('tbody').getByText('ชำระแล้ว', { exact: true })).toBeVisible();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export รายการที่แสดง', exact: true }).click();
  expect((await downloaded).suggestedFilename()).toContain('bookings');
  await nav(page, 'ภาพรวม');
  await expect(page.getByTestId('unpaid')).toHaveText(
    new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      maximumFractionDigits: 0,
    }).format(before.debt - sample.amount),
  );
  expect(amount(await page.getByTestId('cakes').innerText())).toBe(before.cakes + sample.cakeCount);
  expect(amount(await page.getByTestId('remaining').innerText())).toBe(before.remaining);
  await nav(page, 'รายงานครัวและเค้ก');
  expect(amount(await page.getByTestId('kitchen-cakes').innerText())).toBe(
    before.cakes + sample.cakeCount,
  );
  await expect(page.getByText('รายงานนี้นับเฉพาะรายการชำระเงินแล้ว', { exact: false })).toBeVisible();
  await page.screenshot({
    path: `../../docs/admin-kitchen-${info.project.name}.png`,
    fullPage: true,
  });
  const kitchenDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export รายงานครัว CSV', exact: true }).click();
  expect((await kitchenDownload).suggestedFilename()).toContain('kitchen');
  if (await page.getByRole('button', { name: 'เปิดเมนูหลัก', exact: true }).isVisible())
    await page.getByRole('button', { name: 'เปิดเมนูหลัก', exact: true }).click();
  await page.getByRole('button', { name: 'รีเซ็ตข้อมูลสาธิต', exact: true }).click();
  await page.getByRole('button', { name: 'ยืนยันรีเซ็ต', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'รีเซ็ตข้อมูลสาธิต' })).toHaveCount(0);
  // Closing mobile navigation after reset leaves the workspace ready for use.
  const scrim = page.getByRole('button', { name: 'ปิดเมนู', exact: true });
  if (await scrim.isVisible())
    await page.getByRole('button', { name: 'ปิดแถบเมนู', exact: true }).click();
  expect(errors).toEqual([]);
});
test('status filtering includes failed in unpaid, and excludes ended bookings from debt', async ({
  page,
}) => {
  await page.goto(route('/bookings'));
  await page.getByLabel('กรองสถานะชำระเงิน', { exact: true }).selectOption('unpaid');
  await expect(page.locator('tbody tr')).not.toHaveCount(0);
  await expect(page.locator('tbody').getByText('หมดเวลาชำระ', { exact: true })).toHaveCount(0);
  await expect(page.locator('tbody').getByText('ยกเลิก', { exact: true })).toHaveCount(0);
  await page.getByLabel('กรองสถานะชำระเงิน', { exact: true }).selectOption('expired');
  await expect(page.getByTestId('filtered-unpaid')).toHaveText('฿0');
  await page.getByLabel('ค้นหาการจอง', { exact: true }).fill('no-such-demo-booking');
  await expect(page.getByText('ยังไม่มีรายการในตัวเลือกนี้', { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
