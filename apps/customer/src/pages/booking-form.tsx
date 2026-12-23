import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, CakeSlice, Check, LoaderCircle, UserRound } from 'lucide-react';
import { bookingService } from '../services';
import { passengerTotal, quotePrice } from '../services/pricing';
import { useBookingStore } from '../store/booking';
import {
  BackLink,
  ErrorState,
  Loading,
  PassengerPicker,
  Steps,
  Summary,
} from '../components/common';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Checkbox } from '../components/ui/checkbox';
import { defaultDate, money } from '../lib/utils';
const schema = z.object({
  firstName: z.string().trim().min(1, 'กรุณากรอกชื่อ').max(80, 'ชื่อยาวเกินไป'),
  lastName: z.string().trim().min(1, 'กรุณากรอกนามสกุล').max(80, 'นามสกุลยาวเกินไป'),
  email: z.email('กรุณากรอกอีเมลให้ถูกต้อง'),
  phone: z.string().regex(/^\+?[0-9\s-]{9,16}$/, 'กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง'),
  lineId: z.string().max(80),
  cakeMessage: z.string().max(100, 'ข้อความต้องไม่เกิน 100 ตัวอักษร'),
  specialRequests: z.string().max(1000, 'ข้อความต้องไม่เกิน 1,000 ตัวอักษร'),
  terms: z.boolean().refine((v) => v, 'กรุณายอมรับเงื่อนไขก่อนจอง'),
});
type Values = z.infer<typeof schema>;
export function BookingForm() {
  const { boatId = '' } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const client = useQueryClient();
  const date = params.get('date') || defaultDate();
  const sailingId = params.get('sailing');
  const { passengers, setPassengers } = useBookingStore();
  const [cakeEnabled, setCakeEnabled] = useState(false);
  const [cakeCount, setCakeCount] = useState(1);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      lineId: '',
      cakeMessage: '',
      specialRequests: '',
      terms: false,
    },
  });
  const {
    data: boat,
    isPending: boatLoading,
    error: boatError,
  } = useQuery({ queryKey: ['boat', boatId], queryFn: () => bookingService.getBoat(boatId) });
  const {
    data: sailings,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['sailings', boatId, date],
    queryFn: () => bookingService.getSailings(boatId, date),
    refetchInterval: 10_000,
  });
  const sailing = sailings?.find((s) => s.id === sailingId);
  const cakes = cakeEnabled ? cakeCount : 0;
  const cakeError =
    cakeEnabled &&
    (!Number.isInteger(cakeCount) || cakeCount < 1 || cakeCount > passengerTotal(passengers));
  const quote = sailing && !cakeError ? quotePrice(sailing, passengers, cakes) : undefined;
  const mutation = useMutation({
    mutationFn: async (values: Values) => {
      if (!sailing || cakeError) throw new Error('กรุณาตรวจสอบรอบเดินทางและจำนวนเค้ก');
      return bookingService.createBooking({
        sailingId: sailing.id,
        passengers,
        contact: {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          phone: values.phone,
          lineId: values.lineId,
        },
        cakeCount: cakes,
        cakeMessage: cakeEnabled ? values.cakeMessage : '',
        specialRequests: values.specialRequests,
      });
    },
    onSuccess: (booking) => {
      void client.invalidateQueries({ queryKey: ['sailings', boatId, date] });
      void navigate(`/checkout/${booking.id}`);
    },
    onError: () => {
      void refetch();
    },
  });
  if (isPending || boatLoading) return <Loading />;
  if (error || boatError || !sailing || !boat)
    return (
      <ErrorState
        message={error?.message || boatError?.message || 'ไม่พบรอบเดินทาง กรุณาเลือกรอบใหม่'}
      />
    );
  const enough =
    sailing.availableSeats >= passengerTotal(passengers) && sailing.status !== 'closed';
  const field = (
    name: 'firstName' | 'lastName' | 'email' | 'phone' | 'lineId',
    label: string,
    placeholder: string,
    type = 'text',
  ) => (
    <label className="form-field" key={name}>
      <span>
        {label}
        {name !== 'lineId' && <i> *</i>}
      </span>
      <Input
        {...form.register(name)}
        type={type}
        placeholder={placeholder}
        autoComplete={
          name === 'firstName'
            ? 'given-name'
            : name === 'lastName'
              ? 'family-name'
              : name === 'email'
                ? 'email'
                : name === 'phone'
                  ? 'tel'
                  : 'off'
        }
        aria-invalid={!!form.formState.errors[name]}
        aria-describedby={form.formState.errors[name] ? `${name}-error` : undefined}
      />
      {form.formState.errors[name] && (
        <small className="field-error" id={`${name}-error`}>
          {form.formState.errors[name]?.message}
        </small>
      )}
    </label>
  );
  return (
    <div className="container booking-page">
      <BackLink to={`/boats/${boatId}?date=${date}`}>กลับไปเลือกรอบเดินทาง</BackLink>
      <Steps current={1} />
      <div className="page-title">
        <span className="eyebrow">A FEW DETAILS, THEN YOU'RE ABOARD</span>
        <h1>เตรียมตัวสำหรับค่ำคืนพิเศษ</h1>
        <p>กรอกข้อมูลสมมติเพื่อทดลองจอง · ไม่มีการส่งข้อมูลไปยังผู้ให้บริการเรือ</p>
      </div>
      <form
        className="checkout-layout"
        onSubmit={form.handleSubmit((values) => mutation.mutate(values))}
      >
        <div className="form-sections">
          <section className="form-section">
            <h2>
              <span className="section-number">01</span>
              <UserRound size={20} />
              ข้อมูลผู้จอง
            </h2>
            <p>ใช้สำหรับติดต่อและรับรายละเอียดการจอง (จำลอง)</p>
            <div className="form-grid">
              {field('firstName', 'ชื่อ', 'เช่น สมชาย')}
              {field('lastName', 'นามสกุล', 'เช่น ใจดี')}
              {field('email', 'อีเมล', 'you@example.com', 'email')}
              {field('phone', 'เบอร์โทรศัพท์', '0812345678', 'tel')}
              {field('lineId', 'LINE ID (ไม่บังคับ)', '@yourline')}
            </div>
          </section>
          <section className="form-section">
            <h2>
              <span className="section-number">02</span>ผู้ร่วมเดินทาง
            </h2>
            <PassengerPicker value={passengers} onChange={setPassengers} />
            <p className="rate-note">
              ราคาผู้ใหญ่ {money(sailing.adultPrice)} · เด็ก {money(sailing.childPrice)} · ทารก{' '}
              {money(sailing.infantPrice)}
              <br />
              ที่นั่งว่าง {sailing.availableSeats} ที่ · รวมผู้โดยสาร {passengerTotal(passengers)} ท่าน
            </p>
            {!enough && (
              <p className="inline-error">จำนวนผู้โดยสารเกินที่นั่งว่าง กรุณาลดจำนวนหรือกลับไปเลือกรอบใหม่</p>
            )}
          </section>
          <section className="form-section">
            <h2>
              <span className="section-number">03</span>
              <CakeSlice size={20} />
              เติมความพิเศษ
            </h2>
            {sailing.cakeEnabled ? (
              <>
                <label className="cake-option">
                  <Checkbox
                    checked={cakeEnabled}
                    onCheckedChange={(checked) => setCakeEnabled(checked === true)}
                  />
                  <div>
                    <strong>ฉลองวันเกิดบนเรือ</strong>
                    <p>เค้กวันเกิด {money(sailing.cakePrice)} / ชิ้น</p>
                  </div>
                  <CakeSlice className="cake-icon" size={28} />
                </label>
                {cakeEnabled && (
                  <div className="cake-fields">
                    <label className="form-field">
                      <span>จำนวนผู้ที่ฉลองวันเกิด / จำนวนเค้ก</span>
                      <Input
                        aria-label="จำนวนเค้ก"
                        type="number"
                        min={1}
                        max={passengerTotal(passengers)}
                        value={Number.isNaN(cakeCount) ? '' : cakeCount}
                        onChange={(e) => setCakeCount(e.target.valueAsNumber)}
                      />
                      {cakeError && (
                        <small className="field-error">
                          จำนวนเค้กต้องเป็น 1–{passengerTotal(passengers)} ชิ้น ไม่เกินผู้โดยสารทั้งหมด
                        </small>
                      )}
                    </label>
                    <label className="form-field">
                      <span>ชื่อเจ้าของวันเกิด หรือข้อความบนเค้ก</span>
                      <Input
                        {...form.register('cakeMessage')}
                        placeholder="เช่น Happy Birthday คุณเมย์"
                        maxLength={100}
                      />
                    </label>
                  </div>
                )}
              </>
            ) : (
              <p className="muted">รอบนี้ยังไม่มีบริการเค้กวันเกิด</p>
            )}
            <label className="form-field special-request">
              <span>คำขอพิเศษ / ข้อมูลการแพ้อาหาร (ไม่บังคับ)</span>
              <textarea
                className="input"
                {...form.register('specialRequests')}
                rows={4}
                maxLength={1000}
                placeholder="เช่น แพ้ถั่ว ต้องการอาหารมังสวิรัติ หรือโอกาสพิเศษที่อยากให้เราช่วยดูแล"
              />
            </label>
            <p className="rate-note">คำขอพิเศษขึ้นอยู่กับการยืนยันจากผู้ให้บริการ</p>
          </section>
        </div>
        <aside className="checkout-aside">
          <div className="summary-card">
            <img src={boat.images[0]} alt={boat.imageAlt} />
            {quote ? (
              <Summary
                boatName={boat.name}
                sailing={sailing}
                quote={quote}
                passengers={passengers}
                cakeCount={cakes}
              />
            ) : (
              <p className="inline-error">กรุณาตรวจสอบจำนวนเค้กเพื่อคำนวณราคา</p>
            )}
            <div className="summary-card-actions">
              <label className="terms-check">
                <Checkbox
                  checked={form.watch('terms')}
                  onCheckedChange={(v) =>
                    form.setValue('terms', v === true, { shouldValidate: true })
                  }
                />
                <span>
                  ฉันยอมรับ{' '}
                  <Link to="/information/terms" target="_blank">
                    เงื่อนไขการให้บริการ
                  </Link>{' '}
                  และรับทราบว่านี่คือการจองจำลอง
                </span>
              </label>
              {form.formState.errors.terms && (
                <p className="field-error">{form.formState.errors.terms.message}</p>
              )}
              {mutation.error && (
                <p className="inline-error" role="alert">
                  {mutation.error.message}
                </p>
              )}
              <Button
                type="submit"
                className="full-width"
                disabled={mutation.isPending || !enough || cakeError}
              >
                {mutation.isPending ? (
                  <>
                    <LoaderCircle className="spin" size={17} />
                    กำลังสำรองที่นั่ง…
                  </>
                ) : (
                  <>
                    ไปหน้าชำระเงิน <ArrowRight size={17} />
                  </>
                )}
              </Button>
              <p className="panel-footnote">
                <Check size={13} />
                สำรองที่นั่งไว้ 15 นาทีในขั้นตอนถัดไป
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
