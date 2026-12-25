import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap } from 'lucide-react';
import { ProductGrid } from './ProductGrid';

function getTimeParts(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export function FlashDealBanner({ products = [], loading = false }) {
  const [remainingSeconds, setRemainingSeconds] = useState(4 * 3600 + 28 * 60 + 45);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const { hours, minutes, seconds } = getTimeParts(remainingSeconds);

  return (
    <section className="page-section">
      <div className="container">
        <div className="flash-shelf">
          <div className="shelf-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Zap size={22} color="#CC0C39" fill="#CC0C39" />
                <h2 className="shelf-title">Deals of the Day</h2>
              </div>
              <div className="countdown-group" aria-label="Time left in flash sale">
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, marginRight: 2 }}>
                  Ends in
                </span>
                <span className="countdown-pill">{hours}h</span>
                <span className="countdown-pill">{minutes}m</span>
                <span className="countdown-pill">{seconds}s</span>
              </div>
            </div>

            <Link to="/products?deal=true" className="btn btn-primary btn-sm">
              VIEW ALL <ArrowRight size={14} />
            </Link>
          </div>

          <ProductGrid products={products} loading={loading} skeletonCount={4} />
        </div>
      </div>
    </section>
  );
}
