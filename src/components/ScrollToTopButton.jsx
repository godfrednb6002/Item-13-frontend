import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Desktop ScrollToTopButton.
 * Appears in the bottom-left corner once the user scrolls down,
 * and is hidden on mobile viewports (where MobileBottomTabs handles scroll-to-top).
 */
export default function ScrollToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`desktop-scroll-top-btn ${visible ? 'is-visible' : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      title="Back to top"
    >
      <ArrowUp size={18} />
    </button>
  );
}
