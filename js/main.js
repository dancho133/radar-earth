/**
 * radar. — Main application entry, lifecycle, visibility pause,
 * synchronized damped animation loop, and diagnostics.
 */

import { RadarScene } from './scene.js?v=7.1';
import { RadarInteraction } from './interaction.js';
import { RadarScroller } from './scroller.js';
import { RadarNavigation } from './navigation.js';
import { sound } from './audio.js';
import Lenis from '../assets/vendor/lenis.module.js';

class RadarPreloader {
  constructor() {
    this.el = document.getElementById('radar-preloader');
    this.dialFill = document.getElementById('preloader-dial-fill');
    this.percentNum = document.getElementById('preloader-percent-num');
    this.phaseTitle = document.getElementById('preloader-phase-title');
    this.tickerMsg = document.getElementById('preloader-ticker-msg');
    this.cytogram = document.getElementById('preloader-cytogram');

    this.circumference = 678.58; // 2 * Math.PI * 108
    this.currentProgress = 0.05;
    this.targetProgress = 0.12;
    this.isFinished = false;
    this.bars = [];

    this.initCytogram();
    this.startLoop();
  }

  initCytogram() {
    if (!this.cytogram) return;
    this.cytogram.innerHTML = '';
    const barCount = 28;
    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement('div');
      bar.className = 'cyto-bar';
      this.cytogram.appendChild(bar);
      this.bars.push(bar);
    }
  }

  setProgress(ratio, phaseText, tickerText) {
    this.targetProgress = Math.min(Math.max(ratio, 0.05), 1.0);
    if (phaseText && this.phaseTitle) this.phaseTitle.textContent = phaseText;
    if (tickerText && this.tickerMsg) this.tickerMsg.textContent = tickerText;
  }

  startLoop() {
    const update = (now) => {
      if (this.isFinished) return;

      // Smooth damped progress interpolation
      const step = 0.065;
      this.currentProgress += (this.targetProgress - this.currentProgress) * step;

      const displayPercent = Math.min(100, Math.round(this.currentProgress * 100));
      if (this.percentNum) {
        this.percentNum.textContent = displayPercent < 10 ? `0${displayPercent}` : `${displayPercent}`;
      }

      if (this.dialFill) {
        const offset = this.circumference * (1 - this.currentProgress);
        this.dialFill.style.strokeDashoffset = offset.toFixed(2);
      }

      // Animate frequency cytogram spectrum analyzer bars
      const t = now * 0.005;
      for (let i = 0; i < this.bars.length; i++) {
        const harmonic1 = Math.sin(t * 2.2 + i * 0.42);
        const harmonic2 = Math.cos(t * 1.4 - i * 0.28);
        const rawAmp = Math.abs(harmonic1 * 0.65 + harmonic2 * 0.35);
        const heightPct = Math.round(18 + rawAmp * 76 * (0.35 + 0.65 * this.currentProgress));
        this.bars[i].style.height = `${heightPct}%`;
      }

      // Check for completion
      if (this.targetProgress >= 0.999 && this.currentProgress >= 0.985) {
        this.finish();
        return;
      }

      requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  }

  finish() {
    if (this.isFinished) return;
    this.isFinished = true;

    if (this.percentNum) this.percentNum.textContent = '100';
    if (this.dialFill) this.dialFill.style.strokeDashoffset = '0';
    if (this.phaseTitle) this.phaseTitle.textContent = 'TELEMETRY LOCKED';
    if (this.tickerMsg) this.tickerMsg.textContent = 'ORBITAL ALIGNMENT COMPLETE // INITIALIZING SCANNER';

    setTimeout(() => {
      sound.playRadarPing();
      if (this.el) {
        this.el.classList.add('is-loaded');
        setTimeout(() => {
          this.el.style.display = 'none';
        }, 900);
      }
    }, 420);
  }
}

function checkWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!(window.WebGLRenderingContext && gl);
  } catch {
    return false;
  }
}

function showFallback(reason) {
  const preloader = document.getElementById('radar-preloader');
  if (preloader) preloader.style.display = 'none';

  const fallback = document.getElementById('webgl-fallback');
  const message = document.getElementById('fallback-message');
  if (fallback) {
    fallback.classList.add('is-active');
  }
  if (message) {
    if (reason === 'assets') {
      message.textContent = 'Required planetary textures failed to load. Please verify connection.';
    } else {
      message.textContent = 'Hardware-accelerated 3D graphics are unavailable in this environment.';
    }
  }
  const brandTitle = document.getElementById('brand-title');
  if (brandTitle) {
    brandTitle.style.opacity = '1';
    brandTitle.style.transform = 'none';
  }
}

function init() {
  const canvas = document.getElementById('webgl-canvas');
  const brandTitle = document.getElementById('brand-title');
  const srInstructions = document.getElementById('sr-instructions');

  // Initialize preloader
  const preloader = new RadarPreloader();

  // Initialize accessible topic navigation (available even if WebGL is unavailable)
  let navigation = null;
  try {
    navigation = new RadarNavigation();
  } catch (err) {
    console.warn('Navigation initialization warning:', err);
  }

  if (!checkWebGLSupport()) {
    showFallback('webgl');
    return;
  }

  let scene = null;
  let interaction = null;
  let scroller = null;
  let lenis = null;
  let animId = null;

  try {
    scene = new RadarScene(canvas, {
      onError: (err, reason) => {
        console.error('RadarScene error:', err);
        showFallback(reason);
      },
      onProgress: (ratio, status) => {
        if (preloader) {
          preloader.setProgress(ratio, status, `ACQUIRING ORBITAL TELEMETRY: ${Math.round(ratio * 100)}%`);
        }
      },
      onReady: () => {
        if (preloader) {
          preloader.setProgress(1.0, 'TELEMETRY LOCKED // ORBIT ACTIVE', 'SYSTEM READY // PROCEED TO PLANETARY SCAN');
        }
        if (scroller) {
          scroller.forceSync();
        }
      }
    });

    // Wire topic focus from navigation to 3D scene
    if (navigation) {
      navigation.setTopicFocusCallback((coords) => {
        if (scene && typeof scene.focusCoordinates === 'function' && coords) {
          scene.focusCoordinates(coords.lat, coords.lon);
        }
      });

      navigation.setDialogStateCallback((isOpen) => {
        if (scene && typeof scene.setTopicPanelOpen === 'function') {
          scene.setTopicPanelOpen(isOpen);
        }
      });
    }

    // Wire real-time latitude/longitude telemetry update
    const telemetryLatLon = document.getElementById('telemetry-lat-lon');
    if (telemetryLatLon) {
      scene.onTelemetryUpdate = (lat, lon) => {
        const latStr = `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}`;
        const lonStr = `${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;
        telemetryLatLon.textContent = `LAT: ${latStr}  LON: ${lonStr}`;
      };
    }

    interaction = new RadarInteraction(canvas, scene, {
      srElement: srInstructions
    });

    // Initialize single master Lenis smooth scroll engine
    try {
      lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.3
      });
    } catch (err) {
      console.warn('Lenis smooth scroll initialization fallback:', err);
    }

    scroller = new RadarScroller(scene, brandTitle, { lenis });
    if (lenis) {
      lenis.on('scroll', (e) => {
        if (scroller) {
          scroller.setTargetProgress(e.progress);
        }
      });
    }

    // Audio toggle button
    const audioBtn = document.getElementById('audio-toggle-btn');
    const audioLabel = document.getElementById('audio-status-label');
    audioBtn?.addEventListener('click', () => {
      const isEnabled = sound.toggle();
      if (audioLabel) {
        audioLabel.textContent = isEnabled ? 'AUDIO: ON' : 'AUDIO: OFF';
      }
      audioBtn.classList.toggle('is-active', isEnabled);
    });
  } catch (err) {
    console.error('Initialization error:', err);
    showFallback('webgl');
    return;
  }

  // FPS tracking for diagnostics
  let lastFrameTime = performance.now();
  let lastLoopTime = performance.now();
  let frameCount = 0;
  let currentFps = 60;

  // Window resize handler
  let resizeTimeout = null;
  const onResize = () => {
    if (resizeTimeout) cancelAnimationFrame(resizeTimeout);
    resizeTimeout = requestAnimationFrame(() => {
      scene.handleResize();
      if (scroller) scroller.forceSync();
    });
  };
  window.addEventListener('resize', onResize, { passive: true });

  // Page visibility: pause rendering when tab is hidden to save power & avoid hidden-time jump
  const onVisibilityChange = () => {
    if (document.hidden) {
      scene.isPaused = true;
    } else {
      scene.isPaused = false;
      const now = performance.now();
      lastFrameTime = now;
      lastLoopTime = now;
      scene.lastRenderTime = now;
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Clean teardown on unload
  window.addEventListener('beforeunload', () => {
    if (animId) cancelAnimationFrame(animId);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    if (scene) scene.dispose();
    if (interaction) interaction.dispose();
    if (scroller) scroller.dispose();
    if (navigation) navigation.dispose();
  });

  // Main animation frame loop
  function animate(now) {
    if (scene.isDisposed) return;
    animId = requestAnimationFrame(animate);

    // Delta time for shared damp progression
    let dt = (now - lastLoopTime) / 1000;
    if (dt > 0.1 || dt <= 0) {
      dt = 0.016;
    }
    lastLoopTime = now;

    frameCount++;
    if (now - lastFrameTime >= 1000) {
      currentFps = Math.round((frameCount * 1000) / (now - lastFrameTime));
      frameCount = 0;
      lastFrameTime = now;
    }

    if (!scene.isPaused) {
      // Step Lenis kinetic smooth scroll engine
      if (lenis) {
        lenis.raf(now);
      }

      // Synchronously update damped scroll progression and layout
      scroller.update(dt, now);

      // Render 3D globe scene
      scene.render();
    }
  }

  animId = requestAnimationFrame(animate);

  // Read-only diagnostic hook for acceptance verification
  window.__RADAR_SCENE__ = scene;
  window.__RADAR_DIAGNOSTICS__ = Object.freeze({
    get scene() { return scene; },
    get progress() {
      return scroller ? scroller.getProgress() : 0;
    },
    get targetProgress() {
      return scroller ? scroller.getTargetProgress() : 0;
    },
    get globeCenter() {
      return {
        x: scene ? scene.globeScreenCenterX : 0,
        y: scene ? scene.globeScreenCenterY : 0
      };
    },
    get screenRadiusPx() {
      return scene ? scene.currentScreenRadiusPx || 0 : 0;
    },
    get rotation() {
      return {
        yaw: scene ? scene.currentYaw : 0,
        pitch: scene ? scene.currentPitch : 0
      };
    },
    get earthAutoAngle() {
      return scene ? scene.autoEarthYaw : 0;
    },
    get cloudRelativeAngle() {
      return scene ? scene.cloudRelativeYaw : 0;
    },
    get interaction() {
      return {
        isDragging: scene ? scene.isDragging : false,
        idleResumeWeight: scene ? scene.idleResumeWeight : 1.0
      };
    },
    get assets() {
      return scene ? scene.loadedAssetsInfo : {};
    },
    get isReady() {
      return scene ? scene.isReady : false;
    },
    get isPaused() {
      return scene ? scene.isPaused : false;
    },
    get fps() {
      return currentFps;
    },
    get isMobile() {
      return scene ? scene.isMobile : false;
    },
    get prefersReducedMotion() {
      return scroller ? scroller.prefersReducedMotion : false;
    },
    get dpr() {
      return Math.min(window.devicePixelRatio || 1, 2);
    },
    get activeTopic() {
      return navigation ? navigation.getActiveTopic() : null;
    },
    get focus() {
      return scene && typeof scene.getFocusDiagnostics === 'function'
        ? scene.getFocusDiagnostics()
        : null;
    },
    get celestial() {
      return {
        hasSun: !!(scene && scene.sunMesh),
        hasMoon: !!(scene && scene.moonMesh),
        hasComets: !!(scene && scene.cometGroup),
        hasOrbitalRings: !!(scene && scene.orbitalRingsGroup),
        hasGeodesicArcs: !!(scene && scene.geodesicArcsGroup),
        hasRadarScanner: !!(scene && (scene.radarScannerGroup || scene.radarScannerMesh)),
        starCount: scene ? ((scene.deepStarsMesh ? 15000 : 0) + (scene.midStarsMesh ? 7000 : 0) + (scene.foregroundDustMesh ? 1800 : 0)) : 0,
        hasMilkyWayDome: !!(scene && scene.celestialDomeMesh)
      };
    },
    get lenisReady() {
      return !!(scroller && scroller.lenis);
    },
    get telemetry() {
      const p = scroller ? scroller.getProgress() : 0;
      return {
        altitudeKm: Math.round(35786 - (35786 - 450) * p),
        descentPhase: Math.round(p * 100)
      };
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
