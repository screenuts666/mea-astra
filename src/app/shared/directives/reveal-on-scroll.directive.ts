import { AfterViewInit, Directive, ElementRef, Input, OnDestroy, inject } from '@angular/core';

export type RevealVariant = 'fade-up' | 'fade' | 'image' | 'slide-left' | 'slide-right';

/**
 * Adds delicate editorial scroll-reveal animation (`ma-reveal` -> `is-revealed`)
 * properly wired to Ionic's `<ion-content>` Shadow DOM scroll container so
 * elements genuinely animate only when scrolled into view.
 */
@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealOnScrollDirective implements AfterViewInit, OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>);

  @Input() revealDelay = 0;
  @Input() revealVariant: RevealVariant = 'fade-up';

  private observer: IntersectionObserver | null = null;
  private scrollTarget: HTMLElement | Window | null = null;
  private scrollHandler: (() => void) | null = null;
  private raf1: number | null = null;
  private raf2: number | null = null;
  private destroyed = false;

  ngAfterViewInit(): void {
    const node = this.el.nativeElement;
    node.classList.add('ma-reveal', `ma-reveal--${this.revealVariant}`);
    if (this.revealDelay > 0) {
      node.style.transitionDelay = `${this.revealDelay}ms`;
      const img = node.querySelector('img');
      if (img && this.revealVariant === 'image') {
        img.style.transitionDelay = `${this.revealDelay}ms`;
      }
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion || typeof window === 'undefined') {
      node.classList.add('is-revealed');
      return;
    }

    // Paint two frames at opacity:0 so CSS transitions fire smoothly even near the top fold
    this.raf1 = requestAnimationFrame(() => {
      this.raf2 = requestAnimationFrame(() => {
        if (!this.destroyed) {
          void this.attachScrollObserver(node);
        }
      });
    });
  }

  private async attachScrollObserver(node: HTMLElement): Promise<void> {
    let scrollEl: HTMLElement | null = null;
    const ionContent = node.closest('ion-content') as
      | (HTMLElement & { getScrollElement?: () => Promise<HTMLElement> })
      | null;

    if (ionContent && typeof ionContent.getScrollElement === 'function') {
      try {
        scrollEl = await ionContent.getScrollElement();
      } catch {
        scrollEl = null;
      }
    }

    if (this.destroyed) return;

    const revealNow = () => {
      node.classList.add('is-revealed');
      this.cleanupListeners();
    };

    const isInViewport = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return false;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      return rect.top < vh * 0.94 && rect.bottom > 0;
    };

    if (typeof IntersectionObserver !== 'undefined') {
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting || entry.intersectionRatio > 0) {
              revealNow();
              break;
            }
          }
        },
        {
          root: scrollEl ?? null,
          threshold: 0.06,
          rootMargin: '0px 0px -6% 0px',
        },
      );
      this.observer.observe(node);
    }

    this.scrollTarget = scrollEl ?? window;
    this.scrollHandler = () => {
      if (isInViewport()) {
        revealNow();
      }
    };
    this.scrollTarget.addEventListener('scroll', this.scrollHandler, { passive: true });

    // Trigger immediately if already inside initial viewport (without any fake timer)
    if (isInViewport()) {
      revealNow();
    }
  }

  private cleanupListeners(): void {
    this.observer?.disconnect();
    this.observer = null;
    if (this.scrollTarget && this.scrollHandler) {
      this.scrollTarget.removeEventListener('scroll', this.scrollHandler);
    }
    this.scrollTarget = null;
    this.scrollHandler = null;
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.raf1 !== null) cancelAnimationFrame(this.raf1);
    if (this.raf2 !== null) cancelAnimationFrame(this.raf2);
    this.cleanupListeners();
  }
}
