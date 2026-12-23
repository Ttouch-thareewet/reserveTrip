import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Clock3, Mail, MessageCircle, Phone } from 'lucide-react';
import { useContent, ErrorState, Loading } from '../components/common';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { bookingService } from '../services';
export function Information() {
  const { section } = useParams();
  const { data, isPending, error } = useContent();
  if (isPending) return <Loading />;
  if (!data || error) return <ErrorState message={error?.message} />;
  if (!['contact', 'faq', 'terms'].includes(section || '')) return <NotFound />;
  const title =
    section === 'contact'
      ? 'ทุกคำถาม เราพร้อมดูแลคุณ'
      : section === 'faq'
        ? 'คำถามที่พบบ่อย'
        : 'เงื่อนไขการให้บริการ';
  return (
    <section className="container information-page">
      <div className="page-title">
        <span className="eyebrow">ALWAYS HAPPY TO HELP</span>
        <h1>{title}</h1>
        <p>ข้อมูลทั้งหมดในหน้านี้เป็นตัวอย่างสำหรับ Frontend Prototype</p>
      </div>
      {section === 'faq' ? (
        <div className="faq-list">
          {data.faqs.map((f) => (
            <details key={f.id}>
              <summary>{f.question}</summary>
              <p>{f.answer}</p>
            </details>
          ))}
        </div>
      ) : section === 'terms' ? (
        <div className="prose-card">
          {data.terms.map((t, i) => (
            <p key={t}>
              {i + 1}. {t}
            </p>
          ))}
        </div>
      ) : (
        <>
          <div className="contact-grid">
            <div>
              <Phone />
              <h3>โทรหาเรา</h3>
              <p>{data.contact.phone}</p>
              <small>หมายเลขตัวอย่าง</small>
            </div>
            <div>
              <MessageCircle />
              <h3>คุยผ่าน LINE</h3>
              <p>{data.contact.line}</p>
              <small>บัญชีตัวอย่าง</small>
            </div>
            <div>
              <Mail />
              <h3>ส่งอีเมล</h3>
              <p>{data.contact.email}</p>
              <small>อีเมลตัวอย่าง</small>
            </div>
          </div>
          <p className="contact-hours">
            <Clock3 size={17} />
            {data.contact.hours}
          </p>
          <Button variant="outline" asChild>
            <Link to="/information/faq">
              อ่านคำถามที่พบบ่อย <ArrowRight size={16} />
            </Link>
          </Button>
        </>
      )}
    </section>
  );
}
export function MyBooking() {
  const [reference, setReference] = useState('');
  const [email, setEmail] = useState('');
  const navigate = useNavigate();
  const lookup = useMutation({
    mutationFn: () => bookingService.findBooking(reference, email),
    onSuccess: (b) => {
      void navigate(b.status === 'held' ? `/checkout/${b.id}` : `/confirmation/${b.id}`);
    },
  });
  return (
    <section className="container information-page">
      <div className="page-title">
        <span className="eyebrow">YOUR NEXT BEAUTIFUL MOMENT</span>
        <h1>ตรวจสอบการจองของฉัน</h1>
        <p>ค้นหาการจองจำลองที่ทำไว้บนเบราว์เซอร์นี้</p>
      </div>
      <form
        className="lookup-form form-section"
        onSubmit={(e) => {
          e.preventDefault();
          lookup.mutate();
        }}
      >
        <label className="form-field">
          <span>Booking Reference</span>
          <Input
            required
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="YB-XXXXXX-XXXXXXXX"
          />
        </label>
        <label className="form-field">
          <span>อีเมลที่ใช้จอง</span>
          <Input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </label>
        {lookup.error && (
          <p className="inline-error" role="alert">
            {lookup.error.message}
          </p>
        )}
        <Button className="full-width" disabled={lookup.isPending}>
          {lookup.isPending ? 'กำลังค้นหา…' : 'ค้นหาการจอง'}
          <ArrowRight size={16} />
        </Button>
      </form>
    </section>
  );
}
export function NotFound() {
  return (
    <div className="container empty-state">
      <span className="eyebrow">A SMALL DETOUR</span>
      <h1>ดูเหมือนจะออกนอกเส้นทางนิดหน่อย</h1>
      <p>ไม่พบหน้าที่ต้องการ มาเริ่มต้นการเดินทางใหม่กัน</p>
      <Button asChild>
        <Link to="/">
          กลับหน้าแรก <ArrowRight size={16} />
        </Link>
      </Button>
    </div>
  );
}
