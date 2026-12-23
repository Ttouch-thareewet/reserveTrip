import { useState } from 'react';
import { AlertTriangle, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { AdminBooking, AdminSnapshot } from '../../../../packages/shared/src';
import { money, sources } from '../lib/format';
import { pax } from '../services/reporting';
import { Empty, StatusBadge } from './common';
import { BookingDrawer } from './booking-drawer';
export function BookingTable({
  rows,
  snapshot,
  compact = false,
}: {
  rows: AdminBooking[];
  snapshot: AdminSnapshot;
  compact?: boolean;
}) {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string | null>(null);
  const size = compact ? 7 : 12;
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const safePage = Math.min(page, pages);
  const visible = compact
    ? rows.slice(0, size)
    : rows.slice((safePage - 1) * size, safePage * size);
  return (
    <>
      {!rows.length ? (
        <Empty />
      ) : (
        <>
          <div className="table-scroll">
            <table className={`booking-table ${compact ? 'compact' : ''}`}>
              <thead>
                <tr>
                  <th>ผู้จอง / หมายเลขการจอง</th>
                  <th>เรือและรอบเดินทาง</th>
                  {!compact && <th>ผู้โดยสาร / เค้ก</th>}
                  <th>ยอดการจอง</th>
                  <th>สถานะชำระเงิน</th>
                  <th>
                    <span className="sr-only">รายละเอียด</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div className="guest-cell">
                        <span className={`guest-avatar avatar-${b.contact.firstName.length % 4}`}>
                          {b.contact.firstName.slice(0, 1)}
                        </span>
                        <div>
                          <button className="guest-name" onClick={() => setSelected(b.id)}>
                            {b.contact.firstName} {b.contact.lastName}
                          </button>
                          <small>
                            {b.reference}
                            {!compact && <> · {b.contact.phone}</>}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="boat-name">
                        {snapshot.boats.find((boat) => boat.id === b.boatId)?.name}
                      </span>
                      <small>
                        {snapshot.sailings.find((s) => s.id === b.sailingId)?.departure} น.{' '}
                        <span className="source-tag">{sources[b.source]}</span>
                      </small>
                    </td>
                    {!compact && (
                      <td>
                        <span>{pax(b)} ท่าน</span>
                        <small>
                          เค้ก {b.cakeCount} ชิ้น{' '}
                          {b.specialRequests && (
                            <AlertTriangle size={12} className="request-icon" />
                          )}
                        </small>
                      </td>
                    )}
                    <td className="amount-cell">{money(b.amount)}</td>
                    <td>
                      <StatusBadge status={b.paymentStatus} />
                    </td>
                    <td>
                      <button
                        className="row-detail icon-btn"
                        aria-label={`ดูการจอง ${b.reference}`}
                        onClick={() => setSelected(b.id)}
                      >
                        <ArrowUpRight size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!compact && (
            <div className="pagination">
              <span>
                แสดง {(safePage - 1) * size + 1}–{Math.min(safePage * size, rows.length)} จาก{' '}
                {rows.length} รายการ
              </span>
              <div>
                <button
                  className="icon-btn"
                  aria-label="หน้าก่อนหน้า"
                  disabled={safePage <= 1}
                  onClick={() => setPage(safePage - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                <span>
                  หน้า {safePage} / {pages}
                </span>
                <button
                  className="icon-btn"
                  aria-label="หน้าถัดไป"
                  disabled={safePage >= pages}
                  onClick={() => setPage(safePage + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
      {selected && (
        <BookingDrawer
          key={selected}
          id={selected}
          snapshot={snapshot}
          dismiss={() => setSelected(null)}
        />
      )}
    </>
  );
}
