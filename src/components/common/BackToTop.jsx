import { ArrowUp } from 'lucide-react';

/**
 * Visibility is driven by a throttled window scroll hook (250ms)
 * passed down from MainLayout.
 */
export function BackToTop({ visible }) {
  if (!visible) return null;

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      className="back-to-top-btn"
      onClick={handleScrollTop}
      aria-label="Back to top"
      title="Back to top"
    >
      <ArrowUp size={20} />
    </button>
  );
}
