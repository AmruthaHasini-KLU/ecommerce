import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  RotateCcw,
  ShieldCheck,
  Truck,
  Zap,
} from 'lucide-react';
import { CATEGORIES, HERO_SLIDES } from '../data/categories';
import { useProducts } from '../hooks/useProducts';
import { calculateDiscountPercent, handleImageError } from '../utils/formatters';
import { ProductGrid } from '../components/product/ProductGrid';
import { FlashDealBanner } from '../components/product/FlashDealBanner';

export default function HomePage() {
  const { products, isLoadingProducts } = useProducts();
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const flashDeals = useMemo(
    () => products.filter((p) => p.flashDeal).slice(0, 4),
    [products]
  );

  const featuredProducts = useMemo(
    () => products.filter((p) => p.featured).slice(0, 8),
    [products]
  );

  const trendingProducts = useMemo(
    () => products.filter((p) => p.trending).slice(0, 4),
    [products]
  );

  // Amazon-style 4-column Quad Merchandising Boxes
  const quadBoxes = useMemo(() => {
    const byCat = (cat) => products.filter((p) => p.category === cat).slice(0, 4);
    return [
      {
        title: 'Upgrade your desk setup',
        link: '/products?category=Electronics',
        linkLabel: 'Shop all electronics',
        items: byCat('Electronics'),
      },
      {
        title: 'Top hits in Audio & ANC',
        link: '/products?category=Audio',
        linkLabel: 'See audio deals',
        items: [...byCat('Audio'), ...byCat('Sports')].slice(0, 4),
      },
      {
        title: 'Home, Kitchen & Comfort',
        link: '/products?category=Home',
        linkLabel: 'Explore home picks',
        items: byCat('Home'),
      },
      {
        title: 'Best sellers in Style & Carry',
        link: '/products?category=Accessories',
        linkLabel: 'View watches & bags',
        items: [...byCat('Accessories'), ...byCat('Fashion')].slice(0, 4),
      },
    ];
  }, [products]);

  const slide = HERO_SLIDES[activeSlide];

  return (
    <div>
      {/* Flipkart-style Visual Category Strip */}
      <div className="visual-cat-strip">
        <div className="container visual-cat-grid">
          <Link to="/products?deal=true" className="visual-cat-item">
            <div
              className="visual-cat-thumb"
              style={{
                background: 'linear-gradient(135deg, #FF9900, #FB641B)',
                display: 'grid',
                placeItems: 'center',
                color: '#FFFFFF',
              }}
            >
              <Zap size={28} fill="#FFFFFF" />
            </div>
            <strong>Top Offers</strong>
            <span>Live Now</span>
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to={`/products?category=${encodeURIComponent(cat.id)}`}
              className="visual-cat-item"
            >
              <div className="visual-cat-thumb">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  onError={(e) => handleImageError(e, cat.name, cat.id)}
                />
              </div>
              <strong>{cat.name}</strong>
              <span>{cat.offer}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Hero Banner Carousel */}
      <section className="hero-banner-wrap">
        <div className="container">
          <div className="hero-carousel" style={{ background: slide.gradient }}>
            <div className="hero-slide">
              <div>
                <div className="hero-eyebrow">{slide.eyebrow}</div>
                <h1 className="hero-title">{slide.title}</h1>
                <p className="hero-subtitle">{slide.subtitle}</p>
                <div className="hero-price-pill">{slide.priceTag}</div>
                <div className="hero-actions">
                  <Link to={slide.ctaLink} className="btn btn-amber btn-lg">
                    {slide.ctaLabel} <ArrowRight size={17} />
                  </Link>
                  <Link
                    to={slide.secondaryLink}
                    className="btn btn-lg"
                    style={{
                      background: 'rgba(255,255,255,0.14)',
                      color: '#ffffff',
                      border: '1px solid rgba(255,255,255,0.32)',
                    }}
                  >
                    {slide.secondaryLabel}
                  </Link>
                </div>
              </div>

              <div className="hero-media">
                <img
                  src={slide.image}
                  alt={slide.title}
                  onError={(e) => handleImageError(e, slide.title, 'Electronics')}
                />
              </div>
            </div>

            <button
              type="button"
              className="hero-arrow prev"
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              aria-label="Previous banner"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              className="hero-arrow next"
              onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Next banner"
            >
              <ChevronRight size={24} />
            </button>

            <div className="hero-dots" role="tablist" aria-label="Banner slides">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={`hero-dot ${idx === activeSlide ? 'active' : ''}`}
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  aria-selected={idx === activeSlide}
                  role="tab"
                />
              ))}
            </div>
          </div>

          {/* Bank Offers & Trust Strip */}
          <div className="bank-offer-strip">
            <div className="bank-offer-card">
              <div className="bank-icon"><CreditCard size={19} /></div>
              <div>
                <strong>10% Instant Bank Discount</strong>
                <span>HDFC, ICICI &amp; SBI Credit Cards</span>
              </div>
            </div>
            <div className="bank-offer-card">
              <div className="bank-icon" style={{ background: '#ECFDF5', color: '#16A34A' }}>
                <Truck size={19} />
              </div>
              <div>
                <strong>Free Next-Day Delivery</strong>
                <span>On all orders above ₹499</span>
              </div>
            </div>
            <div className="bank-offer-card">
              <div className="bank-icon" style={{ background: '#EFF6FF', color: '#2874F0' }}>
                <ShieldCheck size={19} />
              </div>
              <div>
                <strong>Kartora Assured Quality</strong>
                <span>100% genuine &amp; verified brands</span>
              </div>
            </div>
            <div className="bank-offer-card">
              <div className="bank-icon" style={{ background: '#FEF2F2', color: '#DC2626' }}>
                <RotateCcw size={19} />
              </div>
              <div>
                <strong>7-Day Easy Replacement</strong>
                <span>Pay on Delivery available</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Amazon-Style 4-Column Quad Merchandising Grid */}
      <section className="page-section">
        <div className="container">
          <div className="quad-grid">
            {quadBoxes.map((box) => (
              <div key={box.title} className="quad-card">
                <h3>{box.title}</h3>
                <div className="quad-items">
                  {box.items.map((item) => {
                    const disc = calculateDiscountPercent(item.price, item.originalPrice);
                    return (
                      <Link
                        key={item.id}
                        to={`/products/${item.id}`}
                        className="quad-item"
                      >
                        <div className="quad-item-img">
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            onError={(e) => handleImageError(e, item.name, item.category)}
                          />
                        </div>
                        <span>{item.name}</span>
                        <strong>{disc > 0 ? `Up to ${disc}% off` : item.brand}</strong>
                      </Link>
                    );
                  })}
                </div>
                <Link to={box.link} className="quad-link">
                  {box.linkLabel} <ArrowRight size={13} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flash Deals of the Day */}
      <FlashDealBanner products={flashDeals} loading={isLoadingProducts} />

      {/* Featured Best Sellers */}
      <section className="page-section">
        <div className="container">
          <div className="shelf-card">
            <div className="shelf-header">
              <div>
                <h2 className="shelf-title">Best Sellers on Kartora</h2>
                <p className="shelf-subtitle">Top-rated picks loved by lakhs of shoppers across India</p>
              </div>
              <Link to="/products" className="btn btn-primary btn-sm">
                VIEW ALL <ArrowRight size={14} />
              </Link>
            </div>
            <ProductGrid products={featuredProducts} loading={isLoadingProducts} skeletonCount={4} />
          </div>
        </div>
      </section>

      {/* Festive Coupon & Promo Split */}
      <section className="page-section">
        <div className="container">
          <div className="promo-split">
            <div
              className="promo-card"
              style={{ background: 'linear-gradient(125deg, #131921 0%, #1E3A8A 100%)' }}
            >
              <span className="badge" style={{ background: '#FF9900', color: '#131921' }}>
                COUPON · KARTORA20
              </span>
              <h3>Flat 20% Off Orders Above ₹5,000</h3>
              <p>Apply code KARTORA20 in your cart on laptops, monitors, headphones &amp; home gear.</p>
              <Link to="/products?category=Electronics" className="btn btn-amber btn-md" style={{ marginTop: 6 }}>
                Shop Now <ArrowRight size={15} />
              </Link>
            </div>

            <div
              className="promo-card"
              style={{ background: 'linear-gradient(125deg, #431407 0%, #EA580C 100%)' }}
            >
              <span className="badge" style={{ background: '#FFFFFF', color: '#C2410C' }}>
                WELCOME OFFER · WELCOME500
              </span>
              <h3>Flat ₹500 Off Your First Order</h3>
              <p>Valid on cart value ₹2,500 &amp; above across Fashion, Fitness, Watches &amp; Audio.</p>
              <Link to="/products?category=Fashion" className="btn btn-dark btn-md" style={{ marginTop: 6 }}>
                Explore Fashion <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Right Now */}
      <section className="page-section">
        <div className="container">
          <div className="shelf-card">
            <div className="shelf-header">
              <div>
                <h2 className="shelf-title">Trending Right Now</h2>
                <p className="shelf-subtitle">Most bought items in the last 24 hours</p>
              </div>
              <Link to="/products?sort=popular" className="btn btn-primary btn-sm">
                SEE MORE <ArrowRight size={14} />
              </Link>
            </div>
            <ProductGrid products={trendingProducts} loading={isLoadingProducts} skeletonCount={4} />
          </div>
        </div>
      </section>
    </div>
  );
}
