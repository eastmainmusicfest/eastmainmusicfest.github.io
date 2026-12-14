/**
 * Reliable, header-aware section scrolling for both desktop and iOS WebKit
 * (Safari & iOS Chrome).
 *
 * Computes the exact document Y offset manually rather than relying on
 * `Element.scrollIntoView`, avoiding iOS WebKit bugs with sticky headers,
 * `scroll-margin-top`, and layout reflows when closing the mobile drawer.
 */
export function scrollToSection(sectionId, { behavior } = {}) {
  const target = document.getElementById(sectionId);
  if (!target) return false;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const resolvedBehavior = behavior ?? (prefersReducedMotion ? 'auto' : 'smooth');

  const header = document.querySelector('header');
  const headerHeight = header ? header.getBoundingClientRect().height : 72;
  const targetTop = Math.max(
    0,
    Math.round(target.getBoundingClientRect().top + window.scrollY - headerHeight)
  );

  window.scrollTo({ top: targetTop, behavior: resolvedBehavior });
  return true;
}

/**
 * Waits for React to commit and paint pending UI updates (such as closing
 * the mobile navigation drawer or mounting a new route) before scrolling.
 */
export function scheduleScrollToSection(sectionId, { delayMs = 0, behavior } = {}) {
  let raf1 = 0;
  let raf2 = 0;
  let timer = 0;

  const run = () => {
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        scrollToSection(sectionId, { behavior });
      });
    });
  };

  if (delayMs > 0) {
    timer = window.setTimeout(run, delayMs);
  } else {
    run();
  }

  return () => {
    if (timer) window.clearTimeout(timer);
    if (raf1) window.cancelAnimationFrame(raf1);
    if (raf2) window.cancelAnimationFrame(raf2);
  };
}
