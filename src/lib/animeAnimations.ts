import { animate, utils, stagger } from 'animejs';

/**
 * Animate numbers counting up smoothly with Anime.js v4
 */
export function animateCounter(
  element: HTMLElement | null,
  targetValue: number,
  duration = 1000
) {
  if (!element) return;
  const obj = { val: 0 };
  animate(obj, {
    val: targetValue,
    duration,
    ease: 'outExpo',
    onUpdate: () => {
      element.textContent = Math.round(obj.val).toLocaleString();
    }
  });
}

/**
 * Divine particle burst when user prays, joins a cell, or reacts (Anime.js v4)
 */
export function triggerPrayerBurst(originElement: HTMLElement | null) {
  if (!originElement || typeof document === 'undefined') return;

  const rect = originElement.getBoundingClientRect();
  const particleCount = 12;
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.left = `${rect.left + rect.width / 2}px`;
  container.style.top = `${rect.top + rect.height / 2}px`;
  container.style.pointerEvents = 'none';
  container.style.zIndex = '9999';
  document.body.appendChild(container);

  const particles: HTMLElement[] = [];
  const colors = ['#E8B96A', '#1d9bf0', '#10B981', '#F59E0B', '#60A5FA'];

  for (let i = 0; i < particleCount; i++) {
    const p = document.createElement('div');
    p.style.position = 'absolute';
    const size = utils.random(5, 9);
    p.style.width = `${size}px`;
    p.style.height = `${size}px`;
    p.style.borderRadius = '50%';
    p.style.backgroundColor = colors[i % colors.length];
    p.style.boxShadow = `0 0 8px ${colors[i % colors.length]}`;
    container.appendChild(p);
    particles.push(p);
  }

  animate(particles, {
    x: () => utils.random(-50, 50),
    y: () => utils.random(-55, 15),
    scale: [
      { to: 1.4, duration: 250, ease: 'outBack' },
      { to: 0, duration: 400, delay: 100, ease: 'inQuad' }
    ],
    opacity: [
      { to: 1, duration: 150 },
      { to: 0, duration: 400, delay: 150 }
    ],
    duration: 750,
    ease: 'outCubic',
    onComplete: () => {
      container.remove();
    }
  });
}

/**
 * Smooth scripture highlighter sweep animation using Anime.js v4
 */
export function animateVerseHighlight(element: HTMLElement | null) {
  if (!element) return;
  animate(element, {
    scale: [0.985, 1],
    opacity: [0.7, 1],
    duration: 350,
    ease: 'outQuad'
  });
}

/**
 * Breathing glow animation for Faith Companion / featured cards
 */
export function animateBreathingGlow(element: HTMLElement | null) {
  if (!element) return;
  animate(element, {
    boxShadow: [
      '0 0 0px rgba(29, 155, 240, 0)',
      '0 0 24px rgba(29, 155, 240, 0.35)',
      '0 0 0px rgba(29, 155, 240, 0)'
    ],
    loop: true,
    duration: 3000,
    ease: 'inOutSine'
  });
}

/**
 * Staggered entrance for list of elements (e.g. feed items, bible chapters)
 */
export function animateStaggerIn(elements: HTMLElement[] | NodeListOf<Element>, delay = 40) {
  if (!elements || elements.length === 0) return;
  animate(elements, {
    y: [15, 0],
    opacity: [0, 1],
    delay: stagger(delay),
    duration: 400,
    ease: 'outCubic'
  });
}
