import type { PassengerCounts, PriceQuote, Sailing } from '../../../../packages/shared/src';
export const passengerTotal = (p: PassengerCounts) => p.adults + p.children + p.infants;
export function quotePrice(
  sailing: Sailing,
  passengers: PassengerCounts,
  cakeCount: number,
): PriceQuote {
  const values = [passengers.adults, passengers.children, passengers.infants, cakeCount];
  if (values.some((n) => !Number.isInteger(n) || n < 0) || passengers.adults < 1)
    throw new Error('ต้องมีผู้ใหญ่อย่างน้อย 1 ท่าน และจำนวนต้องเป็นจำนวนเต็ม');
  if (cakeCount > passengerTotal(passengers)) throw new Error('จำนวนเค้กต้องไม่เกินจำนวนผู้โดยสาร');
  if (cakeCount > 0 && !sailing.cakeEnabled) throw new Error('รอบนี้ไม่มีบริการเค้ก');
  const adultSubtotal = sailing.adultPrice * passengers.adults;
  const childSubtotal = sailing.childPrice * passengers.children;
  const infantSubtotal = sailing.infantPrice * passengers.infants;
  const cakeSubtotal = sailing.cakePrice * cakeCount;
  return {
    adultSubtotal,
    childSubtotal,
    infantSubtotal,
    cakeSubtotal,
    total: adultSubtotal + childSubtotal + infantSubtotal + cakeSubtotal,
    currency: 'THB',
  };
}
