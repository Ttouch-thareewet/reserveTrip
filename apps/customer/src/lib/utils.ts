import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { addDays, format, parseISO } from 'date-fns';
import { th } from 'date-fns/locale';
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export const money = (value: number) =>
  new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    maximumFractionDigits: 0,
  }).format(value);
export const dateLabel = (value: string) => format(parseISO(value), 'd MMM yyyy', { locale: th });
export const defaultDate = () => format(addDays(new Date(), 1), 'yyyy-MM-dd');
export const minDate = () => format(new Date(), 'yyyy-MM-dd');
export const endDate = (days = 90) => format(addDays(new Date(), days), 'yyyy-MM-dd');
export const statusLabels = {
  available: 'พร้อมให้จอง',
  limited: 'เหลือที่นั่งน้อย',
  sold_out: 'เต็มแล้ว',
  closed: 'ปิดให้บริการ',
};
