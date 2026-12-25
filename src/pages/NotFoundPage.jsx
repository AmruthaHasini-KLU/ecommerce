import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';

export default function NotFoundPage() {
  return (
    <section className="page-section">
      <div className="container">
        <EmptyState
          icon={Compass}
          title="404 — Page Not Found"
          description="We couldn't find the route you requested. Head back to the storefront or browse our product catalog."
          action={
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <Link to="/" className="btn btn-primary btn-md">Go Home</Link>
              <Link to="/products" className="btn btn-outline btn-md">Browse Products</Link>
            </div>
          }
        />
      </div>
    </section>
  );
}
