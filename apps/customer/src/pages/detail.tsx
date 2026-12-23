import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { bookingService } from '../services';
import { quotePrice, passengerTotal } from '../services/pricing';
import {
  BackLink,
  ErrorState,
  Loading,
  PassengerPicker,
  Steps,
  Summary,
  useContent,
} from '../components/common';
import { Button } from '../components/ui/button';
import { useBookingStore } from '../store/booking';
import { defaultDate, endDate, minDate, money, statusLabels } from '../lib/utils';
export function Detail() {
  const { boatId = '' } = useParams();
  const [params] = useSearchParams();
  const [date, setDate] = useState(params.get('date') || defaultDate());
  const [selection, setSelection] = useState('');
  const [image, setImage] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const { passengers, setPassengers } = useBookingStore();
  const { data: content } = useContent();
  const {
    data: boat,
    isPending,
    error,
  } = useQuery({ queryKey: ['boat', boatId], queryFn: () => bookingService.getBoat(boatId) });
  const {
    data: sailings,
    isPending: loadingSailings,
    error: sailingError,
    refetch,
  } = useQuery({
    queryKey: ['sailings', boatId, date],
    queryFn: () => bookingService.getSailings(boatId, date),
    refetchInterval: 10_000,
  });
  const sailing =
    sailings?.find((s) => s.id === selection) || sailings?.find((s) => s.availableSeats > 0);
  const enough = sailing && sailing.availableSeats >= passengerTotal(passengers);
  const quote = sailing ? quotePrice(sailing, passengers, 0) : undefined;
  if (isPending) return <Loading />;
  if (!boat || error) return <ErrorState message={error?.message} />;
  return (
    <div className="container detail-page">
      <BackLink />
      <Steps current={0} />
      <div className="detail-heading">
        <div>
          <span className="eyebrow">{boat.subtitle}</span>
          <h1>{boat.name}</h1>
          <div className="detail-meta">
            <span>
              <MapPin size={16} />
              {boat.pier}
            </span>
            <span>
              <Clock3 size={16} />
              {boat.durationMinutes / 60} ชั่วโมง
            </span>
            <span className="rating">
              <Star fill="currentColor" size={14} />
              {boat.rating.toFixed(1)} <small>({boat.reviewCount} รีวิว · ข้อมูลสาธิต)</small>
            </span>
          </div>
        </div>
        {boat.badge && (
          <span className="detail-badge">
            <Star size={14} />
            {boat.badge}
          </span>
        )}
      </div>
      <div className="detail-gallery">
        <button
          className="gallery-main"
          onClick={() => setLightbox(true)}
          aria-label="เปิดรูปขนาดใหญ่"
        >
          <img src={boat.images[image]} alt={boat.imageAlt} />
          <span>ดูภาพบรรยากาศ ↗</span>
        </button>
        <div className="gallery-thumbs">
          {boat.images.map((src, i) => (
            <button
              key={`${src}-${i}`}
              aria-label={`ดูรูปที่ ${i + 1}`}
              className={image === i ? 'selected' : ''}
              onClick={() => setImage(i)}
            >
              <img src={src} alt={`${boat.name} ภาพที่ ${i + 1}`} />
            </button>
          ))}
        </div>
      </div>
      <div className="detail-layout">
        <div className="detail-copy">
          <section>
            <h2>ช่วงเวลาดี ๆ เริ่มต้นที่นี่</h2>
            <p>{boat.description}</p>
            <div className="amenity-grid">
              {boat.amenities.map((a) => (
                <span key={a}>
                  <Check size={16} />
                  {a}
                </span>
              ))}
            </div>
          </section>
          <section>
            <span className="eyebrow">TASTE THE EVENING</span>
            <h2>
              <Utensils size={22} />
              อาหารและเครื่องดื่ม
            </h2>
            <p>อร่อยกับเมนูที่คัดสรรมาให้ตลอดการเดินทาง</p>
            <ul className="check-list">
              {boat.menu.map((m) => (
                <li key={m}>
                  <Check size={15} />
                  {m}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>สิ่งที่รวมในแพ็กเกจ</h2>
            <ul className="check-list">
              {boat.inclusions.map((m) => (
                <li key={m}>
                  <Check size={15} />
                  {m}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2>
              <MapPin size={22} />
              จุดขึ้นเรือและการเช็กอิน
            </h2>
            <div className="pier-box">
              <MapPin size={28} />
              <div>
                <strong>{boat.pier}</strong>
                <p>{boat.boardingInstructions}</p>
              </div>
            </div>
          </section>
          <section>
            <h2>ก่อนออกเดินทาง</h2>
            <details open>
              <summary>เงื่อนไขการจอง</summary>
              <ul>
                {boat.bookingTerms.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </details>
            <details>
              <summary>การยกเลิกและเปลี่ยนวัน</summary>
              <ul>
                {boat.cancellationTerms.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </details>
          </section>
        </div>
        <aside className="booking-panel">
          <div className="panel-title">
            <span className="eyebrow">SAVE YOUR SEAT</span>
            <h2>ค่ำคืนของคุณ เริ่มที่นี่</h2>
            <p>
              เริ่มต้น <strong>{money(boat.startingPrice)}</strong> / ท่าน
            </p>
          </div>
          <label className="field-label" htmlFor="sailing-date">
            <CalendarDays size={16} />
            วันที่เดินทาง
          </label>
          <input
            className="input"
            id="sailing-date"
            type="date"
            min={minDate()}
            max={endDate(content?.bookingHorizonDays)}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setSelection('');
            }}
          />
          <div className="field-label">เลือกรอบเดินทาง</div>
          {loadingSailings ? (
            <p className="muted">กำลังตรวจสอบที่นั่ง…</p>
          ) : sailingError ? (
            <div className="inline-error">
              {sailingError.message}
              <button
                onClick={() => {
                  void refetch();
                }}
              >
                ลองอีกครั้ง
              </button>
            </div>
          ) : !sailings?.length ? (
            <p className="inline-error">กรุณาเลือกวันตั้งแต่วันนี้ ภายใน {content?.bookingHorizonDays} วัน</p>
          ) : (
            <div className="sailing-options">
              {sailings.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  disabled={s.availableSeats === 0}
                  aria-pressed={sailing?.id === s.id}
                  className={`sailing-option ${sailing?.id === s.id ? 'selected' : ''}`}
                  onClick={() => setSelection(s.id)}
                >
                  <div>
                    <strong>{s.label}</strong>
                    <small>
                      {s.departure}–{s.arrival} น.
                    </small>
                  </div>
                  <div>
                    <strong>{money(s.adultPrice)}</strong>
                    <span className={`availability ${s.status}`}>
                      {statusLabels[s.status]}
                      {s.status === 'limited' ? ` · ${s.availableSeats}` : ''}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
          <label className="field-label">
            <Users size={16} />
            ผู้โดยสาร
          </label>
          <PassengerPicker value={passengers} onChange={setPassengers} />
          {sailing && (
            <div className="rate-note">
              ผู้ใหญ่ {money(sailing.adultPrice)} · เด็ก {money(sailing.childPrice)} · ทารก{' '}
              {money(sailing.infantPrice)}
              <br />
              เหลือ {sailing.availableSeats} ที่นั่ง · นับทารกรวมในจำนวนที่นั่ง
            </div>
          )}
          {quote && sailing && (
            <Summary boatName={boat.name} sailing={sailing} quote={quote} passengers={passengers} />
          )}{' '}
          {!enough && sailing && (
            <p className="inline-error">ที่นั่งไม่พอสำหรับผู้โดยสารทั้งหมด กรุณาเลือกรอบอื่น</p>
          )}
          {enough && sailing ? (
            <Button className="full-width" asChild>
              <Link
                to={`/booking/${boat.id}?date=${date}&sailing=${encodeURIComponent(sailing.id)}`}
              >
                จองประสบการณ์นี้ <ArrowRight size={17} />
              </Link>
            </Button>
          ) : (
            <Button className="full-width" disabled>
              กรุณาเลือกรอบที่ว่าง
            </Button>
          )}
          <p className="panel-footnote">
            <ShieldCheck size={13} />
            Mock booking · ยังไม่มีการเรียกเก็บเงิน
          </p>
        </aside>
      </div>
      {lightbox && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="รูปภาพบรรยากาศ"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setLightbox(false);
          }}
          onClick={() => setLightbox(false)}
        >
          <button autoFocus aria-label="ปิดรูปภาพ" onClick={() => setLightbox(false)}>
            <X />
          </button>
          <img src={boat.images[image]} alt={boat.imageAlt} />
        </div>
      )}
    </div>
  );
}
