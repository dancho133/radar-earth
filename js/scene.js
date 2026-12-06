/**
 * radar. v6 — Google Earth / SpaceEngine Deep-Space Orbital Descent,
 * Photorealistic 3D WGS84 Earth, GPU Shader Biomes & Bathymetry,
 * Cloud Cast Shadows, Volumetric Clouds, BackSide Rayleigh/Mie Atmosphere,
 * Multi-Layer 3D Parallax Milky Way & Starfield, and Precision Telemetry.
 */

import * as THREE from '../assets/vendor/three.module.js';
import {
  RADAR_BOUNDS,
  calculateResponsiveGlobeRadius,
  calculateScreenCenter,
  calculateVisibleGlobeTargetNormal,
  calculateWorldOffset,
  damp,
  easeOutCubic,
  normalizeAngle,
  solveFocusOrientation,
  stepRotationPhysics
} from './math-utils.js';
import { TOPICS } from './topics.js';

function latLonToVector3(lat, lon, radius = 1.002) {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180;
  const scaleXZ = RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_XZ || 1.0035;
  const scaleY = RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_Y || 0.9935;
  return new THREE.Vector3(
    radius * scaleXZ * Math.cos(latRad) * Math.cos(lonRad),
    radius * scaleY * Math.sin(latRad),
    -radius * scaleXZ * Math.cos(latRad) * Math.sin(lonRad)
  );
}

export class RadarScene {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.onError = options.onError || console.error;
    this.onReady = options.onReady || (() => {});
    this.onProgress = options.onProgress || (() => {});
    this.onTelemetryUpdate = options.onTelemetryUpdate || null;

    this.isDisposed = false;
    this.isPaused = false;
    this.isReady = false;

    // Viewport and camera config
    this.cameraDistance = 3.5;
    this.cameraFov = 45; // degrees

    // Scroll and layout state
    this.scrollProgress = 0;
    this.isMobile = window.innerWidth < 900;
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Base default orientation: centers Eurasia, Europe, Central Asia
    this.defaultYaw = -1.885;
    this.defaultPitch = 0.28;
    this.currentYaw = this.defaultYaw;
    this.currentPitch = this.defaultPitch;
    this.targetYaw = this.defaultYaw;
    this.targetPitch = this.defaultPitch;
    this.yawVelocity = 0;
    this.pitchVelocity = 0;
    this.isDragging = false;

    // Decoupled motion channels & user interaction tracking
    this.autoEarthYaw = 0;
    this.cloudRelativeYaw = 0;
    this.idleResumeWeight = 1.0;
    this.lastRenderTime = performance.now();
    this.lastUserInputTime = 0;

    // Raycaster for accurate perspective sphere silhouette hit detection
    this.raycaster = new THREE.Raycaster();

    // Screen-space projected globe bounds for diagnostics
    this.currentScreenRadiusPx = 180;
    this.globeScreenCenterX = window.innerWidth / 2;
    this.globeScreenCenterY = window.innerHeight / 2;

    // Track allocated textures & asset metadata for diagnostics
    this.allocatedTextures = [];
    this.loadedAssetsInfo = {
      earth: null,
      clouds: null
    };

    // Directional sunlight coming from upper right
    this.sunPosition = new THREE.Vector3(3.2, 2.2, 2.0);
    this.sunDirView = new THREE.Vector3();
    this.sunDirObject = new THREE.Vector3();

    // Shader uniform references
    this.earthUniforms = null;
    this.cloudTopUniforms = null;
    this.atmosphereUniforms = null;
    this.starfieldUniforms = null;
    this.celestialUniforms = null;
    this.celestialDomeMesh = null;
    this.earthTiltGroup = null;

    // Geo-targeting and markers
    this.focusedTopicId = null;
    this.focusedTopicCoords = { lat: 51.16, lon: 71.47 };
    this.markerMeshes = new Map();
    this.beaconSpikes = [];
    this.geodesicArcMeshes = [];
    this.isTopicPanelOpen = false;

    // v6 Living Solar System, Orbitals & Planetary Radar Scanner
    this.sunMesh = null;
    this.sunMaterial = null;
    this.moonMesh = null;
    this.moonMaterial = null;
    this.moonGeo = null;
    this.cometGroup = null;
    this.cometIonTail = null;
    this.cometDustTail = null;
    this.meteors = [];
    this.orbitalRingsGroup = null;
    this.ringUniforms = [];
    this.radarScannerGroup = null;
    this.radarScannerMesh = null;
    this.radarSweepAngle = 0;
    this._invEarthMatrix = new THREE.Matrix4();
    this.nebulaTexture = null;

    this.initRenderer();
    this.initScene();
    this.loadAssets();
  }

  setTopicPanelOpen(isOpen) {
    this.isTopicPanelOpen = !!isOpen;
    if (this.isTopicPanelOpen) {
      this.idleResumeWeight = 0; // Pause Earth idle rotation while topic panel is open
    } else {
      this.lastUserInputTime = performance.now();
      this.idleResumeWeight = 0; // Gentle resume with delay after closing
    }
  }

  initRenderer() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      // Cap DPR to 2 to prevent excessive GPU fillrate
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.18;

      this.initPostProcessing();

      // Handle WebGL context loss and restoration
      this.canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.isPaused = true;
        this.onError(new Error('WebGL graphics context lost'), 'webgl');
      }, false);

      this.canvas.addEventListener('webglcontextrestored', () => {
        this.isPaused = false;
        this.handleResize();
      }, false);
    } catch (err) {
      this.onError(new Error('WebGL initialization failed: ' + err.message), 'webgl');
    }
  }

  initPostProcessing() {
    try {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.floor(window.innerWidth * dpr);
      const height = Math.floor(window.innerHeight * dpr);

      // HDR Render Target with HalfFloat or UnsignedByte fallback and 4x MSAA hardware antialiasing
      const isWebGL2 = !!(this.renderer && this.renderer.capabilities.isWebGL2);
      const renderType = isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType;
      const renderTarget = new THREE.WebGLRenderTarget(width, height, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: renderType,
        stencilBuffer: false,
        depthBuffer: true,
        samples: isWebGL2 ? 4 : 0
      });

      const postScene = new THREE.Scene();
      const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      const postMat = new THREE.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: null },
          uResolution: { value: new THREE.Vector2(width, height) },
          uTime: { value: 0 },
          uScrollProgress: { value: 0 },
          uBloomStrength: { value: 0.16 },
          uChromaticAberration: { value: 0.0006 },
          uVignette: { value: 0.26 },
          uFilmGrain: { value: 0.020 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = vec4(position.xy, 0.0, 1.0);
          }
        `,
        fragmentShader: `
          precision highp float;
          uniform sampler2D tDiffuse;
          uniform vec2 uResolution;
          uniform float uTime;
          uniform float uScrollProgress;
          uniform float uBloomStrength;
          uniform float uChromaticAberration;
          uniform float uVignette;
          uniform float uFilmGrain;
          varying vec2 vUv;

          // High-efficiency film grain & dither hash
          float hash21_film(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
          }

          void main() {
            vec2 uv = vUv;
            vec2 center = uv - 0.5;
            float distCenter = length(center);

            // 1. Optical Chromatic Aberration (radial lens dispersion on outer 35% of lens)
            float caScale = uChromaticAberration * pow(distCenter, 1.75);
            vec2 caDir = normalize(center + 0.0001);

            float r = texture2D(tDiffuse, uv - caDir * caScale).r;
            float g = texture2D(tDiffuse, uv).g;
            float b = texture2D(tDiffuse, uv + caDir * caScale).b;
            vec3 color = vec3(r, g, b);

            // 2. High-Efficiency Multi-Scale Optical Bloom
            vec2 texel = 1.0 / uResolution;
            vec3 bloom = vec3(0.0);
            float blurRad = 3.0 + uScrollProgress * 1.5;

            // 6-point radial cross-sampling with threshold
            vec3 s1 = texture2D(tDiffuse, uv + vec2(blurRad, 0.0) * texel).rgb;
            vec3 s2 = texture2D(tDiffuse, uv - vec2(blurRad, 0.0) * texel).rgb;
            vec3 s3 = texture2D(tDiffuse, uv + vec2(0.0, blurRad) * texel).rgb;
            vec3 s4 = texture2D(tDiffuse, uv - vec2(0.0, blurRad) * texel).rgb;
            vec3 s5 = texture2D(tDiffuse, uv + vec2(blurRad * 0.7, blurRad * 0.7) * texel).rgb;
            vec3 s6 = texture2D(tDiffuse, uv - vec2(blurRad * 0.7, blurRad * 0.7) * texel).rgb;

            vec3 b1 = max(vec3(0.0), s1 - 0.65);
            vec3 b2 = max(vec3(0.0), s2 - 0.65);
            vec3 b3 = max(vec3(0.0), s3 - 0.65);
            vec3 b4 = max(vec3(0.0), s4 - 0.65);
            vec3 b5 = max(vec3(0.0), s5 - 0.65);
            vec3 b6 = max(vec3(0.0), s6 - 0.65);

            bloom = (b1 + b2 + b3 + b4 + (b5 + b6) * 0.7) * 0.22;
            color += bloom * uBloomStrength;

            // 3. Cinematic Optical Vignette
            float vignette = clamp(1.0 - pow(distCenter * 1.30, 2.2) * uVignette, 0.0, 1.0);
            color *= vignette;

            // 4. Analog Film Grain (eliminates 8-bit color banding in deep space)
            float grain = (hash21_film(gl_FragCoord.xy + fract(uTime * 19.37)) - 0.5) * uFilmGrain;
            color += grain;

            color = max(vec3(0.0), color);
            gl_FragColor = vec4(color, 1.0);
          }
        `,
        depthWrite: false,
        depthTest: false
      });

      const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
      postScene.add(postQuad);

      this.postProcessing = {
        enabled: true,
        renderTarget,
        scene: postScene,
        camera: postCamera,
        material: postMat,
        mesh: postQuad
      };
    } catch (e) {
      console.warn('Post-processing initialization failed, falling back to direct render:', e);
      this.postProcessing = { enabled: false };
    }
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      this.cameraFov,
      window.innerWidth / window.innerHeight,
      0.1,
      400
    );
    this.camera.position.set(0, 0, this.cameraDistance);
    this.camera.lookAt(0, 0, 0);

    // Root group for all Earth components (receives position and tilt/user/scroll yaw)
    this.globeRoot = new THREE.Group();
    this.scene.add(this.globeRoot);

    // Astronomical Obliquity: 23.44° true axial tilt
    this.earthTiltGroup = new THREE.Group();
    this.earthTiltGroup.rotation.z = RADAR_BOUNDS.EARTH_AXIAL_TILT_RAD;
    this.globeRoot.add(this.earthTiltGroup);

    // Directional sunlight coming from upper-right
    this.sunLight = new THREE.DirectionalLight(0xffffff, 2.35);
    this.sunLight.position.copy(this.sunPosition);
    this.scene.add(this.sunLight);

    // Ambient light: very subtle dark space fill
    const ambientLight = new THREE.AmbientLight(0x08101c, 0.42);
    this.scene.add(ambientLight);
  }

  loadTextureAsync(loader, url) {
    return new Promise((resolve, reject) => {
      loader.load(
        url,
        (texture) => resolve(texture),
        undefined,
        (err) => reject(new Error(`Failed to load texture ${url}`))
      );
    });
  }

  async loadAssets() {
    const loader = new THREE.TextureLoader();

    try {
      this.onProgress(0.12, "INITIALIZING 3D ORBITAL SENSORS");
      let diffuseTex = null;
      let cloudTex = null;

      try {
        diffuseTex = await this.loadTextureAsync(loader, 'assets/textures/earth_blue_marble_5400.jpg');
        this.loadedAssetsInfo.earth = {
          url: 'assets/textures/earth_blue_marble_5400.jpg',
          width: diffuseTex.image.naturalWidth || diffuseTex.image.width || 5400,
          height: diffuseTex.image.naturalHeight || diffuseTex.image.height || 2700,
          provenance: 'NASA Blue Marble Next Generation (5400x2700)'
        };
        this.onProgress(0.48, 'STREAMING 5400x2700 TOPOGRAPHY');
      } catch {
        console.warn('High-res Earth texture unavailable, loading fallback');
        diffuseTex = await this.loadTextureAsync(loader, 'assets/textures/earth_atmos_2048.jpg');
        this.loadedAssetsInfo.earth = {
          url: 'assets/textures/earth_atmos_2048.jpg',
          width: 2048,
          height: 1024,
          provenance: 'NASA Visible Earth (2048x1024 fallback)'
        };
      }

      try {
        cloudTex = await this.loadTextureAsync(loader, 'assets/textures/clouds_alpha_4096.png');
        this.loadedAssetsInfo.clouds = {
          url: 'assets/textures/clouds_alpha_4096.png',
          width: cloudTex.image.naturalWidth || cloudTex.image.width || 4096,
          height: cloudTex.image.naturalHeight || cloudTex.image.height || 2048,
          provenance: 'EUMETSAT / matteason live-cloud-maps (4096x2048)'
        };
        this.onProgress(0.72, 'CALIBRATING CLOUD CANOPY & AEROSOLS');
      } catch {
        console.warn('High-res Cloud texture unavailable, loading fallback');
        cloudTex = await this.loadTextureAsync(loader, 'assets/textures/earth_clouds_1024.png');
        this.loadedAssetsInfo.clouds = {
          url: 'assets/textures/earth_clouds_1024.png',
          width: 1024,
          height: 512,
          provenance: 'Three.js clouds fallback (1024x512)'
        };
      }

      const [specularTex, normalTex] = await Promise.all([
        this.loadTextureAsync(loader, 'assets/textures/earth_specular_2048.jpg'),
        this.loadTextureAsync(loader, 'assets/textures/earth_normal_2048.jpg')
      ]);
      this.onProgress(0.88, 'COMPUTING 3D TOPOGRAPHIC DISPLACEMENT');

      if (this.isDisposed) {
        diffuseTex.dispose();
        specularTex.dispose();
        normalTex.dispose();
        cloudTex.dispose();
        return;
      }

      // Configure textures for high visual fidelity without CPU freeze
      const maxAnisotropy = this.renderer ? Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8) : 4;

      diffuseTex.wrapS = THREE.RepeatWrapping;
      diffuseTex.wrapT = THREE.ClampToEdgeWrapping;
      diffuseTex.colorSpace = THREE.SRGBColorSpace;
      diffuseTex.generateMipmaps = true;
      diffuseTex.minFilter = THREE.LinearMipmapLinearFilter;
      diffuseTex.anisotropy = maxAnisotropy;

      specularTex.wrapS = THREE.RepeatWrapping;
      specularTex.wrapT = THREE.ClampToEdgeWrapping;
      normalTex.wrapS = THREE.RepeatWrapping;
      normalTex.wrapT = THREE.ClampToEdgeWrapping;
      cloudTex.wrapS = THREE.RepeatWrapping;
      cloudTex.wrapT = THREE.ClampToEdgeWrapping;

      specularTex.colorSpace = THREE.NoColorSpace;
      specularTex.generateMipmaps = true;
      specularTex.minFilter = THREE.LinearMipmapLinearFilter;
      specularTex.anisotropy = maxAnisotropy;

      normalTex.colorSpace = THREE.NoColorSpace;
      normalTex.generateMipmaps = true;
      normalTex.minFilter = THREE.LinearMipmapLinearFilter;
      normalTex.anisotropy = maxAnisotropy;

      cloudTex.colorSpace = THREE.SRGBColorSpace;
      cloudTex.generateMipmaps = true;
      cloudTex.minFilter = THREE.LinearMipmapLinearFilter;
      cloudTex.anisotropy = maxAnisotropy;

      this.allocatedTextures.push(diffuseTex, specularTex, normalTex, cloudTex);

      this.buildPlanet(diffuseTex, specularTex, normalTex, cloudTex);
      this.buildStarfield();
      this.buildSun();
      this.buildMoon();
      this.buildComets();
      this.buildOrbitalRings();
      this.buildRadarScanner();
      this.buildAtmosphere();
      this.buildMarkers();

      this.onProgress(0.96, 'SYNCHRONIZING ORBITAL RADAR BEACONS');
      this.isReady = true;
      this.updateLayout(this.scrollProgress);
      this.onProgress(1.00, 'TELEMETRY LOCKED // ORBIT ACTIVE');
      this.onReady();
    } catch (err) {
      console.error('Texture loading failure:', err);
      this.onError(err, 'assets');
    }
  }

  buildPlanet(diffuseTex, specularTex, normalTex, cloudTex) {
    // 1. Earth Surface Mesh with full GPU PBR shader, bathymetry, and micro-LOD
    this.earthGeo = new THREE.SphereGeometry(1, 192, 192);
    // WGS84 Physical Oblate Spheroid deformation (polar flattening, equatorial bulge)
    const egAttr = this.earthGeo.attributes.position;
    for (let i = 0; i < egAttr.count; i++) {
      egAttr.setXYZ(
        i,
        egAttr.getX(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_XZ,
        egAttr.getY(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_Y,
        egAttr.getZ(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_XZ
      );
    }
    this.earthGeo.computeVertexNormals();
    this.earthMaterial = new THREE.MeshStandardMaterial({
      map: diffuseTex,
      normalMap: normalTex,
      normalScale: new THREE.Vector2(0.65, 0.65),
      roughness: 0.78,
      metalness: 0.02
    });

    this.earthMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uSpecularMap = { value: specularTex };
      shader.uniforms.uNormalMap = { value: normalTex };
      // Calibrated displacement scale (0.0065) so mountains never pierce cloud shell (r = 1.016)
      shader.uniforms.uDisplacementScale = { value: 0.0065 };
      shader.uniforms.uCloudMap = { value: cloudTex };
      shader.uniforms.uCloudRelativeYaw = { value: 0 };
      shader.uniforms.uSunDirView = { value: this.sunDirView };
      shader.uniforms.uSunDirObject = { value: this.sunDirObject };
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uScrollProgress = { value: 0 };
      shader.uniforms.uRadarSweepAngle = { value: 0 };
      this.earthUniforms = shader.uniforms;

      shader.vertexShader = `
        varying vec3 vPositionLocal;
        varying float vElevation;
        uniform sampler2D uSpecularMap;
        uniform sampler2D uNormalMap;
        uniform float uDisplacementScale;
      ` + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vPositionLocal = position;
        float isWaterV = texture2D(uSpecularMap, uv).r;
        float landMaskV = 1.0 - smoothstep(0.12, 0.32, isWaterV);
        vec4 normSampleV = texture2D(uNormalMap, uv);
        float slopeReliefV = length(normSampleV.xy - vec2(0.5)) * 3.2;
        float peakElevationV = pow(clamp(slopeReliefV, 0.0, 1.0), 1.35) * landMaskV;
        vElevation = peakElevationV;
        transformed += normal * (peakElevationV * uDisplacementScale);
        `
      );

      shader.fragmentShader = `
        uniform sampler2D uSpecularMap;
        uniform sampler2D uCloudMap;
        uniform float uCloudRelativeYaw;
        uniform vec3 uSunDirView;
        uniform vec3 uSunDirObject;
        uniform float uTime;
        uniform float uScrollProgress;
        uniform float uRadarSweepAngle;
        varying vec3 vPositionLocal;
        varying float vElevation;

        float hash12_c(vec2 p) {
          vec3 p3 = fract(vec3(p.xyx) * 0.1031);
          p3 += dot(p3, p3.yzx + 33.33);
          return fract((p3.x + p3.y) * p3.z);
        }

        float hubDist_c(vec2 uv, vec2 center, vec2 scale) {
          vec2 d = (uv - center) / scale;
          return clamp(1.0 - dot(d, d), 0.0, 1.0);
        }
      ` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
#ifdef USE_MAP
        vec4 texColor = texture2D( map, vMapUv );
        vec4 specColor = texture2D( uSpecularMap, vMapUv );

        // Water mask from specular texture (ocean = 1.0, land = 0.0)
        float isWater = smoothstep(0.10, 0.35, specColor.r);

        // 1. Living Biosphere Photographic Calibration (NASA Blue Marble NG)
        // Blue Marble 5400 raw data is dark linear radiometric values:
        vec3 rawMap = texColor.rgb;
        // Photographic exposure curve: lift shadow details, rich dynamic range
        vec3 baseLand = pow(rawMap, vec3(0.80)) * 1.68;
        
        // Elevate living chlorophyll vegetation (Amazon, Congo, Eurasia, tropics):
        float vegLobe = clamp(baseLand.g * 1.35 - max(baseLand.r, baseLand.b) * 1.02, 0.0, 1.0);
        vec3 biosphere = mix(baseLand, baseLand * vec3(0.82, 1.28, 0.88), vegLobe * 0.70);
        // Rich continental contrast: golden Sahara / Arabian deserts, lush river valleys
        biosphere = mix(vec3(dot(biosphere, vec3(0.299, 0.587, 0.114))), biosphere, 1.28);

        // Glacial Ice & Antarctica / Arctic depth:
        // Crystalline ice scattering with subtle glacial blue-white tone instead of flat plastic
        float isPolarIce = smoothstep(0.55, 0.85, (rawMap.r + rawMap.g + rawMap.b) * 0.333) * (1.0 - isWater * 0.75);
        vec3 glacialIce = mix(biosphere, vec3(0.88, 0.94, 1.0), 0.65);
        vec3 naturalLand = mix(biosphere, glacialIce, isPolarIce);

        // 2. High-Depth Oceanic Water (Photorealistic NASA Bathymetry)
        // Deep sapphire & Caribbean/Pacific turquoise reef systems
        vec3 oceanDeep = pow(rawMap, vec3(0.78)) * vec3(0.50, 0.92, 1.95);
        vec3 oceanAbyss = vec3(0.012, 0.048, 0.155);
        vec3 oceanColor = mix(oceanAbyss, oceanDeep, 0.72);
        
        // Turquoise coastal shallows, coral reefs, and continental shelves
        float shelf = clamp(texColor.b * 1.7 - 0.20, 0.0, 1.0);
        vec3 coastalLagoon = vec3(0.04, 0.38, 0.48);
        oceanColor = mix(oceanColor, coastalLagoon, pow(shelf, 3.0) * 0.70);

        vec3 surfaceColor = mix(naturalLand, oceanColor, isWater);

        // Procedural Multi-LOD Micro-Circuit & Infrastructure Synthesis upon Zoom
        float zoomLod = smoothstep(0.18, 0.92, uScrollProgress);
        if (zoomLod > 0.001) {
          vec2 microUv = vMapUv * 3600.0;
          vec2 grid = abs(fract(microUv - 0.5) - 0.5);
          float roadLine = 1.0 - smoothstep(0.0, 0.09, min(grid.x, grid.y));
          float urbanGrid = roadLine * (1.0 - isWater);

          float microTopography = sin(vPositionLocal.x * 90.0 + sin(vPositionLocal.y * 110.0) * 1.8) *
                                  cos(vPositionLocal.z * 95.0 + cos(vPositionLocal.x * 85.0) * 1.8) * 0.08 * (1.0 - isWater);

          vec3 circuitVein = mix(vec3(0.05, 0.10, 0.07), vec3(0.24, 0.40, 0.30), hash12_c(floor(vMapUv * 900.0)));
          surfaceColor = mix(surfaceColor, surfaceColor * (1.0 + microTopography) + circuitVein * urbanGrid * 0.22, zoomLod * 0.60);
        }

        // Cloud cast shadow onto surface
        vec3 N_obj = normalize(vPositionLocal);
        vec3 eastObj = normalize(vec3(-N_obj.z, 0.0, N_obj.x) + vec3(0.0001, 0.0, 0.0));
        vec3 northObj = cross(N_obj, eastObj);
        vec3 sunTan = uSunDirObject - dot(uSunDirObject, N_obj) * N_obj;
        vec2 sunOffsetUV = vec2(dot(sunTan, eastObj), dot(sunTan, northObj)) * 0.0038;

        vec2 cloudUv = vMapUv;
        cloudUv.x = fract(cloudUv.x - uCloudRelativeYaw / 6.2831853);
        vec4 cloudSample = texture2D(uCloudMap, cloudUv + sunOffsetUV);

        float cloudDensity = cloudSample.a;
        if (cloudSample.a >= 0.99 && cloudSample.r < 0.95) {
          cloudDensity = cloudSample.r;
        }

        vec3 N_calc = normalize(vNormal);
        float NdotL_calc = dot(N_calc, uSunDirView);

        // Soft natural cloud shadow
        float shadowDensity = smoothstep(0.20, 0.85, cloudDensity);
        float dayLightMask = smoothstep(0.0, 0.25, NdotL_calc);
        float shadowFactor = 1.0 - shadowDensity * dayLightMask * 0.52;
        surfaceColor *= shadowFactor;

        // PBR Specular Glint of Sunlight sliding over oceans (Fresnel + GGX/Blinn-Phong)
        vec3 V_view = normalize(vViewPosition);
        vec3 L_view = normalize(uSunDirView);
        vec3 H_view = normalize(V_view + L_view);
        float NdotH = max(0.0, dot(N_calc, H_view));
        float VdotH = max(0.0, dot(V_view, H_view));
        float F_water = 0.02 + 0.98 * pow(clamp(1.0 - VdotH, 0.0, 1.0), 5.0);
        float specGlint = pow(NdotH, 120.0);
        vec3 oceanSunGlint = vec3(1.0, 0.98, 0.94) * specGlint * F_water * 4.2 * isWater * max(0.0, NdotL_calc);
        surfaceColor += oceanSunGlint;

        // Realistic Rayleigh sunset scattering along the terminator (soft, natural, physically grounded)
        float twilightBelt = smoothstep(-0.16, 0.02, NdotL_calc) * (1.0 - smoothstep(0.02, 0.22, NdotL_calc));
        vec3 sunsetWarmth = vec3(1.0, 0.48, 0.18);
        surfaceColor += sunsetWarmth * (twilightBelt * 0.16 * surfaceColor);

        // Subtle cosmic earthshine floor so the unlit hemisphere remains a majestic celestial body
        float darkHemisphere = 1.0 - smoothstep(-0.25, 0.10, NdotL_calc);
        surfaceColor += surfaceColor * vec3(0.030, 0.045, 0.075) * darkHemisphere;

        // 3D Mountain topographic peak catch-light
        float peakSunLight = max(0.0, NdotL_calc);
        surfaceColor += vec3(0.24, 0.20, 0.14) * vElevation * peakSunLight * 0.35;

        // Futuristic Planetary Radar Sweep Pulse
        vec3 N_local = normalize(vPositionLocal);
        float surfaceLon = atan(N_local.x, -N_local.z);
        float sweepDiff = fract((surfaceLon - uRadarSweepAngle) / 6.2831853);
        float sweepPulse = exp(-sweepDiff * 9.0) * smoothstep(0.0, 0.035, sweepDiff);
        vec3 radarEmerald = vec3(0.22, 0.95, 0.58);
        float sweepGlow = sweepPulse * (isWater * shelf * 0.72 + (1.0 - isWater) * 0.24);
        surfaceColor += radarEmerald * sweepGlow * 0.38;

        diffuseColor = vec4(surfaceColor, 1.0);
#endif
        `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
        #include <emissivemap_fragment>
        // High-Precision Night City Lights (NASA Black Marble PBR) - ZERO TV-static!
#ifdef USE_MAP
        vec4 specColNight = texture2D(uSpecularMap, vMapUv);
        float isWaterNight = smoothstep(0.18, 0.32, specColNight.r);
        vec3 N_view_em = normalize(vNormal);
        float NdotL_em = dot(N_view_em, uSunDirView);

        // Smooth day-to-night transition without threshold flipping
        float nightMask = (1.0 - smoothstep(-0.16, 0.05, NdotL_em)) * (1.0 - isWaterNight);

        if (nightMask > 0.005) {
          vec2 uv = vMapUv;
          float hub = 0.0;
          // Calibrated real-world demographic density hubs
          hub = max(hub, hubDist_c(uv, vec2(0.53, 0.77), vec2(0.055, 0.050))); // Western/Central Europe
          hub = max(hub, hubDist_c(uv, vec2(0.28, 0.72), vec2(0.040, 0.045))); // US BosWash Corridor
          hub = max(hub, hubDist_c(uv, vec2(0.17, 0.69), vec2(0.025, 0.045))); // US West Coast
          hub = max(hub, hubDist_c(uv, vec2(0.835, 0.67), vec2(0.045, 0.055))); // Japan / East Asia
          hub = max(hub, hubDist_c(uv, vec2(0.71, 0.62), vec2(0.035, 0.045)));  // India / South Asia
          hub = max(hub, hubDist_c(uv, vec2(0.63, 0.67), vec2(0.040, 0.045))); // Middle East / Gulf
          hub = max(hub, hubDist_c(uv, vec2(0.365, 0.36), vec2(0.022, 0.028))); // Brazil Coastal Metropoles
          // Flagship Telemetry Cluster: Central Asia / Kazakhstan / Astana-Almaty Corridor
          hub = max(hub, hubDist_c(uv, vec2(0.698, 0.784), vec2(0.032, 0.036)) * 1.5);

          // Organic logistical highways and grid filaments (no harsh binary noise!)
          float filament1 = pow(clamp(1.0 - abs(sin(uv.x * 580.0 + sin(uv.y * 360.0) * 1.8)), 0.0, 1.0), 16.0);
          float filament2 = pow(clamp(1.0 - abs(cos(uv.y * 520.0 + cos(uv.x * 400.0) * 1.8)), 0.0, 1.0), 16.0);
          float highways = (filament1 + filament2) * 0.75;

          // Stable multi-scale city cluster density (clamped, clean, zero blow-out)
          float microSeed = hash12_c(floor(vMapUv * 900.0));
          float microLights = smoothstep(0.62, 0.98, microSeed) * 0.95;
          float macroSeed = hash12_c(floor(vMapUv * 240.0));
          float macroGlow = smoothstep(0.55, 0.92, macroSeed) * 0.65;
          
          float cityIntensity = clamp((microLights + macroGlow + highways) * hub, 0.0, 1.0);

          // Attenuate beneath clouds
          vec2 clUv = vMapUv;
          clUv.x = fract(clUv.x - uCloudRelativeYaw / 6.2831853);
          vec4 cSample = texture2D(uCloudMap, clUv);
          float clAlpha = cSample.a;
          if (cSample.a >= 0.99 && cSample.r < 0.95) clAlpha = cSample.r;
          float cloudAtten = 1.0 - clamp(clAlpha * 0.85, 0.0, 0.92);

          // Delicate organic electrical grid flicker
          float flicker = 1.0;
          if (uTime > 0.0001) {
            flicker = 0.94 + 0.06 * sin(uTime * 2.2 + hash12_c(floor(vMapUv * 160.0)) * 6.28);
          }

          // Authentic incandescent sodium gold + telemetry emerald accents
          vec3 cityColor = mix(vec3(1.0, 0.74, 0.38), vec3(0.15, 0.98, 0.62), hash12_c(floor(vMapUv * 180.0)) * 0.22);
          
          // Radar sweep surge on city energy grid
          vec3 N_loc = normalize(vPositionLocal);
          float sLon = atan(N_loc.x, -N_loc.z);
          float sDiff = fract((sLon - uRadarSweepAngle) / 6.2831853);
          float sPulse = exp(-sDiff * 9.0) * smoothstep(0.0, 0.035, sDiff);
          float citySurge = 1.0 + sPulse * 0.50;

          totalEmissiveRadiance += cityColor * (cityIntensity * 0.95) * nightMask * cloudAtten * flicker * citySurge;
        }
#endif
        `
      );

      // Roughness modulation: satin glint on ocean, matte on land
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
        #include <roughnessmap_fragment>
        float isWaterRough = smoothstep(0.15, 0.35, texture2D(uSpecularMap, vMapUv).r);
        roughnessFactor = mix(0.88, 0.42, isWaterRough);
        `
      );

      // Metalness modulation
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <metalnessmap_fragment>',
        `
        #include <metalnessmap_fragment>
        float isWaterMetal = smoothstep(0.18, 0.32, texture2D(uSpecularMap, vMapUv).r);
        metalnessFactor = mix(0.02, 0.08, isWaterMetal);
        `
      );

      // Perfectly smooth mirror-liquid ocean normal
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
        #include <normal_fragment_maps>
        float isWaterNorm = smoothstep(0.15, 0.35, texture2D(uSpecularMap, vMapUv).r);
        normal = normalize(mix(normal, normalize(vNormal), isWaterNorm * 0.98));
        `
      );

      // Aerial perspective limb haze & illuminated rim toward sunlight
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        #include <dithering_fragment>
        vec3 V_view_limb = normalize(vViewPosition);
        vec3 N_view_final = normalize(vNormal);
        float NdotV_final = max(0.0, dot(N_view_final, V_view_limb));
        float limbHaze = pow(1.0 - NdotV_final, 4.0);
        float NdotL_final = max(0.0, dot(N_view_final, uSunDirView));
        vec3 hazeColor = mix(vec3(0.04, 0.14, 0.08), vec3(0.24, 0.58, 0.38), pow(NdotL_final, 1.2));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeColor, limbHaze * 0.40);

        float illuminatedRim = pow(1.0 - NdotV_final, 6.5) * pow(NdotL_final, 1.4);
        vec3 paleSageRim = vec3(0.70, 0.88, 0.76);
        gl_FragColor.rgb += paleSageRim * illuminatedRim * 0.45;
        `
      );
    };

    this.earthMesh = new THREE.Mesh(this.earthGeo, this.earthMaterial);
    this.earthMesh.renderOrder = 1;
    (this.earthTiltGroup || this.globeRoot).add(this.earthMesh);

    // 2. High-Fidelity Dynamic Volumetric Cloud Shell (r = 1.016) with Coriolis & Trade Winds Physics
    this.cloudGeoTop = new THREE.SphereGeometry(1.012, 128, 128);
    const cgAttr = this.cloudGeoTop.attributes.position;
    for (let i = 0; i < cgAttr.count; i++) {
      cgAttr.setXYZ(
        i,
        cgAttr.getX(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_XZ,
        cgAttr.getY(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_Y,
        cgAttr.getZ(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_XZ
      );
    }
    this.cloudGeoTop.computeVertexNormals();
    this.cloudMaterialTop = new THREE.MeshStandardMaterial({
      map: cloudTex,
      opacity: 0.86,
      transparent: true,
      depthWrite: false,
      roughness: 0.60,
      metalness: 0.0,
      color: new THREE.Color(0xffffff)
    });

    this.cloudMaterialTop.onBeforeCompile = (shader) => {
      shader.uniforms.uSunDirView = { value: this.sunDirView };
      shader.uniforms.uTime = { value: 0 };
      shader.uniforms.uScrollProgress = { value: 0 };
      this.cloudTopUniforms = shader.uniforms;

      shader.vertexShader = `
        varying vec3 vPositionLocalCloud;
        varying vec2 vCloudUv;
      ` + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vPositionLocalCloud = position;
        vCloudUv = uv;
        `
      );

      shader.fragmentShader = `
        uniform vec3 uSunDirView;
        uniform float uTime;
        uniform float uScrollProgress;
        varying vec3 vPositionLocalCloud;
        varying vec2 vCloudUv;

        float hash3_cloud(vec3 p) {
          p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float noise3_cloud(vec3 x) {
          vec3 p = floor(x);
          vec3 w = fract(x);
          vec3 u = w * w * (3.0 - 2.0 * w);
          float n000 = hash3_cloud(p + vec3(0,0,0));
          float n100 = hash3_cloud(p + vec3(1,0,0));
          float n010 = hash3_cloud(p + vec3(0,1,0));
          float n110 = hash3_cloud(p + vec3(1,1,0));
          float n001 = hash3_cloud(p + vec3(0,0,1));
          float n101 = hash3_cloud(p + vec3(1,0,1));
          float n011 = hash3_cloud(p + vec3(0,1,1));
          float n111 = hash3_cloud(p + vec3(1,1,1));
          return mix(mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
                     mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y), u.z);
        }
      ` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
#ifdef USE_MAP
        // Seamless spherical cloud texture sampling with RepeatWrapping
        vec4 texColor = texture2D(map, vMapUv);

        // Density with organic 3D atmospheric morphing in object space (ZERO seams, zero clamping!)
        float rawDensity = texColor.a;
        if (texColor.a >= 0.99 && texColor.r < 0.95) {
          rawDensity = texColor.r;
        }
        float edgeMorph = (noise3_cloud(vPositionLocalCloud * 11.0 + vec3(uTime * 0.025)) - 0.5) * 0.055;

        // Attenuate solid polar cloud coverage above 52 degrees latitude:
        float lat = abs(normalize(vPositionLocalCloud).y);
        float polarFade = 1.0 - smoothstep(0.52, 0.88, lat) * 0.72;
        float polarBreakup = 0.80 + 0.20 * noise3_cloud(vPositionLocalCloud * 6.5);
        float cloudDensity = smoothstep(0.20 + edgeMorph, 0.76, rawDensity) * polarFade * polarBreakup;

        // Realistic translucent cloud opacity (no solid chalky plaster)
        diffuseColor = vec4(vec3(0.96, 0.97, 1.0), cloudDensity * 0.76);
#endif
        `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        #include <dithering_fragment>
        vec3 N_c = normalize(vNormal);
        vec3 V_c = normalize(vViewPosition);
        float NdotV_c = max(0.0, dot(N_c, V_c));
        float NdotL_c = dot(N_c, uSunDirView);

        // Luminous silver lining (Mie forward scattering) on illuminated cloud edges
        float silverLining = pow(1.0 - NdotV_c, 3.2) * pow(max(0.0, NdotL_c), 1.5);
        vec3 silverColor = vec3(0.96, 0.98, 1.0);

        // Volumetric amber-rose sunset illumination along terminator
        float sunsetGlow = smoothstep(-0.16, 0.04, NdotL_c) * (1.0 - smoothstep(0.04, 0.22, NdotL_c));
        vec3 sunsetCloudColor = vec3(1.0, 0.60, 0.28) * sunsetGlow * 0.35;

        // Smooth day-to-night fade: clouds naturally disappear into darkness on the unlit hemisphere
        float daySun_c = smoothstep(-0.12, 0.18, NdotL_c);
        gl_FragColor.rgb = (gl_FragColor.rgb + silverColor * silverLining * 0.40 + sunsetCloudColor) * daySun_c;
        gl_FragColor.a *= daySun_c;
        `
      );
    };

    this.cloudMeshTop = new THREE.Mesh(this.cloudGeoTop, this.cloudMaterialTop);
    this.cloudMeshTop.renderOrder = 3;
    (this.earthTiltGroup || this.globeRoot).add(this.cloudMeshTop);

    // Keep reference for backward compatibility
    this.cloudMesh = this.cloudMeshTop;

    this.updateLayout(this.scrollProgress);
  }

  buildAtmosphere() {
    // 3. Physically-Grounded Optical Rayleigh & Mie Atmosphere (r=1.045) with Edge Softening
    this.atmosphereGeo = new THREE.SphereGeometry(1.036, 128, 128);
    const atAttr = this.atmosphereGeo.attributes.position;
    for (let i = 0; i < atAttr.count; i++) {
      atAttr.setXYZ(
        i,
        atAttr.getX(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_XZ,
        atAttr.getY(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_Y,
        atAttr.getZ(i) * RADAR_BOUNDS.EARTH_OBLATENESS_SCALE_XZ
      );
    }
    this.atmosphereGeo.computeVertexNormals();

    const atmosphereVertex = `
      varying vec3 vNormalView;
      varying vec3 vPositionView;

      void main() {
        vNormalView = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vPositionView = mvPosition.xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `;

    const atmosphereFragment = `
      uniform vec3 uSunDirView;
      varying vec3 vNormalView;
      varying vec3 vPositionView;

      void main() {
        vec3 V = normalize(-vPositionView);
        vec3 N = normalize(vNormalView);

        float rOuter = 1.036;
        float rInner = 1.000;

        float cosV = clamp(abs(dot(V, N)), 0.0, 1.0);
        float d = rOuter * sqrt(max(0.0, 1.0 - cosV * cosV));

        float pathLength = 0.0;
        if (d < rInner) {
          pathLength = (rOuter * cosV) - sqrt(max(0.0, rInner * rInner - d * d));
        } else {
          pathLength = 2.0 * sqrt(max(0.0, rOuter * rOuter - d * d));
        }

        float opticalThickness = clamp(pathLength / (2.0 * sqrt(rOuter * rOuter - rInner * rInner)), 0.0, 1.0);

        float sunFacing = dot(N, -uSunDirView);
        float sunIllum = smoothstep(-0.20, 0.28, -sunFacing);

        float cosSunView = dot(V, uSunDirView);
        float rayleighPhase = 0.75 * (1.0 + cosSunView * cosSunView);

        float g = 0.78;
        float miePhase = (1.0 - g * g) / pow(max(0.001, 1.0 + g * g - 2.0 * g * cosSunView), 1.5);

        float limbGlow = pow(clamp(1.0 - cosV, 0.0, 1.0), 3.2);
        
        // Ethereal celestial sapphire-cyan limb (NASA Apollo / Blue Marble)
        vec3 rayleighColor = mix(vec3(0.08, 0.48, 0.98), vec3(0.18, 0.78, 1.0), smoothstep(rInner, rOuter, d));
        vec3 mieColor = vec3(0.90, 0.98, 1.0);

        // Sunset twilight arc along terminator
        float twilight = smoothstep(-0.18, 0.06, -sunFacing) * (1.0 - smoothstep(0.04, 0.24, -sunFacing));
        vec3 twilightColor = vec3(1.0, 0.48, 0.16);

        vec3 scattering = (rayleighColor * rayleighPhase + mieColor * miePhase * 0.40) * opticalThickness * sunIllum;
        scattering += twilightColor * twilight * opticalThickness * 0.35;

        // Soft exponential fade to zero at outer boundary (ZERO hard circular cutoff!)
        float edgeSoftness = smoothstep(rOuter, rOuter - 0.012, d);
        float alpha = clamp(opticalThickness * limbGlow * 2.8 * sunIllum * edgeSoftness, 0.0, 0.96);
        gl_FragColor = vec4(scattering, alpha);
      }
    `;

    this.atmosphereMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uSunDirView: { value: this.sunDirView }
      },
      vertexShader: atmosphereVertex,
      fragmentShader: atmosphereFragment,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.atmosphereUniforms = this.atmosphereMaterial.uniforms;

    this.atmosphereMesh = new THREE.Mesh(this.atmosphereGeo, this.atmosphereMaterial);
    this.atmosphereMesh.renderOrder = 10;
    (this.earthTiltGroup || this.globeRoot).add(this.atmosphereMesh);
  }

  buildStarfield() {
    this.spaceEnvGroup = new THREE.Group();

    // 1. High-Precision 3D Deep Space Celestial Dome (Milky Way with 6-Octave Simplex FBM, Domain Warping & Dithering)
    const domeGeo = new THREE.SphereGeometry(220, 96, 64);
    const domeMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }
      },
      vertexShader: `
        varying vec3 vLocalDir;
        void main() {
          vLocalDir = normalize(position);
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform float uTime;
        varying vec3 vLocalDir;

        // Fast high-precision 3D hash & simplex-style noise
        vec3 mod289_3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 mod289_4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 permute4(vec4 x) { return mod289_4(((x * 34.0) + 1.0) * x); }
        vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

        float snoise3(vec3 v) {
          const vec2 C = vec2(1.0/6.0, 1.0/3.0);
          const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

          vec3 i  = floor(v + dot(v, C.yyy));
          vec3 x0 = v - i + dot(i, C.xxx);

          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min(g.xyz, l.zxy);
          vec3 i2 = max(g.xyz, l.zxy);

          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy;
          vec3 x3 = x0 - D.yyy;

          i = mod289_3(i);
          vec4 p = permute4(permute4(permute4(
                     i.z + vec4(0.0, i1.z, i2.z, 1.0))
                   + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                   + i.x + vec4(0.0, i1.x, i2.x, 1.0));

          float n_ = 0.142857142857;
          vec3  ns = n_ * D.wyz - D.xzx;

          vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_);

          vec4 x = x_ *ns.x + ns.yyyy;
          vec4 y = y_ *ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);

          vec4 b0 = vec4(x.xy, y.xy);
          vec4 b1 = vec4(x.zw, y.zw);

          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));

          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;

          vec3 p0 = vec3(a0.xy, h.x);
          vec3 p1 = vec3(a0.zw, h.y);
          vec3 p2 = vec3(a1.xy, h.z);
          vec3 p3 = vec3(a1.zw, h.w);

          vec4 norm = taylorInvSqrt4(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
          p0 *= norm.x;
          p1 *= norm.y;
          p2 *= norm.z;
          p3 *= norm.w;

          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
        }

        float fbm6_sky(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          vec3 shift = vec3(85.0, 42.0, 19.0);
          for (int i = 0; i < 6; ++i) {
            v += a * snoise3(p);
            p = p * 2.04 + shift;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 dir = normalize(vLocalDir);

          // Galactic Plane inclined at 62.87 degrees
          vec3 gNormal = normalize(vec3(0.46, 0.82, 0.34));
          float sinLat = dot(dir, gNormal);

          vec3 gU = normalize(cross(vec3(0.0, 1.0, 0.0), gNormal));
          vec3 gV = cross(gNormal, gU);
          float gLon = atan(dot(dir, gV), dot(dir, gU));

          // Domain Warping for organic galactic spine & cosmic filamentary clouds
          vec3 qWarp = vec3(
            fbm6_sky(dir * 2.8),
            fbm6_sky(dir * 2.8 + vec3(5.2, 1.3, 2.8)),
            fbm6_sky(dir * 2.8 + vec3(1.7, 9.2, 0.5))
          );
          vec3 rWarp = vec3(
            fbm6_sky(dir * 3.5 + 2.5 * qWarp + vec3(1.7, 9.2, 0.15)),
            fbm6_sky(dir * 3.5 + 2.5 * qWarp + vec3(8.3, 2.8, 3.1)),
            fbm6_sky(dir * 3.5 + 2.5 * qWarp + vec3(3.2, 1.7, 7.4))
          );
          float warpedNoise = fbm6_sky(dir * 4.2 + 3.2 * rWarp);

          float spineWarp = (qWarp.x - 0.5) * 0.09;
          float latDist = abs(sinLat + spineWarp);

          // Tight, structured Milky Way arch
          float diskCore = exp(-pow(latDist / 0.11, 2.0));
          float diskHalo = exp(-pow(latDist / 0.24, 2.0));

          // Fine filamentary stellar clouds & Great Dark Rift dust lanes
          float fineClouds = (warpedNoise * 0.5 + 0.5);
          float dustRift = smoothstep(0.44, 0.68, fbm6_sky(dir * 8.5 + vec3(0.0, 1.4, -0.8))) * exp(-pow(latDist / 0.075, 2.0));

          // Galactic Center (Sagittarius A* cluster)
          vec3 coreDir = normalize(vec3(-0.42, 0.26, -0.87));
          float coreAlignment = max(0.0, dot(dir, coreDir));
          float coreRadiance = pow(coreAlignment, 14.0) * 1.8 * diskCore;

          // Authentic Deep Space Void Palette (NASA Deep Space / Webb Observatory Calibration):
          // Deep crystalline void, subtle galactic starlight dust, dark molecular rift lanes
          vec3 colVoid = vec3(0.0008, 0.0012, 0.0028);
          vec3 colGalacticCore = vec3(0.85, 0.72, 0.54); // Sagittarius A* starlight cluster
          vec3 colStarlightHaze = vec3(0.08, 0.10, 0.18); // Subdued stellar diffusion
          vec3 colCosmicDust = vec3(0.035, 0.022, 0.045); // Warm interstellar dust

          vec3 col = colVoid;
          // Delicate starlight halo along galactic plane
          col += diskHalo * mix(colStarlightHaze, colCosmicDust, warpedNoise * 0.5 + 0.5) * 0.45 * (0.4 + fineClouds * 0.6);
          // Core starlight glow
          col += diskCore * mix(vec3(0.04, 0.06, 0.12), colGalacticCore, 0.45) * 0.40;
          col += coreRadiance * colGalacticCore * 0.75;

          // Dark interstellar dust absorption
          col *= (1.0 - dustRift * 0.90);

          // Micro-stellar powder
          float microStarField = pow(max(0.0, snoise3(dir * 95.0)), 6.0) * diskCore * 0.95;
          col += vec3(0.90, 0.94, 1.0) * microStarField;

          // Dithering to eliminate color banding on 8-bit displays
          float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
          col += (dither - 0.5) * (1.5 / 255.0);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      depthTest: false
    });

    this.celestialDomeMesh = new THREE.Mesh(domeGeo, domeMat);
    this.celestialDomeMesh.renderOrder = -200;
    this.celestialUniforms = domeMat.uniforms;
    this.scene.add(this.celestialDomeMesh);

    // 2. LAYER 1: Deep Galactic Background Stars (15,000 particles) with B-V Color Temperatures
    const deepCount = 15000;
    const deepPos = new Float32Array(deepCount * 3);
    const deepCols = new Float32Array(deepCount * 3);
    const deepSizes = new Float32Array(deepCount);
    const deepOpacities = new Float32Array(deepCount);
    const deepSeeds = new Float32Array(deepCount);

    const gNormalVec = new THREE.Vector3(0.46, 0.82, 0.34).normalize();
    const baseU = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), gNormalVec).normalize();
    const baseV = new THREE.Vector3().crossVectors(gNormalVec, baseU).normalize();

    for (let i = 0; i < deepCount; i++) {
      let theta, phi;
      if (Math.random() < 0.65) {
        const diskAngle = Math.random() * Math.PI * 2;
        const diskSpread = (Math.random() - 0.5) * 0.28;
        const pDisk = new THREE.Vector3()
          .addScaledVector(baseU, Math.cos(diskAngle))
          .addScaledVector(baseV, Math.sin(diskAngle))
          .addScaledVector(gNormalVec, diskSpread)
          .normalize();
        phi = Math.acos(pDisk.y);
        theta = Math.atan2(pDisk.x, pDisk.z);
      } else {
        theta = 2 * Math.PI * Math.random();
        phi = Math.acos(2 * Math.random() - 1);
      }

      const dist = 75.0 + Math.random() * 65.0;
      deepPos[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      deepPos[i * 3 + 1] = dist * Math.sin(phi) * Math.sin(theta);
      deepPos[i * 3 + 2] = dist * Math.cos(phi);

      const colorRoll = Math.random();
      let r = 0.82, g = 0.88, b = 1.0;
      if (colorRoll < 0.16) {
        r = 0.62; g = 0.72; b = 1.0; // O/B blue giants
      } else if (colorRoll < 0.55) {
        r = 0.82; g = 0.88; b = 1.0; // A/F white
      } else if (colorRoll < 0.80) {
        r = 1.0; g = 0.96; b = 0.90; // G yellow
      } else if (colorRoll < 0.95) {
        r = 1.0; g = 0.78; b = 0.42; // K orange
      } else {
        r = 1.0; g = 0.52; b = 0.38; // M red
      }

      deepCols[i * 3] = r;
      deepCols[i * 3 + 1] = g;
      deepCols[i * 3 + 2] = b;

      deepSizes[i] = 1.1 + Math.random() * 1.8;
      deepOpacities[i] = 0.45 + Math.random() * 0.55;
      deepSeeds[i] = Math.random();
    }

    const deepGeo = new THREE.BufferGeometry();
    deepGeo.setAttribute('position', new THREE.BufferAttribute(deepPos, 3));
    deepGeo.setAttribute('aColor', new THREE.BufferAttribute(deepCols, 3));
    deepGeo.setAttribute('aSize', new THREE.BufferAttribute(deepSizes, 1));
    deepGeo.setAttribute('aOpacity', new THREE.BufferAttribute(deepOpacities, 1));
    deepGeo.setAttribute('aSeed', new THREE.BufferAttribute(deepSeeds, 1));

    const deepMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }
      },
      vertexShader: `
        attribute float aOpacity;
        attribute float aSize;
        attribute vec3 aColor;
        attribute float aSeed;
        uniform float uTime;
        varying float vOpacity;
        varying vec3 vColor;

        void main() {
          vColor = aColor;
          float twinkle = 0.80 + 0.20 * sin(uTime * (1.6 + aSeed * 2.8) + aSeed * 6.28);
          vOpacity = aOpacity * twinkle;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = max(1.1, aSize * (42.0 / max(1.0, -mvPos.z)));
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vOpacity;
        varying vec3 vColor;
        void main() {
          vec2 coord = gl_PointCoord - vec2(0.5);
          float dist = length(coord);
          if (dist > 0.5) discard;
          float glow = pow(smoothstep(0.5, 0.01, dist), 2.8);
          gl_FragColor = vec4(vColor, glow * vOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.deepStarsMesh = new THREE.Points(deepGeo, deepMat);
    this.deepStarsUniforms = deepMat.uniforms;
    this.spaceEnvGroup.add(this.deepStarsMesh);

    // 3. LAYER 2: Mid-Field Constellations & Prominent Bright Stars (7,000 particles) with 4-point telescope flares
    const midCount = 7000;
    const midPos = new Float32Array(midCount * 3);
    const midCols = new Float32Array(midCount * 3);
    const midSizes = new Float32Array(midCount);
    const midOpacities = new Float32Array(midCount);
    const midSeeds = new Float32Array(midCount);
    const midBrights = new Float32Array(midCount);

    for (let i = 0; i < midCount; i++) {
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);
      const dist = 28.0 + Math.random() * 37.0;

      midPos[i * 3] = dist * Math.sin(phi) * Math.cos(theta);
      midPos[i * 3 + 1] = dist * Math.sin(phi) * Math.sin(theta);
      midPos[i * 3 + 2] = dist * Math.cos(phi);

      const colorRoll = Math.random();
      let r = 0.85, g = 0.90, b = 1.0;
      if (colorRoll < 0.20) {
        r = 0.65; g = 0.78; b = 1.0; // Blue giants
      } else if (colorRoll < 0.60) {
        r = 0.88; g = 0.92; b = 1.0; // White
      } else if (colorRoll < 0.85) {
        r = 1.0; g = 0.94; b = 0.85; // Solar yellow
      } else {
        r = 1.0; g = 0.72; b = 0.45; // Orange/red
      }

      midCols[i * 3] = r;
      midCols[i * 3 + 1] = g;
      midCols[i * 3 + 2] = b;

      const sizeRoll = Math.random();
      let size = 1.8 + Math.random() * 2.0;
      let isBright = 0.0;
      if (sizeRoll > 0.975) {
        size = 6.4 + Math.random() * 3.6;
        isBright = 1.0;
      } else if (sizeRoll > 0.88) {
        size = 3.2 + Math.random() * 2.4;
      }
      midSizes[i] = size;
      midBrights[i] = isBright;
      midOpacities[i] = 0.55 + Math.random() * 0.45;
      midSeeds[i] = Math.random();
    }

    const midGeo = new THREE.BufferGeometry();
    midGeo.setAttribute('position', new THREE.BufferAttribute(midPos, 3));
    midGeo.setAttribute('aColor', new THREE.BufferAttribute(midCols, 3));
    midGeo.setAttribute('aSize', new THREE.BufferAttribute(midSizes, 1));
    midGeo.setAttribute('aOpacity', new THREE.BufferAttribute(midOpacities, 1));
    midGeo.setAttribute('aSeed', new THREE.BufferAttribute(midSeeds, 1));
    midGeo.setAttribute('aIsBright', new THREE.BufferAttribute(midBrights, 1));

    const midMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }
      },
      vertexShader: `
        attribute float aOpacity;
        attribute float aSize;
        attribute vec3 aColor;
        attribute float aSeed;
        attribute float aIsBright;
        uniform float uTime;
        varying float vOpacity;
        varying vec3 vColor;
        varying float vIsBright;

        void main() {
          vColor = aColor;
          vIsBright = aIsBright;
          float twinkle = 0.82 + 0.18 * sin(uTime * (2.2 + aSeed * 3.4) + aSeed * 6.28);
          vOpacity = aOpacity * twinkle;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = max(1.2, aSize * (48.0 / max(1.5, -mvPos.z)));
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vOpacity;
        varying vec3 vColor;
        varying float vIsBright;

        void main() {
          vec2 coord = gl_PointCoord - vec2(0.5);
          float dist = length(coord);
          if (dist > 0.5) discard;

          float core = smoothstep(0.5, 0.02, dist);
          float glow = pow(core, 2.4);

          float crossGlow = 0.0;
          if (vIsBright > 0.5) {
            float crossX = exp(-abs(coord.y) * 42.0) * exp(-abs(coord.x) * 3.2);
            float crossY = exp(-abs(coord.x) * 42.0) * exp(-abs(coord.y) * 3.2);
            crossGlow = (crossX + crossY) * 0.95;
          }

          float finalAlpha = clamp((glow + crossGlow) * vOpacity, 0.0, 1.0);
          gl_FragColor = vec4(vColor * (1.0 + crossGlow * 0.5), finalAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.midStarsMesh = new THREE.Points(midGeo, midMat);
    this.midStarsUniforms = midMat.uniforms;
    this.spaceEnvGroup.add(this.midStarsMesh);

    // 4. LAYER 3: Near-Orbital Stardust & Micrometeoroids (1,800 particles) with Live 3D Flight Parallax
    const dustCount = 1800;
    const dustPos = new Float32Array(dustCount * 3);
    const dustVel = new Float32Array(dustCount * 3);
    const dustSizes = new Float32Array(dustCount);
    const dustAlphas = new Float32Array(dustCount);
    const dustSeeds = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.4 + Math.pow(Math.random(), 1.5) * 11.5;

      dustPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      dustPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      dustPos[i * 3 + 2] = r * Math.cos(phi);

      dustVel[i * 3] = (Math.random() - 0.5) * 0.08;
      dustVel[i * 3 + 1] = (Math.random() - 0.5) * 0.06;
      dustVel[i * 3 + 2] = (Math.random() - 0.5) * 0.08;

      dustSizes[i] = 1.8 + Math.random() * 3.2;
      dustAlphas[i] = 0.35 + Math.random() * 0.55;
      dustSeeds[i] = Math.random();
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('aVelocity', new THREE.BufferAttribute(dustVel, 3));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
    dustGeo.setAttribute('aAlpha', new THREE.BufferAttribute(dustAlphas, 1));
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeeds, 1));

    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScrollProgress: { value: 0 }
      },
      vertexShader: `
        attribute vec3 aVelocity;
        attribute float aSize;
        attribute float aAlpha;
        attribute float aSeed;
        uniform float uTime;
        uniform float uScrollProgress;
        varying float vAlpha;
        varying float vDist;

        void main() {
          // Cyclic bounding volume [-14.0, 14.0] across all 3 spatial axes so particles never drift away
          vec3 p = position + aVelocity * uTime;
          p.z += uScrollProgress * 12.0 * (0.40 + aSeed * 0.80);
          p = mod(p + vec3(14.0), 28.0) - vec3(14.0);

          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          vDist = -mvPos.z;

          float bokeh = max(1.2, (12.0 / max(0.8, vDist)));
          gl_PointSize = clamp(aSize * bokeh, 1.5, 24.0);

          float nearFade = smoothstep(0.8, 2.5, vDist);
          vAlpha = aAlpha * nearFade * (0.85 + 0.15 * sin(uTime * 2.0 + aSeed * 6.28));

          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying float vDist;

        void main() {
          vec2 coord = gl_PointCoord - vec2(0.5);
          float d = length(coord);
          if (d > 0.5) discard;

          float softCore = smoothstep(0.5, 0.05, d);
          float intensity = pow(softCore, 1.8);

          vec3 dustColor = mix(vec3(0.92, 0.98, 1.0), vec3(0.35, 1.0, 0.72), 0.22);
          gl_FragColor = vec4(dustColor, intensity * vAlpha * 0.75);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.foregroundDustMesh = new THREE.Points(dustGeo, dustMat);
    this.foregroundDustUniforms = dustMat.uniforms;
    this.spaceEnvGroup.add(this.foregroundDustMesh);

    // 5. LAYER 4: 3D Volumetric Nebula Clouds (Procedural Billboard Clusters)
    this.volumetricNebulaGroup = new THREE.Group();
    const nebTex = this.createProceduralNebulaTexture();
    this.nebulaTexture = nebTex;
    const nebGeo = new THREE.PlaneGeometry(35, 35);
    
    const nebulaConfigs = [
      { pos: [-35, 18, -45], scale: 1.4, color: 0x00d4ff, opacity: 0.18, rot: 0.4 },
      { pos: [38, -14, -55], scale: 1.6, color: 0x8a2be2, opacity: 0.16, rot: 1.2 },
      { pos: [-24, -28, -40], scale: 1.2, color: 0x00ff88, opacity: 0.12, rot: 2.1 },
      { pos: [45, 22, -60], scale: 1.5, color: 0x4169e1, opacity: 0.19, rot: 0.8 },
      { pos: [-48, -10, -70], scale: 1.8, color: 0x9932cc, opacity: 0.15, rot: 2.7 },
      { pos: [15, 35, -50], scale: 1.3, color: 0x00f0ff, opacity: 0.16, rot: 1.5 },
      { pos: [-15, 40, -65], scale: 1.7, color: 0xba55d3, opacity: 0.14, rot: 3.1 },
      { pos: [28, -32, -45], scale: 1.4, color: 0x00e5ff, opacity: 0.15, rot: 0.6 }
    ];

    // Billboard nebula planes omitted in favor of clean deep space void
    // this.volumetricNebulaGroup remains an empty group for safe lifecycle management

    this.spaceEnvGroup.add(this.volumetricNebulaGroup);
    this.scene.add(this.spaceEnvGroup);
  }

  createProceduralNebulaTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.25, 'rgba(230, 245, 255, 0.55)');
    grad.addColorStop(0.55, 'rgba(180, 220, 255, 0.20)');
    grad.addColorStop(0.85, 'rgba(120, 180, 255, 0.04)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }

  buildSun() {
    // Physical Sun with Optical Corona, 6 Diffraction Spikes, and Anamorphic Streak
    const sunDist = 55.0;
    const sunPos = this.sunPosition.clone().normalize().multiplyScalar(sunDist);

    const sunGeo = new THREE.PlaneGeometry(24, 24);
    const sunMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSunColorCore: { value: new THREE.Color(0xffffff) },
        uSunColorCorona: { value: new THREE.Color(0xffaa3b) }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunColorCore;
        uniform vec3 uSunColorCorona;
        varying vec2 vUv;

        void main() {
          vec2 p = vUv - vec2(0.5);
          float dist = length(p);
          if (dist > 0.5) discard;

          float angle = atan(p.y, p.x);

          // 1. Blinding Photosphere Core with physical limb darkening
          float rSun = 0.080;
          float mu = 0.0;
          float photosphere = 0.0;
          if (dist < rSun) {
            mu = sqrt(max(0.0, 1.0 - pow(dist / rSun, 2.0)));
            // Limb darkening law: 0.4 + 0.6 * mu
            photosphere = (0.4 + 0.6 * mu) * pow(mu, 0.35) * 4.5;
          }

          // 2. Inner dynamic chromosphere & plasma granulation
          float plasmaTurb = sin(angle * 6.0 + uTime * 2.2) * cos(angle * 12.0 - uTime * 1.8);
          float innerCorona = exp(-max(0.0, dist - rSun * 0.75) * 18.0) * (1.3 + 0.18 * plasmaTurb);

          // 3. Dynamic outer solar corona & streamers
          float streamWave = sin(angle * 4.0 + sin(angle * 8.0) * 0.5 + uTime * 0.8);
          float streamers = pow(abs(cos(angle * 3.0 + streamWave * 0.35)), 36.0) * exp(-dist * 4.4) * 1.25;

          // 4. Space telescope 6-point diffraction spikes (from hexagonal/tripod mirror struts)
          float spike1 = pow(abs(cos(angle)), 52.0);
          float spike2 = pow(abs(cos(angle - 1.047197)), 52.0); // 60 deg
          float spike3 = pow(abs(cos(angle + 1.047197)), 52.0); // -60 deg
          float hexSpikes = (spike1 + spike2 + spike3) * exp(-dist * 3.4) * 1.4;

          // 5. Anamorphic horizontal lens flare streak (space optical artifact)
          float anamorphicStreak = exp(-abs(p.y) * 85.0) * exp(-abs(p.x) * 1.6) * 1.1;

          // 6. Optical Airy ring & wide halo glow
          float haloRing = exp(-pow((dist - 0.22) / 0.038, 2.0)) * 0.35;
          float wideGlow = exp(-dist * 2.8) * 0.55;

          // Total intensity
          float intensity = photosphere + innerCorona + streamers + hexSpikes + anamorphicStreak + haloRing + wideGlow;

          // Chromatic spectral blending
          vec3 colCore = vec3(1.0, 1.0, 1.0) * 3.5;
          vec3 colCorona = vec3(1.0, 0.74, 0.32);
          vec3 colSpikes = vec3(1.0, 0.88, 0.68);
          vec3 colOuter = vec3(0.96, 0.48, 0.18);

          vec3 col = colOuter * (wideGlow + haloRing);
          col += colCorona * (innerCorona + streamers);
          col += colSpikes * (hexSpikes + anamorphicStreak);
          col = mix(col, colCore, smoothstep(0.0, 0.05, photosphere));

          // Subtle living plasma shimmer
          if (uTime > 0.0001) {
            col *= 0.97 + 0.03 * sin(uTime * 3.0 + angle * 4.0);
          }

          gl_FragColor = vec4(col, clamp(intensity * 0.85, 0.0, 1.0));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });

    this.sunMaterial = sunMat;
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.sunMesh.position.copy(sunPos);
    this.sunMesh.renderOrder = 0;
    this.scene.add(this.sunMesh);
  }

  buildMoon() {
    // Procedural 3D Moon with Lunar Maria FBM Shader and Earthshine
    this.moonGeo = new THREE.SphereGeometry(0.15, 64, 64);
    this.moonPos = new THREE.Vector3(-8.8, 4.4, -12.5);

    const moonVertex = `
      varying vec3 vNormalView;
      varying vec3 vPositionLocal;
      void main() {
        vNormalView = normalize(normalMatrix * normal);
        vPositionLocal = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const moonFragment = `
      uniform vec3 uSunDirView;
      uniform vec3 uEarthshineColor;
      varying vec3 vNormalView;
      varying vec3 vPositionLocal;

      float hash3_m(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3_m(vec3 x) {
        vec3 p = floor(x);
        vec3 w = fract(x);
        vec3 u = w * w * (3.0 - 2.0 * w);
        float n000 = hash3_m(p + vec3(0.0, 0.0, 0.0));
        float n100 = hash3_m(p + vec3(1.0, 0.0, 0.0));
        float n010 = hash3_m(p + vec3(0.0, 1.0, 0.0));
        float n110 = hash3_m(p + vec3(1.0, 1.0, 0.0));
        float n001 = hash3_m(p + vec3(0.0, 0.0, 1.0));
        float n101 = hash3_m(p + vec3(1.0, 0.0, 1.0));
        float n011 = hash3_m(p + vec3(0.0, 1.0, 1.0));
        float n111 = hash3_m(p + vec3(1.0, 1.0, 1.0));
        return mix(
          mix(mix(n000, n100, u.x), mix(n010, n110, u.x), u.y),
          mix(mix(n001, n101, u.x), mix(n011, n111, u.x), u.y),
          u.z
        );
      }

      float fbm3_m(vec3 p) {
        float f = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          f += amp * noise3_m(p);
          p *= 2.04;
          amp *= 0.5;
        }
        return f;
      }

      void main() {
        vec3 N = normalize(vNormalView);
        float NdotL = dot(N, uSunDirView);

        float n = fbm3_m(vPositionLocal * 26.0);
        float craters = pow(fbm3_m(vPositionLocal * 75.0), 2.2) * 0.28;
        vec3 mariaColor = vec3(0.12, 0.13, 0.125);
        vec3 highlandColor = vec3(0.48, 0.51, 0.49);
        vec3 albedo = mix(mariaColor, highlandColor, smoothstep(0.38, 0.65, n)) + craters;

        float sunIllum = smoothstep(-0.06, 0.18, NdotL);
        vec3 directSun = albedo * (max(0.0, NdotL) * 0.95 + 0.05) * sunIllum;

        float nightMask = 1.0 - smoothstep(-0.16, 0.08, NdotL);
        vec3 earthshine = albedo * uEarthshineColor * nightMask * 0.42;

        gl_FragColor = vec4(directSun + earthshine, 1.0);
      }
    `;

    this.moonMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uSunDirView: { value: this.sunDirView },
        uEarthshineColor: { value: new THREE.Color(0x327f52) }
      },
      vertexShader: moonVertex,
      fragmentShader: moonFragment,
      depthWrite: true,
      depthTest: true
    });

    this.moonMesh = new THREE.Mesh(this.moonGeo, this.moonMaterial);
    this.moonMesh.position.copy(this.moonPos);
    this.moonMesh.renderOrder = 1;
    this.spaceEnvGroup.add(this.moonMesh);
  }

  buildComets() {
    this.cometGroup = new THREE.Group();
    this.meteors = [];
    this.spaceEnvGroup.add(this.cometGroup);
  }

  buildOrbitalRings() {
    // Orbital Telemetry Tracks with Dashed Scanning Pulses
    this.orbitalRingsGroup = new THREE.Group();
    const ringSpecs = [
      { radius: 1.12, inclination: 0.42, speed: 0.85, opacity: 0.18, segments: 160 },
      { radius: 1.25, inclination: -0.58, speed: 0.65, opacity: 0.14, segments: 192 }
    ];

    this.ringUniforms = [];

    ringSpecs.forEach((spec) => {
      const points = [];
      const angles = [];
      for (let i = 0; i <= spec.segments; i++) {
        const theta = (i / spec.segments) * Math.PI * 2;
        points.push(new THREE.Vector3(spec.radius * Math.cos(theta), 0, spec.radius * Math.sin(theta)));
        angles.push(theta);
      }

      const geo = new THREE.BufferGeometry().setFromPoints(points);
      geo.setAttribute('aAngle', new THREE.Float32BufferAttribute(angles, 1));

      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(0x52df8f) },
          uOpacity: { value: spec.opacity },
          uSpeed: { value: spec.speed }
        },
        vertexShader: `
          attribute float aAngle;
          varying float vAngle;
          void main() {
            vAngle = aAngle;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColor;
          uniform float uOpacity;
          uniform float uSpeed;
          varying float vAngle;

          void main() {
            // Elegant smooth dashed telemetry modulation without harsh discard
            float tick = smoothstep(0.12, 0.45, sin(vAngle * 32.0)) * 0.35 + 0.65;
            float pulse = pow(max(0.0, sin(vAngle - uTime * uSpeed)), 24.0);
            float alpha = uOpacity * (tick * 0.55 + pulse * 2.6);
            vec3 col = mix(uColor, vec3(0.95, 1.0, 0.98), pulse * 0.7);

            gl_FragColor = vec4(col, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });

      const ringLine = new THREE.Line(geo, mat);
      ringLine.rotation.x = spec.inclination;
      this.orbitalRingsGroup.add(ringLine);
      this.ringUniforms.push(mat.uniforms);
    });

    this.globeRoot.add(this.orbitalRingsGroup);
  }

  buildRadarScanner() {
    this.radarScannerGroup = new THREE.Group();
    this.radarScannerMesh = null;
    this.earthMesh.add(this.radarScannerGroup);
  }

  buildMarkers() {
    // 5. Holographic Surface-Conformal Radar Beacons (Clean Sonar Rings, NO dash ticks)
    this.markersGroup = new THREE.Group();
    this.earthMesh.add(this.markersGroup);

    this.beaconSpikes = [];
    this.geodesicArcsGroup = new THREE.Group();
    this.geodesicArcMeshes = [];

    TOPICS.forEach((topic) => {
      if (!topic.coordinates) return;
      const { lat, lon } = topic.coordinates;
      const pos = latLonToVector3(lat, lon, 1.003);
      const normal = pos.clone().normalize();

      const markerGroup = new THREE.Group();
      markerGroup.position.copy(pos);
      markerGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
      markerGroup.renderOrder = 5;

      // 1. High-precision central glowing emerald core dot
      const dotGeo = new THREE.CircleGeometry(0.007, 24);
      const dotMat = new THREE.MeshBasicMaterial({
        color: 0x00ff88,
        transparent: true,
        opacity: 0.95,
        depthTest: true,
        depthWrite: false
      });
      const dotMesh = new THREE.Mesh(dotGeo, dotMat);
      dotMesh.renderOrder = 5;
      markerGroup.add(dotMesh);

      // 2. Primary expanding holographic sonar wave ring
      const ringGeo = new THREE.RingGeometry(0.0085, 0.0125, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x00ff88,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthTest: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.renderOrder = 5;
      markerGroup.add(ringMesh);

      // 3. Secondary expanding holographic sonar wave ring
      const ring2Geo = new THREE.RingGeometry(0.0085, 0.0115, 48);
      const ring2Mat = new THREE.MeshBasicMaterial({
        color: 0x0df0d0,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthTest: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const ring2Mesh = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2Mesh.renderOrder = 5;
      markerGroup.add(ring2Mesh);

      this.markersGroup.add(markerGroup);
      this.markerMeshes.set(topic.id, {
        topicId: topic.id,
        coordinates: topic.coordinates,
        group: markerGroup,
        dotMesh,
        ringMesh,
        ring2Mesh,
        dotMat,
        ringMat,
        ring2Mat
      });
    });
  }

  setPrefersReducedMotion(enabled) {
    this.prefersReducedMotion = enabled;
    if (enabled) {
      this.idleResumeWeight = 0;
      this.autoEarthYaw = 0;
      this.cloudRelativeYaw = 0;
      if (this.starfieldUniforms) {
        this.starfieldUniforms.uTime.value = 0;
      }
    }
    this.updateLayout(this.scrollProgress);
  }

  updateLayout(scrollProgress) {
    this.scrollProgress = scrollProgress;
    this.isMobile = window.innerWidth < 900;

    // Under reduced motion: keep stable resting composition without translation flight
    const effectiveProgress = this.prefersReducedMotion ? 1.0 : easeOutCubic(scrollProgress);

    const fovRad = (this.cameraFov * Math.PI) / 180;
    const aspect = this.camera.aspect;
    const width = window.innerWidth;
    const height = window.innerHeight;

    // Calculate responsive globe radius: starts small in deep space (0.14vh) and zooms to 0.76vh diameter!
    const targetRadius = calculateResponsiveGlobeRadius(
      width,
      height,
      this.isMobile,
      effectiveProgress,
      fovRad,
      this.cameraDistance
    );

    // Calculate screen centers (always centered horizontally at 50vw)
    const center = calculateScreenCenter(this.isMobile, effectiveProgress);
    const worldOffset = calculateWorldOffset(
      center.xNorm,
      center.yNorm,
      fovRad,
      aspect,
      this.cameraDistance
    );

    this.globeRoot.position.set(worldOffset.x, worldOffset.y, 0);
    this.globeRoot.scale.setScalar(targetRadius);

    // Update foreground dust scroll flight uniform so particles fly past camera during orbital approach
    if (this.foregroundDustUniforms) {
      this.foregroundDustUniforms.uScrollProgress.value = this.prefersReducedMotion ? 0.0 : effectiveProgress;
    }
    if (this.earthUniforms && this.earthUniforms.uScrollProgress) {
      this.earthUniforms.uScrollProgress.value = this.prefersReducedMotion ? 0.0 : effectiveProgress;
    }
    if (this.cloudTopUniforms && this.cloudTopUniforms.uScrollProgress) {
      this.cloudTopUniforms.uScrollProgress.value = this.prefersReducedMotion ? 0.0 : effectiveProgress;
    }
    if (this.atmosphereUniforms && this.atmosphereUniforms.uScrollProgress) {
      this.atmosphereUniforms.uScrollProgress.value = this.prefersReducedMotion ? 0.0 : effectiveProgress;
    }

    // Track pixel metrics for diagnostics
    const visibleHeight = 2 * this.cameraDistance * Math.tan(fovRad / 2);
    this.currentScreenRadiusPx = (targetRadius / visibleHeight) * height;
    this.globeScreenCenterX = center.xNorm * width;
    this.globeScreenCenterY = center.yNorm * height;
  }

  /**
   * Accurate perspective 3D raycasting hit test.
   */
  isPointOnGlobe(clientX, clientY) {
    if (!this.camera || !this.globeRoot) return false;

    const ndcX = (clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(clientY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);

    const sphereCenter = this.globeRoot.position;
    const sphereRadius = this.globeRoot.scale.x;

    const distToRay = this.raycaster.ray.distanceToPoint(sphereCenter);
    return distToRay <= sphereRadius * 1.06;
  }

  /**
   * Interactive raycasting for real-time hover and coordinate telemetry.
   */
  handlePointerHover(clientX, clientY) {
    if (!this.camera || !this.earthMesh || !this.globeRoot) return false;

    const ndcX = (clientX / window.innerWidth) * 2 - 1;
    const ndcY = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);

    const distToRay = this.raycaster.ray.distanceToPoint(this.globeRoot.position);
    const isOnGlobe = distToRay <= this.globeRoot.scale.x * 1.06;

    if (isOnGlobe) {
      const intersects = this.raycaster.intersectObject(this.earthMesh);
      if (intersects.length > 0 && intersects[0].uv) {
        const uv = intersects[0].uv;
        const lat = uv.y * 180 - 90;
        const lon = uv.x * 360 - 180;
        if (this.onTelemetryUpdate) {
          this.onTelemetryUpdate(lat, lon);
        }
      }
      return true;
    }
    return false;
  }

  getDistanceToGlobeCenter(clientX, clientY) {
    return Math.hypot(clientX - this.globeScreenCenterX, clientY - this.globeScreenCenterY);
  }

  handleResize() {
    if (!this.renderer || !this.camera) return;
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);

    if (this.postProcessing && this.postProcessing.enabled && this.postProcessing.renderTarget) {
      this.postProcessing.renderTarget.setSize(Math.floor(width * dpr), Math.floor(height * dpr));
      if (this.postProcessing.material && this.postProcessing.material.uniforms.uResolution) {
        this.postProcessing.material.uniforms.uResolution.value.set(Math.floor(width * dpr), Math.floor(height * dpr));
      }
    }

    this.updateLayout(this.scrollProgress);
  }

  startDrag() {
    this.isDragging = true;
    this.lastUserInputTime = performance.now();
    this.idleResumeWeight = 0; // Immediately stops Earth auto spin during drag
  }

  endDrag() {
    this.isDragging = false;
    this.lastUserInputTime = performance.now();
  }

  setRotationDelta(deltaYaw, deltaPitch) {
    this.targetYaw += deltaYaw;
    this.targetPitch += deltaPitch;

    this.targetPitch = Math.max(RADAR_BOUNDS.PITCH_MIN, Math.min(RADAR_BOUNDS.PITCH_MAX, this.targetPitch));
    this.lastUserInputTime = performance.now();
    this.idleResumeWeight = 0; // Immediately stops Earth auto spin during keyboard/drag
  }

  resetRotation() {
    this.targetYaw = this.defaultYaw;
    this.currentYaw = this.defaultYaw;
    this.targetPitch = this.defaultPitch;
    this.currentPitch = this.defaultPitch;
    this.yawVelocity = 0;
    this.pitchVelocity = 0;
    this.autoEarthYaw = 0;
    this.lastUserInputTime = performance.now();
    this.idleResumeWeight = 0;
    this.focusedTopicId = null;
  }

  focusCoordinates(lat, lon) {
    if (!this.globeRoot || !this.camera) return;

    const s = this.scrollProgress;
    const effProgress = this.prefersReducedMotion ? 1.0 : easeOutCubic(s);
    const scrollYaw = !this.prefersReducedMotion ? effProgress * -0.58 : 0;
    const scrollPitch = !this.prefersReducedMotion ? effProgress * -0.08 : 0;

    const targetNormal = calculateVisibleGlobeTargetNormal(
      this.isMobile,
      s,
      window.innerWidth,
      window.innerHeight,
      (this.cameraFov * Math.PI) / 180,
      this.cameraDistance
    );

    const { targetYaw, targetPitch } = solveFocusOrientation(
      lat,
      lon,
      targetNormal,
      scrollYaw,
      scrollPitch,
      this.autoEarthYaw,
      this.currentYaw
    );

    this.targetYaw = targetYaw;
    this.targetPitch = targetPitch;

    this.lastUserInputTime = performance.now();
    this.idleResumeWeight = 0; // Pause auto spin

    this.focusedTopicCoords = { lat, lon };
    const matched = TOPICS.find(
      (t) => t.coordinates && Math.abs(t.coordinates.lat - lat) < 0.1 && Math.abs(t.coordinates.lon - lon) < 0.1
    );
    this.focusedTopicId = matched ? matched.id : null;

    if (this.onTelemetryUpdate) {
      this.onTelemetryUpdate(lat, lon);
    }
  }

  getFocusDiagnostics() {
    if (!this.focusedTopicId || !this.globeRoot || !this.camera) {
      return null;
    }

    const marker = this.markerMeshes.get(this.focusedTopicId);
    let screenX = 0;
    let screenY = 0;
    let frontSide = false;
    let inViewport = false;
    let outsideHUD = true;

    if (marker && marker.group) {
      const worldPos = new THREE.Vector3();
      marker.group.getWorldPosition(worldPos);

      const screenProj = worldPos.clone().project(this.camera);
      screenX = (screenProj.x * 0.5 + 0.5) * window.innerWidth;
      screenY = (-screenProj.y * 0.5 + 0.5) * window.innerHeight;

      const normalWorld = worldPos.clone().sub(this.globeRoot.position).normalize();
      const toCamera = this.camera.position.clone().sub(worldPos).normalize();
      frontSide = normalWorld.dot(toCamera) > 0.05;

      inViewport = screenX >= 0 && screenX <= window.innerWidth &&
                   screenY >= 0 && screenY <= window.innerHeight &&
                   screenProj.z < 1.0;

      if (!this.isMobile && this.isTopicPanelOpen) {
        outsideHUD = screenX < window.innerWidth - 460;
      } else {
        outsideHUD = true;
      }
    }

    return {
      selectedId: this.focusedTopicId,
      targetLat: this.focusedTopicCoords ? this.focusedTopicCoords.lat : null,
      targetLon: this.focusedTopicCoords ? this.focusedTopicCoords.lon : null,
      screenX: Math.round(screenX * 10) / 10,
      screenY: Math.round(screenY * 10) / 10,
      frontSide,
      inViewport,
      outsideHUD,
      isVisible: frontSide && inViewport
    };
  }

  render() {
    if (this.isDisposed || this.isPaused || !this.renderer) return;

    // Delta time calculation with strict clamping to prevent hidden-time jump
    const now = performance.now();
    let dt = (now - this.lastRenderTime) / 1000;
    if (dt > 0.1 || dt <= 0) {
      dt = 0.016;
    }
    this.lastRenderTime = now;

    // Update sunlight direction in view space and object space for custom shaders
    if (this.camera) {
      this.sunDirView.copy(this.sunPosition).normalize().transformDirection(this.camera.matrixWorldInverse);
    }
    if (this.earthMesh) {
      this._invEarthMatrix.copy(this.earthMesh.matrixWorld).invert();
      this.sunDirObject.copy(this.sunPosition).normalize().transformDirection(this._invEarthMatrix);
    }
    if (this.sunLight) {
      this.sunLight.position.copy(this.sunPosition);
    }

    // Advance planetary radar sweep
    if (!this.prefersReducedMotion) {
      this.radarSweepAngle = (now * 0.001 * 0.78) % (Math.PI * 2);
    } else {
      this.radarSweepAngle = 0;
    }

    if (this.earthUniforms) {
      this.earthUniforms.uSunDirView.value.copy(this.sunDirView);
      this.earthUniforms.uSunDirObject.value.copy(this.sunDirObject);
      this.earthUniforms.uCloudRelativeYaw.value = this.cloudRelativeYaw;
      this.earthUniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
      if (this.earthUniforms.uRadarSweepAngle) {
        this.earthUniforms.uRadarSweepAngle.value = this.radarSweepAngle;
      }
    }

    if (this.radarScannerGroup) {
      this.radarScannerGroup.rotation.y = this.radarSweepAngle;
      if (this.radarScannerMesh && this.radarScannerMesh.material.uniforms) {
        this.radarScannerMesh.material.uniforms.uTime.value = now * 0.001;
      }
    }

    if (this.cloudTopUniforms) {
      this.cloudTopUniforms.uSunDirView.value.copy(this.sunDirView);
      if (this.cloudTopUniforms.uTime) {
        this.cloudTopUniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
      }
    }

    if (this.atmosphereUniforms) {
      this.atmosphereUniforms.uSunDirView.value.copy(this.sunDirView);
    }

    if (this.starfieldUniforms) {
      this.starfieldUniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
      if (this.celestialUniforms) this.celestialUniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
    }

    // Time-based critically damped spring physics step for user interaction
    const yawStep = stepRotationPhysics(
      this.currentYaw,
      this.targetYaw,
      this.yawVelocity,
      this.isDragging,
      dt
    );
    this.currentYaw = yawStep.current;
    this.yawVelocity = yawStep.velocity;

    const pitchStep = stepRotationPhysics(
      this.currentPitch,
      this.targetPitch,
      this.pitchVelocity,
      this.isDragging,
      dt
    );
    this.currentPitch = pitchStep.current;
    this.pitchVelocity = pitchStep.velocity;

    // Cinematic orbital descent rotation during scroll
    const scrollYaw = !this.prefersReducedMotion ? easeOutCubic(this.scrollProgress) * -0.58 : 0;
    const scrollPitch = !this.prefersReducedMotion ? easeOutCubic(this.scrollProgress) * -0.08 : 0;

    // Auto spin deferral: immediately stopped during drag, while topic panel is open, or after recent user input
    const timeSinceInput = (now - this.lastUserInputTime) / 1000;
    const isInputActive = this.isDragging || this.isTopicPanelOpen || timeSinceInput < RADAR_BOUNDS.IDLE_RESUME_DELAY_SEC;

    if (isInputActive) {
      this.idleResumeWeight = 0;
    } else {
      this.idleResumeWeight = damp(
        this.idleResumeWeight,
        1.0,
        RADAR_BOUNDS.IDLE_RESUME_LAMBDA,
        dt
      );
    }

    // Advance independent Earth idle spin and relative cloud drift
    if (!this.prefersReducedMotion) {
      this.autoEarthYaw += RADAR_BOUNDS.EARTH_IDLE_SPEED * dt * this.idleResumeWeight;
      this.cloudRelativeYaw += RADAR_BOUNDS.CLOUD_RELATIVE_SPEED * dt;
    }

    // Apply orientation:
    // 1. globeRoot receives total tilt and base/user/scroll orientation
    this.globeRoot.rotation.x = this.currentPitch + scrollPitch;
    this.globeRoot.rotation.y = this.currentYaw + scrollYaw;

    // 2. earthMesh receives independent Earth idle spin
    if (this.earthMesh) {
      this.earthMesh.rotation.y = this.autoEarthYaw;
    }

    // 3. Cloud shell receives Earth idle spin + independent cloud drift
    if (this.cloudMeshBase) {
      this.cloudMeshBase.rotation.y = this.autoEarthYaw + this.cloudRelativeYaw;
    }
    if (this.cloudMeshTop) {
      this.cloudMeshTop.rotation.y = this.autoEarthYaw + this.cloudRelativeYaw;
    }

    // 4. True Multi-Tier 3D Cosmic Parallax: Each layer moves with its own physical depth velocity!
    if (this.camera) {
      const userYawDelta = this.currentYaw - this.defaultYaw;
      const userPitchDelta = this.currentPitch - this.defaultPitch;

      // Layer 0: Celestial Sky Dome (r=220) follows camera position + ultra-slow cosmic drift
      if (this.celestialDomeMesh) {
        this.celestialDomeMesh.position.copy(this.camera.position);
        this.celestialDomeMesh.rotation.y = -(this.autoEarthYaw * 0.04 + userYawDelta * 0.03 + scrollYaw * 0.05);
        this.celestialDomeMesh.rotation.x = -(userPitchDelta * 0.03 + scrollPitch * 0.05);
        if (this.celestialUniforms) {
          this.celestialUniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
        }
      }

      // Layer 1: Deep Galactic Background Stars (r=75..140)
      if (this.deepStarsMesh) {
        this.deepStarsMesh.position.copy(this.camera.position);
        this.deepStarsMesh.rotation.y = -(this.autoEarthYaw * 0.08 + userYawDelta * 0.08 + scrollYaw * 0.12);
        this.deepStarsMesh.rotation.x = -(userPitchDelta * 0.08 + scrollPitch * 0.12);
        if (this.deepStarsUniforms) {
          this.deepStarsUniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
        }
      }

      // Layer 2: Mid-Field Constellations & Star Clusters (r=28..65)
      if (this.midStarsMesh) {
        this.midStarsMesh.rotation.y = -(this.autoEarthYaw * 0.18 + userYawDelta * 0.20 + scrollYaw * 0.28);
        this.midStarsMesh.rotation.x = -(userPitchDelta * 0.18 + scrollPitch * 0.28);
        if (this.midStarsUniforms) {
          this.midStarsUniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
        }
      }

      // Layer 3: Volumetric 3D Interstellar Nebulae
      if (this.volumetricNebulaGroup) {
        this.volumetricNebulaGroup.rotation.y = -(this.autoEarthYaw * 0.12 + userYawDelta * 0.14 + scrollYaw * 0.20);
        this.volumetricNebulaGroup.rotation.x = -(userPitchDelta * 0.12 + scrollPitch * 0.20);
      }

      // Layer 4: Near-Orbital Stardust & Micrometeoroids (r=2.4..12.0)
      if (this.foregroundDustMesh) {
        this.foregroundDustMesh.rotation.y = -(this.autoEarthYaw * 0.35 + userYawDelta * 0.40 + scrollYaw * 0.55);
        this.foregroundDustMesh.rotation.x = -(userPitchDelta * 0.35 + scrollPitch * 0.55);
        if (this.foregroundDustUniforms) {
          this.foregroundDustUniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
          this.foregroundDustUniforms.uScrollProgress.value = this.scrollProgress;
        }
      }

      // Layer 5: Exosphere Glow sun tracking
      if (this.exosphereMaterial && this.exosphereMaterial.uniforms && this.exosphereMaterial.uniforms.uSunDirView) {
        this.exosphereMaterial.uniforms.uSunDirView.value.copy(this.sunDirView);
      }
    }

    // 4b. Sun orientation (billboard facing camera) & shimmer
    if (this.sunMesh && this.camera) {
      this.sunMesh.quaternion.copy(this.camera.quaternion);
    }
    if (this.sunMaterial) {
      this.sunMaterial.uniforms.uTime.value = this.prefersReducedMotion ? 0.0 : now * 0.001;
    }

    // 4c. Moon illumination by sun direction
    if (this.moonMaterial) {
      this.moonMaterial.uniforms.uSunDirView.value.copy(this.sunDirView);
    }

    // 4d. Orbital rings telemetry pulses
    if (this.ringUniforms && this.ringUniforms.length > 0) {
      const ringTime = this.prefersReducedMotion ? 0.0 : now * 0.001;
      for (const u of this.ringUniforms) {
        u.uTime.value = ringTime;
      }
    }

    // 5. Update 3D radar pulse markers animation
    if (this.prefersReducedMotion) {
      for (const [id, marker] of this.markerMeshes.entries()) {
        const isFocused = this.focusedTopicId === id;
        marker.dotMat.opacity = isFocused ? 1.0 : 0.75;
        marker.ringMesh.scale.set(isFocused ? 2.2 : 1.6, isFocused ? 2.2 : 1.6, 1.0);
        marker.ringMat.opacity = isFocused ? 0.70 : 0.35;
        marker.ring2Mesh.scale.set(isFocused ? 3.4 : 2.4, isFocused ? 3.4 : 2.4, 1.0);
        marker.ring2Mat.opacity = isFocused ? 0.45 : 0.20;
      }
    } else {
      const timeSec = now * 0.001;
      for (const [id, marker] of this.markerMeshes.entries()) {
        const isFocused = this.focusedTopicId === id;
        const speed = isFocused ? 1.6 : 0.8;
        const phase1 = (timeSec * speed) % 1.0;
        const phase2 = (timeSec * speed + 0.5) % 1.0;

        const maxScale = isFocused ? 4.5 : 2.5;
        const baseOpacity = isFocused ? 0.85 : 0.38;

        const scale1 = 1.0 + phase1 * (maxScale - 1.0);
        const opacity1 = (1.0 - phase1) * baseOpacity;
        marker.ringMesh.scale.set(scale1, scale1, 1.0);
        marker.ringMat.opacity = opacity1;

        const scale2 = 1.0 + phase2 * (maxScale - 1.0);
        const opacity2 = (1.0 - phase2) * baseOpacity;
        marker.ring2Mesh.scale.set(scale2, scale2, 1.0);
        marker.ring2Mat.opacity = opacity2;

        marker.dotMat.opacity = isFocused ? 1.0 : 0.75;
      }
    }

    if (this.postProcessing && this.postProcessing.enabled && this.postProcessing.renderTarget) {
      this.renderer.setRenderTarget(this.postProcessing.renderTarget);
      this.renderer.render(this.scene, this.camera);
      this.renderer.setRenderTarget(null);

      this.postProcessing.material.uniforms.tDiffuse.value = this.postProcessing.renderTarget.texture;
      this.postProcessing.material.uniforms.uTime.value = now * 0.001;
      this.postProcessing.material.uniforms.uScrollProgress.value = this.scrollProgress;
      this.renderer.render(this.postProcessing.scene, this.postProcessing.camera);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  dispose() {
    this.isDisposed = true;
    this.isPaused = true;

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }

    if (this.earthGeo) this.earthGeo.dispose();
    if (this.earthMaterial) this.earthMaterial.dispose();
    if (this.cloudGeoBase) this.cloudGeoBase.dispose();
    if (this.cloudMaterialBase) this.cloudMaterialBase.dispose();
    if (this.cloudGeoTop) this.cloudGeoTop.dispose();
    if (this.cloudMaterialTop) this.cloudMaterialTop.dispose();
    if (this.atmosphereGeo) this.atmosphereGeo.dispose();
    if (this.atmosphereMaterial) this.atmosphereMaterial.dispose();

    if (this.celestialDomeMesh) {
      if (this.celestialDomeMesh.geometry) this.celestialDomeMesh.geometry.dispose();
      if (this.celestialDomeMesh.material) this.celestialDomeMesh.material.dispose();
      this.celestialDomeMesh = null;
    }
    if (this.deepStarsMesh) {
      if (this.deepStarsMesh.geometry) this.deepStarsMesh.geometry.dispose();
      if (this.deepStarsMesh.material) this.deepStarsMesh.material.dispose();
      this.deepStarsMesh = null;
    }
    if (this.midStarsMesh) {
      if (this.midStarsMesh.geometry) this.midStarsMesh.geometry.dispose();
      if (this.midStarsMesh.material) this.midStarsMesh.material.dispose();
      this.midStarsMesh = null;
    }
    if (this.foregroundDustMesh) {
      if (this.foregroundDustMesh.geometry) this.foregroundDustMesh.geometry.dispose();
      if (this.foregroundDustMesh.material) this.foregroundDustMesh.material.dispose();
      this.foregroundDustMesh = null;
    }
    if (this.exosphereGeo) this.exosphereGeo.dispose();
    if (this.exosphereMaterial) this.exosphereMaterial.dispose();
    if (this.volumetricNebulaGroup) {
      this.volumetricNebulaGroup.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      this.volumetricNebulaGroup = null;
    }
    if (this.nebulaTexture) {
      this.nebulaTexture.dispose();
      this.nebulaTexture = null;
    }
    if (this.postProcessing && this.postProcessing.renderTarget) {
      this.postProcessing.renderTarget.dispose();
      if (this.postProcessing.material) this.postProcessing.material.dispose();
      if (this.postProcessing.mesh && this.postProcessing.mesh.geometry) {
        this.postProcessing.mesh.geometry.dispose();
      }
    }

    for (const marker of this.markerMeshes.values()) {
      if (marker.dotMesh.geometry) marker.dotMesh.geometry.dispose();
      if (marker.dotMat) marker.dotMat.dispose();
      if (marker.ringMesh.geometry) marker.ringMesh.geometry.dispose();
      if (marker.ringMat) marker.ringMat.dispose();
      if (marker.ring2Mesh.geometry) marker.ring2Mesh.geometry.dispose();
      if (marker.ring2Mat) marker.ring2Mat.dispose();
    }
    this.markerMeshes.clear();

    if (this.sunGeo) this.sunGeo.dispose();
    if (this.sunMaterial) this.sunMaterial.dispose();
    if (this.moonGeo) this.moonGeo.dispose();
    if (this.moonMaterial) this.moonMaterial.dispose();

    if (this.orbitalRingsGroup) {
      this.orbitalRingsGroup.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      this.orbitalRingsGroup = null;
    }
    this.ringUniforms = [];

    if (this.radarScannerGroup) {
      this.radarScannerGroup.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
      this.radarScannerGroup = null;
    }
    this.radarScannerMesh = null;

    for (const tex of this.allocatedTextures) {
      tex.dispose();
    }
    this.allocatedTextures = [];
  }
}
