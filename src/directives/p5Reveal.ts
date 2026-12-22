import type { Directive } from 'vue';

const observerMap = new WeakMap<HTMLElement, IntersectionObserver>();

export const vP5Reveal: Directive<HTMLElement, string | undefined> = {
  mounted(el, binding) {
    el.setAttribute('data-p5-reveal', binding.value || 'up');

    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !('IntersectionObserver' in window)
    ) {
      el.classList.add('is-revealed');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('is-revealed');
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -36px 0px' },
    );

    observer.observe(el);
    observerMap.set(el, observer);
  },
  unmounted(el) {
    observerMap.get(el)?.disconnect();
    observerMap.delete(el);
  },
};
