// Shared scroll motion for every page (D-021). The styles live in styles/motion.css.
// - [data-reveal]: fades in when it enters the viewport; siblings are staggered.
// - [data-attention]: plays a short "you can click this" hint each time it enters.
// Content is only hidden here, never in the HTML, so it stays visible without JS
// (crawlers, AI bots, script errors) and for people who prefer reduced motion.
const STAGGER_MS = 90;
const MAX_STAGGER_MS = 450;

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      (entry.target as HTMLElement).dataset.reveal = 'shown';
      revealObserver.unobserve(entry.target);
    }
  });

  // Elements already on screen are left alone, so nothing flashes on load.
  // Every position is read before any style is written, so the browser lays out only once.
  const below = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter(
    (element) => element.getBoundingClientRect().top >= window.innerHeight,
  );
  for (const element of below) {
    const siblings = [...(element.parentElement?.children ?? [])].filter((child) => child.hasAttribute('data-reveal'));
    const delay = Math.min(siblings.indexOf(element) * STAGGER_MS, MAX_STAGGER_MS);
    element.style.setProperty('--motion-delay', `${delay}ms`);
    element.dataset.reveal = 'pending';
    revealObserver.observe(element);
  }

  const attentionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        (entry.target as HTMLElement).dataset.attention = entry.isIntersecting ? 'on' : 'off';
      }
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('[data-attention]').forEach((element) => attentionObserver.observe(element));
}
