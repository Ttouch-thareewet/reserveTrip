import { ArrowUpRight, Clock3, MapPin, Star, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CatalogBoat } from '../../../../packages/shared/src';
import { money } from '../lib/utils';
export function BoatCard({ boat, date }: { boat: CatalogBoat; date?: string }) {
  return (
    <article className="boat-card">
      <Link to={`/boats/${boat.id}${date ? `?date=${date}` : ''}`} className="boat-photo">
        <img src={boat.images[0]} alt={boat.imageAlt} loading="lazy" />
        {boat.badge && <span className="boat-badge">{boat.badge}</span>}
        <span className="photo-index">
          {boat.category === 'sunset'
            ? 'SUNSET CRUISE'
            : boat.category === 'private'
              ? 'BOUTIQUE CRUISE'
              : 'DINNER CRUISE'}
        </span>
      </Link>
      <div className="boat-body">
        <div className="boat-card-top">
          <span className="boat-category">{boat.subtitle}</span>
          <span className="rating">
            <Star size={12} fill="currentColor" />
            {boat.rating.toFixed(1)} <small>({boat.reviewCount})</small>
          </span>
        </div>
        <Link className="boat-title-link" to={`/boats/${boat.id}${date ? `?date=${date}` : ''}`}>
          <h3>{boat.name}</h3>
        </Link>
        <p className="boat-location">
          <MapPin size={14} />
          {boat.pier}
        </p>
        <div className="boat-features">
          <span>
            <Utensils size={13} />
            {boat.amenities[0]}
          </span>
          <span>
            <Clock3 size={13} />
            {boat.durationMinutes / 60} ชั่วโมง
          </span>
        </div>
        <div className="boat-card-bottom">
          <div>
            <small>เริ่มต้น / ท่าน</small>
            <strong>{money(boat.startingPrice)}</strong>
            <span> รวมภาษีแล้ว</span>
          </div>
          <Link
            to={`/boats/${boat.id}${date ? `?date=${date}` : ''}`}
            className="card-arrow"
            aria-label={`ดูรายละเอียด ${boat.name}`}
          >
            <ArrowUpRight size={21} />
          </Link>
        </div>
      </div>
    </article>
  );
}
