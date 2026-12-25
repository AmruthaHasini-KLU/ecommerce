import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { ScrollProgress } from '../components/layout/ScrollProgress';
import { BackToTop } from '../components/common/BackToTop';
import { useThrottle } from '../hooks/useThrottle';

/**
 * MainLayout coordinates throttled scroll-based UI operations (250ms):
 * - Top reading progress bar
 * - Sticky navbar elevation shadow
 * - Back-to-top button visibility
 */
export function MainLayout() {
  const { scrollY, progress } = useThrottle(250);

  return (
    <>
      <ScrollProgress progress={progress} />
      <Navbar isScrolled={scrollY > 12} />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      <BackToTop visible={scrollY > 360} />
    </>
  );
}
