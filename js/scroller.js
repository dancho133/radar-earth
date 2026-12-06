/**
 * radar. — Natural document scroll tracker with frame-rate-independent
 * exponential damping (MathUtils.damp), live reduced-motion listener,
 * and synchronized brand typography reveal.
 */

import Lenis from '../assets/vendor/lenis.module.js';
import { clamp, damp, smoothstep, RADAR_BOUNDS } from './math-utils.js';

export class RadarScroller {
  constructor(scene, brandElement, options = {}) {
    this.scene = scene;
    this.brandElement = brandElement;

    this.currentProgress = 0;
    this.targetProgress = 0;

    // Telemetry display elements
    this.telemetryAlt = document.getElementById('telemetry-alt');
    this.telemetryPhase = document.getElementById('telemetry-phase');
    this.railIndicator = document.getElementById('rail-indicator');
    this.railPhaseLabel = document.getElementById('rail-phase-label');

    // Track live prefers-reduced-motion media query
    this.mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.prefersReducedMotion = this.mediaQuery.matches;

    // Single unified Lenis smooth scroll engine
    this.lenis = options.lenis || null;
    if (!this.lenis) {
      this.initLenis();
    }

    this.onScroll = this.handleScroll.bind(this);
    this.onMotionChange = (e) => {
      this.prefersReducedMotion = e.matches;
      this.scene.setPrefersReducedMotion(e.matches);
      if (this.lenis) {
        if (e.matches) this.lenis.stop();
        else this.lenis.start();
      }
      this.forceSync();
    };

    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.mediaQuery.addEventListener('change', this.onMotionChange);

    this.handleScroll();
    this.forceSync();
  }

  initLenis() {
    try {
      if (typeof window !== 'undefined' && typeof Lenis === 'function') {
        this.lenis = new Lenis({
          duration: 1.25,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
          wheelMultiplier: 1.0,
          touchMultiplier: 1.2,
          infinite: false
        });

        this.lenis.on('scroll', (e) => {
          if (e && typeof e.progress === 'number') {
            this.targetProgress = clamp(e.progress, 0, 1);
          }
        });
      }
    } catch (err) {
      console.warn('Lenis initialization deferred to fallback:', err);
      this.lenis = null;
    }
  }

  handleScroll() {
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    this.targetProgress = clamp(scrollY / maxScroll, 0, 1);
  }

  setTargetProgress(progress) {
    this.targetProgress = clamp(progress, 0, 1);
  }

  /**
   * Called each frame from the main animation loop with delta time dt (seconds).
   * Guarantees frame-rate independence and shared damp progression without competing CSS transitions.
   */
  update(dt = 0.016, now = performance.now()) {
    if (this.prefersReducedMotion) {
      this.currentProgress = 1.0;
      this.scene.updateLayout(1.0);

      if (this.brandElement) {
        this.brandElement.style.opacity = '1';
        this.brandElement.style.transform = 'none';
      }
      return;
    }

    // Exponential frame-rate-independent damping toward target scroll position
    this.currentProgress = damp(
      this.currentProgress,
      this.targetProgress,
      RADAR_BOUNDS.SCROLL_DAMP_LAMBDA,
      dt
    );

    if (Math.abs(this.currentProgress - this.targetProgress) < 0.0001) {
      this.currentProgress = this.targetProgress;
    }

    // Drive 3D scene layout and camera framing
    this.scene.updateLayout(this.currentProgress);

    // Update live orbital altitude and descent phase telemetry
    const alt = Math.round(35786 - (35786 - 450) * this.currentProgress);
    const phasePercent = Math.round(this.currentProgress * 100);
    if (this.telemetryAlt) {
      this.telemetryAlt.textContent = `ALT: ${alt.toLocaleString('en-US')} KM`;
    }
    if (this.telemetryPhase) {
      this.telemetryPhase.textContent = `PHASE: ${phasePercent.toString().padStart(2, '0')}%`;
    }
    if (this.railIndicator) {
      this.railIndicator.style.transform = `scaleY(${this.currentProgress.toFixed(4)})`;
    }
    if (this.railPhaseLabel) {
      this.railPhaseLabel.textContent = `${phasePercent.toString().padStart(2, '0')}%`;
    }

    // Synchronously drive brand typography presentation (smoothstep 0.24 to 0.78)
    if (this.brandElement) {
      const reveal = smoothstep(0.24, 0.78, this.currentProgress);
      this.applyBrandReveal(reveal);
    }
  }

  applyBrandReveal(reveal) {
    if (!this.brandElement) return;

    this.brandElement.style.setProperty('--reveal-progress', reveal.toFixed(4));

    if (this.prefersReducedMotion) {
      this.brandElement.style.opacity = '1';
      this.brandElement.style.visibility = 'visible';
      this.brandElement.style.filter = 'none';
      this.brandElement.style.transform = 'none';

      const chars = this.brandElement.querySelectorAll('.brand-char, .brand-dot');
      chars.forEach((char) => {
        char.style.opacity = '1';
        char.style.transform = 'none';
        char.style.filter = 'none';
      });
      return;
    }

    // At progress 0 (reveal <= 0.001), ensure zero visible wordmark
    if (reveal <= 0.001) {
      this.brandElement.style.opacity = '0';
      this.brandElement.style.visibility = 'hidden';
      this.brandElement.style.filter = 'none';

      const chars = this.brandElement.querySelectorAll('.brand-char, .brand-dot');
      chars.forEach((char) => {
        char.style.opacity = '0';
        char.style.transform = 'translateY(14px)';
        char.style.filter = 'none';
      });
      return;
    }

    this.brandElement.style.opacity = '1';
    this.brandElement.style.visibility = 'visible';
    this.brandElement.style.filter = 'none';

    const chars = this.brandElement.querySelectorAll('.brand-char, .brand-dot');
    const isMobile = window.innerWidth < 900;
    const count = chars.length || 6;
    const step = 0.08;

    chars.forEach((char, idx) => {
      const charReveal = clamp((reveal - idx * step) / (1.0 - (count - 1) * step), 0, 1);
      char.style.opacity = charReveal.toFixed(3);

      const shift = (14 * (1 - charReveal)).toFixed(1);
      char.style.transform = `translateY(${shift}px)`;

      const blur = (6 * (1 - charReveal)).toFixed(1);
      char.style.filter = Number(blur) > 0.05 ? `blur(${blur}px)` : 'none';
    });

    if (isMobile) {
      const translateY = (8 * (1 - reveal)).toFixed(1);
      this.brandElement.style.transform = `translateY(${translateY}px)`;
    } else {
      const translateX = (14 * (1 - reveal)).toFixed(1);
      this.brandElement.style.transform = `translateX(${translateX}px)`;
    }
  }

  forceSync() {
    if (this.prefersReducedMotion) {
      this.currentProgress = 1.0;
      this.targetProgress = 1.0;
    } else {
      this.handleScroll();
      this.currentProgress = this.targetProgress;
    }
    this.scene.updateLayout(this.currentProgress);

    const alt = Math.round(35786 - (35786 - 450) * this.currentProgress);
    const phasePercent = Math.round(this.currentProgress * 100);
    if (this.telemetryAlt) {
      this.telemetryAlt.textContent = `ALT: ${alt.toLocaleString('en-US')} KM`;
    }
    if (this.telemetryPhase) {
      this.telemetryPhase.textContent = `PHASE: ${phasePercent.toString().padStart(2, '0')}%`;
    }
    if (this.railIndicator) {
      this.railIndicator.style.transform = `scaleY(${this.currentProgress.toFixed(4)})`;
    }
    if (this.railPhaseLabel) {
      this.railPhaseLabel.textContent = `${phasePercent.toString().padStart(2, '0')}%`;
    }

    if (this.brandElement) {
      const reveal = this.prefersReducedMotion ? 1.0 : smoothstep(0.24, 0.78, this.currentProgress);
      this.applyBrandReveal(reveal);
    }
  }

  getProgress() {
    return this.currentProgress;
  }

  getTargetProgress() {
    return this.targetProgress;
  }

  dispose() {
    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
    window.removeEventListener('scroll', this.onScroll);
    this.mediaQuery.removeEventListener('change', this.onMotionChange);
  }
}
