import { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck2,
  ChevronDown,
  MoveUpRight,
  ShieldCheck,
  Sparkles,
  Star,
  Waves,
} from 'lucide-react';
import { bookingService } from '../services';
import { useContent, ErrorState, Loading } from '../components/common';
import { BoatCard } from '../components/boat-card';
import { SearchBar } from '../components/search-bar';
import { Button } from '../components/ui/button';
export function Home() {
  const { data: content, isPending, error } = useContent();
  const {
    data: boats,
    error: boatError,
    refetch,
  } = useQuery({ queryKey: ['boats'], queryFn: () => bookingService.getBoats() });
  const { data: promotions } = useQuery({
    queryKey: ['promotions'],
    queryFn: () => bookingService.getPromotions(),
  });
  const { hash } = useLocation();
  useEffect(() => {
    if (hash && content)
      requestAnimationFrame(() =>
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }),
      );
  }, [hash, content]);
  if (isPending) return <Loading />;
  if (error || !content) return <ErrorState message={error?.message} />;
  const featured = content.featuredBoatIds.flatMap((id) =>
    boats?.find((b) => b.id === id) ? [boats.find((b) => b.id === id)!] : [],
  );
  return (
    <>
      <section className="hero">
        <img
          className="hero-image"
          src={content.hero.image}
          alt={content.hero.imageAlt}
          fetchPriority="high"
        />
        <div className="hero-shade" />
        <div className="container hero-content">
          <div className="hero-eyebrow">
            <span />
            {content.hero.eyebrow}
          </div>
          <h1>
            {content.hero.title[0]}
            <br />
            <span>{content.hero.title[1]}</span>
          </h1>
          <p className="hero-description">{content.hero.description}</p>
          <Button asChild variant="gold">
            <Link to="/boats">
              ค้นพบเรือที่ใช่สำหรับคุณ <ArrowUpRight size={18} />
            </Link>
          </Button>
          <div className="hero-trust">
            <div className="trust-stars">
              {Array.from({ length: 5 }, (_, i) => (
                <Star size={12} fill="currentColor" key={i} />
              ))}
            </div>
            <span>ทุกการเดินทาง เริ่มต้นด้วยความประทับใจ</span>
          </div>
        </div>
        <div className="hero-side-note">CHAOPHRAYA RIVER · BANGKOK, THAILAND</div>
        <Link to="/#discover" className="hero-scroll" aria-label="ดูประสบการณ์ที่แนะนำ">
          <span>SCROLL TO EXPLORE</span>
          <ChevronDown size={16} />
        </Link>
        <div className="hero-caption">
          <span className="caption-number">01</span>
          <div>
            THE CITY. THE RIVER. YOUR MOMENT.
            <br />
            <small>อีกมุมหนึ่งของกรุงเทพฯ ที่รอให้คุณค้นพบ</small>
          </div>
        </div>
      </section>
      <div className="container search-wrap">
        <SearchBar />
      </div>
      <section className="benefits container">
        <div>
          <ShieldCheck />
          <span>
            <strong>จองง่าย มั่นใจได้</strong>
            <small>ราคาโปร่งใส ไม่มีค่าใช้จ่ายแอบแฝง</small>
          </span>
        </div>
        <div>
          <BadgeCheck />
          <span>
            <strong>คัดสรรเรือคุณภาพ</strong>
            <small>เลือกประสบการณ์ที่ดีที่สุดให้คุณ</small>
          </span>
        </div>
        <div>
          <CalendarCheck2 />
          <span>
            <strong>ยืนยันการจองทันที</strong>
            <small>พร้อมออกเดินทางอย่างสบายใจ</small>
          </span>
        </div>
        <div>
          <Sparkles />
          <span>
            <strong>ทุกโอกาสก็พิเศษได้</strong>
            <small>ดินเนอร์ เดตไนต์ หรือฉลองกับคนสำคัญ</small>
          </span>
        </div>
      </section>
      <section className="section container" id="discover">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              <span className="tiny-line" />
              CURATED FOR YOUR EVENING
            </span>
            <h2>
              เรือที่ใช่ สำหรับค่ำคืนของคุณ<span className="gold-period">.</span>
            </h2>
            <p>คัดสรรดินเนอร์ครูซยอดนิยม ให้ทุกช่วงเวลาบนสายน้ำพิเศษกว่าที่เคย</p>
          </div>
          <Link className="text-link" to="/boats">
            ดูเรือทั้งหมด <ArrowRight size={17} />
          </Link>
        </div>
        {boatError ? (
          <ErrorState
            message={boatError.message}
            retry={() => {
              void refetch();
            }}
          />
        ) : !boats ? (
          <Loading />
        ) : (
          <div className="boat-grid">
            {featured.map((boat) => (
              <BoatCard key={boat.id} boat={boat} />
            ))}
          </div>
        )}
        <div className="curation-note">
          <Waves size={17} />
          <span>ดินเนอร์อร่อย วิวสวย และความทรงจำดี ๆ — ทั้งหมดนี้อยู่บนเรือลำเดียว</span>
        </div>
      </section>
      <section className="moments-section" id="promotions">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <span className="tiny-line" />
                MAKE IT A LITTLE MORE SPECIAL
              </span>
              <h2>เติมความพิเศษให้การเดินทาง</h2>
              <p>ไม่ว่าจะโอกาสไหน ก็มีประสบการณ์ที่รอให้คุณมาค้นพบ</p>
            </div>
            <Sparkles className="section-sparkle" size={34} strokeWidth={1} />
          </div>
          <div className="promotion-grid">
            {promotions?.map((p) => (
              <Link
                key={p.id}
                className="promotion-card"
                to={`/boats?boatIds=${p.boatIds.join(',')}`}
              >
                <img src={p.image} alt={p.title.replace('\n', ' ')} loading="lazy" />
                <div className="promotion-overlay" />
                <div className="promotion-content">
                  <span>{p.eyebrow}</span>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <strong>
                    {p.cta}
                    <MoveUpRight size={17} />
                  </strong>
                </div>
                <span className="promotion-circle">
                  <ArrowUpRight size={22} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="story-section container">
        <div className="story-illustration">
          <Waves strokeWidth={0.8} size={70} />
          <span>
            better together,
            <br />
            <em>on the river.</em>
          </span>
          <div className="story-seal">
            <Star size={16} /> LITTLE MOMENTS, BIG MEMORIES
          </div>
        </div>
        <div className="story-copy">
          <span className="eyebrow">MORE THAN JUST A DINNER</span>
          <h2>
            บางความทรงจำ
            <br />
            สวยงามกว่า…เมื่ออยู่บนสายน้ำ
          </h2>
          <p>
            มื้ออร่อยกับครอบครัว เดตแรกที่น่าประทับใจ หรือวันเกิดของคนสำคัญ
            <br />
            เราเชื่อว่าค่ำคืนธรรมดากลายเป็นช่วงเวลาพิเศษได้
            <br />
            เพียงเลือกเรือลำที่ใช่ แล้วปล่อยให้สายน้ำดูแลที่เหลือ
          </p>
          <Link className="text-link" to="/boats">
            เริ่มต้นความทรงจำของคุณ <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
