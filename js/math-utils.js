/**
 * radar. — Pure mathematical utilities for perspective projection,
 * responsive framing, frame-rate-independent damping, and time-based physics.
 */

export const RADAR_BOUNDS = {
  // Desktop Centered Orbital Descent Geometry (Google Earth / SpaceEngine deep-space approach)
  // Entry: Distant deep-space orbital perspective (~14vh diameter, small jewel suspended in cosmos)
  DESKTOP_ENTRY_DIAMETER_VH: 0.14,
  DESKTOP_ENTRY_CENTER_VW: 0.50,
  DESKTOP_ENTRY_CENTER_VH: 0.50,

  // End: Commanding close orbital observation post (~76vh diameter, centered)
  DESKTOP_END_RADIUS_VH: 0.38, // 0.38 radius = 0.76vh diameter (5.4x zoom ratio from entry!)
  DESKTOP_END_CENTER_VW: 0.50,
  DESKTOP_END_CENTER_VH: 0.47,

  // Desktop wordmark center near 79vw, 64vh
  DESKTOP_WORDMARK_CENTER_VW: 0.79,
  DESKTOP_WORDMARK_CENTER_VH: 0.64,

  // Mobile Bounded Geometry: distant entry to close orbital approach
  MOBILE_ENTRY_DIAMETER_VH: 0.16,
  MOBILE_ENTRY_CENTER_VW: 0.50,
  MOBILE_ENTRY_CENTER_VH: 0.50,

  MOBILE_END_RADIUS_VH: 0.31, // 0.31 radius = 0.62vh diameter
  MOBILE_END_CENTER_VW: 0.50,
  MOBILE_END_CENTER_VH: 0.48,
  MOBILE_MAX_WIDTH_FRACTION: 0.80, // Never exceed 80% of viewport width on mobile entry

  MOBILE_WORDMARK_CENTER_VW: 0.50,
  MOBILE_WORDMARK_CENTER_VH: 0.38,

  // Physics, Damping and Orientation
  PITCH_MIN: -1.2,
  PITCH_MAX: 1.2,
  SPRING_OMEGA: 12.0,            // Natural frequency for critically damped spring (rad/s)

  // WGS84 Geoid & Physical Astronomical Earth Form
  WGS84_A: 6378137.0,            // Equatorial radius in meters
  WGS84_B: 6356752.3142,         // Polar radius in meters
  WGS84_FLATTENING: 1 / 298.257223563, // Earth flattening factor f ≈ 0.0033528
  EARTH_AXIAL_TILT_RAD: (23.4392811 * Math.PI) / 180, // 23.44° Obliquity of the Ecliptic
  EARTH_OBLATENESS_SCALE_Y: 0.9935, // True oblate spheroid polar compression (Y axis)
  EARTH_OBLATENESS_SCALE_XZ: 1.0035, // Equatorial bulge (X/Z axes)

  // Damping lambda for frame-rate-independent scroll progression
  SCROLL_DAMP_LAMBDA: 5.6,

  // Slow majestic Earth idle spin and independent cloud drift
  EARTH_IDLE_SPEED: 0.022,       // rad/s (~4.7 minutes per rotation)
  CLOUD_RELATIVE_SPEED: 0.008,   // rad/s drift relative to Earth surface
  IDLE_RESUME_LAMBDA: 1.6,       // smooth gentle resumption after idle delay
  IDLE_RESUME_DELAY_SEC: 1.2     // delay in seconds before auto spin begins resuming
};

/**
 * Frame-rate-independent exponential smoothing.
 * Replicates THREE.MathUtils.damp(current, target, lambda, dt) in pure math.
 */
export function damp(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Calculates world-space sphere radius bounded by both viewport width and height.
 * Enforces MOBILE_MAX_WIDTH_FRACTION so tall-narrow viewports (e.g. 360x900) never crop the initial globe.
 */
export function calculateResponsiveGlobeRadius(width, height, isMobile, scrollProgress, fovRadians, cameraDistance) {
  const visibleHeight = 2 * cameraDistance * Math.tan(fovRadians / 2);

  let radiusVh;
  if (isMobile) {
    const maxEntryDiameterByWidth = width * RADAR_BOUNDS.MOBILE_MAX_WIDTH_FRACTION;
    const targetEntryDiameterByHeight = height * RADAR_BOUNDS.MOBILE_ENTRY_DIAMETER_VH;
    const entryDiameterPx = Math.min(targetEntryDiameterByHeight, maxEntryDiameterByWidth);
    const entryRadiusVh = (entryDiameterPx / 2) / height;

    const maxEndDiameterByWidth = width * 0.88;
    const endRadiusByWidthVh = (maxEndDiameterByWidth / 2) / height;
    const endRadiusVh = Math.min(RADAR_BOUNDS.MOBILE_END_RADIUS_VH, endRadiusByWidthVh);
    radiusVh = lerp(entryRadiusVh, endRadiusVh, scrollProgress);
  } else {
    const maxEntryDiameterByWidth = width * 0.48;
    const targetEntryDiameterByHeight = height * RADAR_BOUNDS.DESKTOP_ENTRY_DIAMETER_VH;
    const entryDiameterPx = Math.min(targetEntryDiameterByHeight, maxEntryDiameterByWidth);
    const entryRadiusVh = (entryDiameterPx / 2) / height;

    const endRadiusVh = RADAR_BOUNDS.DESKTOP_END_RADIUS_VH;
    radiusVh = lerp(entryRadiusVh, endRadiusVh, scrollProgress);
  }

  const targetRadiusPx = radiusVh * height;
  const worldRadius = (targetRadiusPx / height) * visibleHeight;
  return worldRadius;
}

/**
 * Calculates screen-space center coordinates [xNorm, yNorm] in [0, 1] for current scroll progression.
 */
export function calculateScreenCenter(isMobile, scrollProgress) {
  if (isMobile) {
    return {
      xNorm: lerp(RADAR_BOUNDS.MOBILE_ENTRY_CENTER_VW, RADAR_BOUNDS.MOBILE_END_CENTER_VW, scrollProgress),
      yNorm: lerp(RADAR_BOUNDS.MOBILE_ENTRY_CENTER_VH, RADAR_BOUNDS.MOBILE_END_CENTER_VH, scrollProgress)
    };
  }
  return {
    xNorm: lerp(RADAR_BOUNDS.DESKTOP_ENTRY_CENTER_VW, RADAR_BOUNDS.DESKTOP_END_CENTER_VW, scrollProgress),
    yNorm: lerp(RADAR_BOUNDS.DESKTOP_ENTRY_CENTER_VH, RADAR_BOUNDS.DESKTOP_END_CENTER_VH, scrollProgress)
  };
}

/**
 * Calculates world-space translation (dx, dy) at cameraDistance
 * corresponding to screen-space target coordinates [xScreenNorm, yScreenNorm] in [0, 1].
 */
export function calculateWorldOffset(xScreenNorm, yScreenNorm, fovRadians, aspect, cameraDistance) {
  const visibleHeight = 2 * cameraDistance * Math.tan(fovRadians / 2);
  const visibleWidth = visibleHeight * aspect;

  const dxNorm = xScreenNorm - 0.5;
  // In screen space, y is down; in 3D world space, y is up
  const dyNorm = 0.5 - yScreenNorm;

  return {
    x: dxNorm * visibleWidth,
    y: dyNorm * visibleHeight
  };
}

/**
 * Clamp a number to [min, max]
 */
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Smooth cubic easing out: 1 - (1 - t)^3
 */
export function easeOutCubic(t) {
  const clamped = clamp(t, 0, 1);
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Smoothstep interpolation: 3t^2 - 2t^3
 */
export function smoothstep(min, max, val) {
  const x = clamp((val - min) / (max - min), 0, 1);
  return x * x * (3 - 2 * x);
}

/**
 * Linear interpolation
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Normalizes an angle into the [-PI, PI] range
 */
export function normalizeAngle(angle) {
  let a = angle % (2 * Math.PI);
  if (a > Math.PI) a -= 2 * Math.PI;
  if (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

/**
 * Time-based rotation physics with critically damped spring model.
 * Invariant across 30, 60, and 120 FPS via analytical integration of
 * d^2 x / dt^2 + 2*omega * dx/dt + omega^2 * (x - target) = 0.
 */
export function stepRotationPhysics(
  current,
  target,
  velocity,
  isDragging,
  dt = 0.016,
  omega = RADAR_BOUNDS.SPRING_OMEGA
) {
  const clampedDt = Math.min(Math.max(dt, 0.0001), 0.1);

  if (isDragging) {
    // Exponential follow during pointer drag
    const followLambda = 26.0;
    const factor = 1 - Math.exp(-followLambda * clampedDt);
    const nextCurrent = current + (target - current) * factor;
    const nextVelocity = (nextCurrent - current) / clampedDt;
    return {
      current: nextCurrent,
      velocity: nextVelocity
    };
  } else {
    // Exact analytical solution to critically damped oscillator ODE
    const d = current - target;
    const e = Math.exp(-omega * clampedDt);
    const temp = (velocity + omega * d) * clampedDt;
    const nextCurrent = target + (d + temp) * e;
    const nextVelocity = (velocity - omega * temp) * e;

    if (Math.abs(nextCurrent - target) < 1e-5 && Math.abs(nextVelocity) < 1e-5) {
      return {
        current: target,
        velocity: 0
      };
    }

    return {
      current: nextCurrent,
      velocity: nextVelocity
    };
  }
}

/**
 * Calculates the visible target surface normal on the front-facing globe arc
 * for the current scroll progression and viewport framing.
 */
export function calculateVisibleGlobeTargetNormal(
  isMobile,
  scrollProgress,
  width,
  height,
  fovRad = (45 * Math.PI) / 180,
  cameraDist = 3.5
) {
  const aspect = width / height;
  const effProgress = easeOutCubic(scrollProgress);
  const radius = calculateResponsiveGlobeRadius(width, height, isMobile, effProgress, fovRad, cameraDist);
  const center = calculateScreenCenter(isMobile, effProgress);
  const worldOffset = calculateWorldOffset(center.xNorm, center.yNorm, fovRad, aspect, cameraDist);

  // For centered planetary view, focal normal targets center of globe
  const targetXNorm = center.xNorm;
  const targetYNorm = center.yNorm;

  const ndcX = targetXNorm * 2 - 1;
  const ndcY = -(targetYNorm * 2 - 1);

  const visHeight = 2 * cameraDist * Math.tan(fovRad / 2);
  const visWidth = visHeight * aspect;

  const planeX = ndcX * (visWidth / 2);
  const planeY = ndcY * (visHeight / 2);
  const planeZ = 0;

  const rayOrigX = 0;
  const rayOrigY = 0;
  const rayOrigZ = cameraDist;
  const dirX = planeX - rayOrigX;
  const dirY = planeY - rayOrigY;
  const dirZ = planeZ - rayOrigZ;
  const dirLen = Math.hypot(dirX, dirY, dirZ);
  const dX = dirX / dirLen;
  const dY = dirY / dirLen;
  const dZ = dirZ / dirLen;

  const ocX = rayOrigX - worldOffset.x;
  const ocY = rayOrigY - worldOffset.y;
  const ocZ = rayOrigZ;

  const b = ocX * dX + ocY * dY + ocZ * dZ;
  const c = (ocX * ocX + ocY * ocY + ocZ * ocZ) - radius * radius;
  const discr = b * b - c;

  if (discr < 0) {
    return { nx: 0, ny: 0, nz: 1 };
  }

  const t = -b - Math.sqrt(discr);
  const hitX = rayOrigX + t * dX;
  const hitY = rayOrigY + t * dY;
  const hitZ = rayOrigZ + t * dZ;

  const normX = (hitX - worldOffset.x) / radius;
  const normY = (hitY - worldOffset.y) / radius;
  const normZ = hitZ / radius;

  return { nx: normX, ny: normY, nz: normZ };
}

/**
 * Solves exact yaw and pitch angles to bring a geographical (lat, lon)
 * coordinate to align with the target normal on the visible globe arc,
 * compensating for scroll rotation and Earth idle spin.
 */
export function solveFocusOrientation(
  lat,
  lon,
  targetNormal,
  scrollYaw = 0,
  scrollPitch = 0,
  autoEarthYaw = 0,
  currentYaw = 0
) {
  let { nx: Nx, ny: Ny, nz: Nz } = targetNormal;
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;
  const Vx = Math.cos(latRad) * Math.cos(lonRad);
  const Vy = Math.sin(latRad);
  const Vz = -Math.cos(latRad) * Math.sin(lonRad);

  let R = Math.hypot(Ny, Nz);
  if (R < Math.abs(Vy)) {
    // Latitude circle cannot reach Nx under R_X * R_Y; adjust Nx to boundary of reachable cone
    const maxR = Math.min(0.9999, Math.abs(Vy) + 1e-4);
    const signX = Nx >= 0 ? 1 : -1;
    Nx = signX * Math.sqrt(Math.max(0, 1 - maxR * maxR));
    const scale = maxR / (R || 1);
    Ny *= scale;
    Nz *= scale;
    R = maxR;
  }

  const phi = Math.atan2(Nz, Ny);
  const delta = Math.acos(Math.max(-1, Math.min(1, Vy / R)));
  const pitches = [phi - delta, phi + delta];

  let bestPitch = 0;
  let bestYaw = 0;
  let bestDist = Infinity;
  let bestScore = Infinity;

  for (const pitch of pitches) {
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);
    const Wx = Nx;
    const Wy = Ny * cosP + Nz * sinP;
    const Wz = -Ny * sinP + Nz * cosP;

    const aV = Math.atan2(Vx, Vz);
    const aW = Math.atan2(Wx, Wz);
    const yaw = aW - aV;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const testWx = Vx * cosY + Vz * sinY;
    const testWy = Vy;
    const testWz = -Vx * sinY + Vz * cosY;

    const testNx = testWx;
    const testNy = testWy * cosP - testWz * sinP;
    const testNz = testWy * sinP + testWz * cosP;

    const dist = Math.hypot(testNx - Nx, testNy - Ny, testNz - Nz);
    // Prefer upright pitch that falls within natural pitch limits
    const pitchPenalty = (pitch > RADAR_BOUNDS.PITCH_MAX || pitch < RADAR_BOUNDS.PITCH_MIN) ? 10.0 : 0.0;
    const score = dist + pitchPenalty;

    if (score < bestScore) {
      bestScore = score;
      bestDist = dist;
      bestPitch = pitch;
      bestYaw = yaw;
    }
  }

  const desiredYaw = bestYaw - scrollYaw - autoEarthYaw;
  const desiredPitch = bestPitch - scrollPitch;

  const diff = normalizeAngle(desiredYaw - currentYaw);
  const targetYaw = currentYaw + diff;
  const targetPitch = Math.max(RADAR_BOUNDS.PITCH_MIN, Math.min(RADAR_BOUNDS.PITCH_MAX, desiredPitch));

  return { targetYaw, targetPitch, dist: bestDist };
}
