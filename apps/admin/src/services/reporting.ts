import type {
  AdminBooking,
  AdminFilters,
  AdminSailing,
  AdminSnapshot,
} from '../../../../packages/shared/src';
export const pax = (b: AdminBooking) =>
  b.passengers.adults + b.passengers.children + b.passengers.infants;
export const isUnpaid = (b: AdminBooking) =>
  b.paymentStatus === 'pending' || b.paymentStatus === 'failed';
export function selectSnapshot(snapshot: AdminSnapshot, filter: AdminFilters): AdminSnapshot {
  const sailings = snapshot.sailings.filter(
    (s) =>
      s.date === filter.date &&
      (filter.boatId === 'all' || s.boatId === filter.boatId) &&
      (filter.sailingId === 'all' || s.id === filter.sailingId),
  );
  const ids = new Set(sailings.map((s) => s.id));
  return { ...snapshot, sailings, bookings: snapshot.bookings.filter((b) => ids.has(b.sailingId)) };
}
export function inventory(sailing: AdminSailing, bookings: AdminBooking[]) {
  const rows = bookings.filter((b) => b.sailingId === sailing.id);
  const confirmed = rows.filter((b) => b.paymentStatus === 'paid').reduce((a, b) => a + pax(b), 0);
  const held = rows.filter(isUnpaid).reduce((a, b) => a + pax(b), 0);
  const remaining = sailing.closed ? 0 : Math.max(0, sailing.capacity - confirmed - held);
  return {
    confirmed,
    held,
    remaining,
    used: confirmed + held,
    full: !sailing.closed && remaining === 0,
  };
}
export function totals(snapshot: AdminSnapshot) {
  const paid = snapshot.bookings.filter((b) => b.paymentStatus === 'paid');
  const unpaid = snapshot.bookings.filter(isUnpaid);
  return {
    revenue: paid.reduce((a, b) => a + b.amount, 0),
    unpaidAmount: unpaid.reduce((a, b) => a + b.amount, 0),
    unpaidCount: unpaid.length,
    failedCount: unpaid.filter((b) => b.paymentStatus === 'failed').length,
    bookingCount: paid.length,
    passengers: paid.reduce((a, b) => a + pax(b), 0),
    cakes: paid.reduce((a, b) => a + b.cakeCount, 0),
    unpaidCakes: unpaid.reduce((a, b) => a + b.cakeCount, 0),
    remaining: snapshot.sailings.reduce((a, s) => a + inventory(s, snapshot.bookings).remaining, 0),
    capacity: snapshot.sailings.filter((s) => !s.closed).reduce((a, s) => a + s.capacity, 0),
    held: unpaid.reduce((a, b) => a + pax(b), 0),
  };
}
export function kitchenRows(snapshot: AdminSnapshot) {
  return snapshot.sailings.map((s) => {
    const bookings = snapshot.bookings.filter(
      (b) => b.sailingId === s.id && b.paymentStatus === 'paid',
    );
    return {
      sailing: s,
      boat: snapshot.boats.find((b) => b.id === s.boatId)!,
      bookings,
      adults: bookings.reduce((a, b) => a + b.passengers.adults, 0),
      children: bookings.reduce((a, b) => a + b.passengers.children, 0),
      infants: bookings.reduce((a, b) => a + b.passengers.infants, 0),
      cakes: bookings.reduce((a, b) => a + b.cakeCount, 0),
      requests: bookings.filter((b) => b.specialRequests),
      pendingCakes: snapshot.bookings
        .filter((b) => b.sailingId === s.id && isUnpaid(b))
        .reduce((a, b) => a + b.cakeCount, 0),
    };
  });
}
