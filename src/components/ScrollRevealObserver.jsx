import { useEffect } from 'react';

const REVEAL_SELECTOR = [
  '.delivery-zone-card',
  '.delivery-promise-card',
  '.delivery-schedule-card',
  '.about-story-card',
  '.about-value-card',
  '.events-tier-card',
  '.contact-card',
  '.contact-form-card',
  '.pdp-details-section',
  '.pdp-related-section',
  '.site-footer',
].join(', ');

/**
 * Global ScrollRevealObserver.
 * Automatically observes key page sections and reveals them smoothly
 * as they enter the viewport.
 */
export default function ScrollRevealObserver() {
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );

    const observeAll = () => {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        if (!el.classList.contains('scroll-reveal-item')) {
          el.classList.add('scroll-reveal-item');
          io.observe(el);
        }
      });
    };

    observeAll();

    const mo = new MutationObserver(() => {
      observeAll();
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
