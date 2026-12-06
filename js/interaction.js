/**
 * radar. — Focused canvas keyboard controls and globe-bounded pointer gestures.
 * Uses accurate 3D perspective raycasting for pointer hit testing.
 */

export class RadarInteraction {
  constructor(canvasElement, scene, options = {}) {
    this.canvas = canvasElement;
    this.scene = scene;
    this.srElement = options.srElement || null;

    this.activePointerId = null;
    this.startX = 0;
    this.startY = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.pointerType = 'mouse';
    this.isRotating = false;

    // Gesture sensitivity
    this.sensitivity = 0.0045;

    this.bindEvents();
  }

  bindEvents() {
    this.onPointerDown = this.handlePointerDown.bind(this);
    this.onPointerMove = this.handlePointerMove.bind(this);
    this.onPointerUp = this.handlePointerUp.bind(this);
    this.onPointerCancel = this.handlePointerCancel.bind(this);
    this.onKeyDown = this.handleKeyDown.bind(this);

    // Pointer events on canvas container / canvas
    this.canvas.addEventListener('pointerdown', this.onPointerDown, { passive: true });
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp, { passive: true });
    window.addEventListener('pointercancel', this.onPointerCancel, { passive: true });

    // Keyboard events ONLY on the focused canvas (never hijack window scrolling!)
    this.canvas.addEventListener('keydown', this.onKeyDown);
  }

  handlePointerDown(e) {
    // Only accept one primary active pointer
    if (this.activePointerId !== null) return;

    // Accurate 3D perspective raycast check on the visible globe and outer curve
    if (typeof this.scene.isPointOnGlobe === 'function') {
      if (!this.scene.isPointOnGlobe(e.clientX, e.clientY)) {
        return; // Blank background click allows natural page scrolling
      }
    } else {
      const distToCenter = this.scene.getDistanceToGlobeCenter(e.clientX, e.clientY);
      if (distToCenter > this.scene.currentScreenRadiusPx * 1.05) {
        return;
      }
    }

    this.activePointerId = e.pointerId;
    this.pointerType = e.pointerType;
    this.startX = e.clientX;
    this.startY = e.clientY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    if (this.pointerType === 'mouse') {
      this.isRotating = true;
      this.scene.startDrag();
    } else {
      // Touch: initial state until horizontal gesture direction is determined
      this.isRotating = false;
    }
  }

  handlePointerMove(e) {
    if (this.activePointerId === null) {
      if (e.pointerType === 'mouse' && typeof this.scene.handlePointerHover === 'function') {
        const isHovering = this.scene.handlePointerHover(e.clientX, e.clientY);
        this.canvas.style.cursor = isHovering ? 'grab' : 'default';
      }
      return;
    }

    if (this.activePointerId !== e.pointerId) return;

    const deltaX = e.clientX - this.lastX;
    const deltaY = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    if (this.pointerType === 'touch' && !this.isRotating) {
      const totalDx = Math.abs(e.clientX - this.startX);
      const totalDy = Math.abs(e.clientY - this.startY);

      if (totalDx > 10 || totalDy > 10) {
        if (totalDx > totalDy * 1.25) {
          // Dominantly horizontal swipe: engage globe rotation
          this.isRotating = true;
          this.scene.startDrag();
        } else {
          // Dominantly vertical swipe: yield to native vertical page scroll
          this.handlePointerCancel(e);
          return;
        }
      } else {
        return;
      }
    }

    if (this.isRotating) {
      this.scene.setRotationDelta(deltaX * this.sensitivity, deltaY * this.sensitivity);
    }
  }

  handlePointerUp(e) {
    if (this.activePointerId !== e.pointerId) return;
    this.activePointerId = null;
    this.isRotating = false;
    this.scene.endDrag();
  }

  handlePointerCancel(e) {
    if (this.activePointerId === e?.pointerId || !e) {
      this.activePointerId = null;
      this.isRotating = false;
      this.scene.endDrag();
    }
  }

  handleKeyDown(e) {
    // Only handles keys when canvas is focused
    let handled = false;
    const stepYaw = 0.08;
    const stepPitch = 0.06;

    switch (e.key) {
      case 'ArrowLeft':
        this.scene.setRotationDelta(-stepYaw, 0);
        this.announceSr('Rotated Earth west');
        handled = true;
        break;
      case 'ArrowRight':
        this.scene.setRotationDelta(stepYaw, 0);
        this.announceSr('Rotated Earth east');
        handled = true;
        break;
      case 'ArrowUp':
        this.scene.setRotationDelta(0, -stepPitch);
        this.announceSr('Tilted Earth north');
        handled = true;
        break;
      case 'ArrowDown':
        this.scene.setRotationDelta(0, stepPitch);
        this.announceSr('Tilted Earth south');
        handled = true;
        break;
      case 'r':
      case 'R':
      case ' ':
        this.scene.resetRotation();
        this.announceSr('Reset Earth orientation to default');
        handled = true;
        break;
    }

    if (handled) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  announceSr(text) {
    if (this.srElement) {
      this.srElement.textContent = text;
    }
  }

  dispose() {
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerCancel);
    this.canvas.removeEventListener('keydown', this.onKeyDown);
  }
}
