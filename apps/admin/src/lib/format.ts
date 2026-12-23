import { format, isValid, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';
import type { AdminPaymentStatus } from '../../../../packages/shared/src';
export const money = (v: number) =>
  new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0,
  }).format(v);
export const number = (v: number) => new Intl.NumberFormat('th-TH').format(v);
export const today = () => format(new Date(), 'yyyy-MM-dd');
export const dateLabel = (v: string) =>
  isValid(parseISO(v)) ? format(parseISO(v), 'd MMMM yyyy', { locale: th }) : 'เลือกวันที่';
export const statuses: Record<AdminPaymentStatus, string> = {
  paid: 'ชำระแล้ว',
  pending: 'รอชำระเงิน',
  failed: 'ชำระไม่สำเร็จ',
  expired: 'หมดเวลาชำระ',
  cancelled: 'ยกเลิก',
};
export const sources = { website: 'เว็บไซต์', line: 'LINE', phone: 'โทรศัพท์' };
export const methods = { promptpay: 'PromptPay', card: 'บัตรเครดิต', bank_transfer: 'โอนเงิน' };
export const customerUrl =
  import.meta.env.VITE_CUSTOMER_BASE_PATH || (import.meta.env.DEV ? 'http://localhost:5173/' : '/');
