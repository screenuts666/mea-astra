import { AfterViewInit, Directive, ElementRef, Input, OnDestroy, inject } from '@angular/core';

/**
 * Adds delicate editorial scroll-reveal animation (`ma-reveal` -> `is-revealed`)
 * using `IntersectionObserver` with a safe fallback timer and `prefers-reduced-motion` support.
 */
@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealOnScrollDirective implements AfterViewInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);

  @Input() revealDelay = 0;

  private observer: IntersectionObserver | null = null;
  private fallbackTimer: ReturnType<typeof setTimeout> | null = null;

  ngAfterViewInit(): void {
    const node = this.el.nativeElement;
    node.classList.add('ma-reveal');
    if (this.revealDelay > 0) {
      node.style.transitionDelay = `${this.revealDelay}ms`;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      node.classList.add('is-revealed');
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            node.classList.add('is-revealed');
            this.observer?.disconnect();
            this.observer = null;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    this.observer.observe(node);

    // Ensure elements inside Ionic scroll viewports never stay hidden if observer lags
    this.fallbackTimer = setTimeout(() => {
      node.classList.add('is-revealed');
    }, 950 + this.revealDelay);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
    }
  }
}
