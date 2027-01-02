import { useEffect } from 'react';

import { BUILDINGS, FLOWERBEDS, FOUNTAIN, LAMPS, MAP, MAP_H, MAP_W, NPCS, SHRINES, PORTAL_SHRINE, buildingFacing, WILD_ROAMERS, collides, isTownTile, findPath, pick, tileAt, zoneAt, ZONE_LOCKS, zoneUnlocked, activeRegionId, ASTRA_TOWNS, weatherAtMinute } from './game-world';

import type { Building, RarityTier, Shrine } from './game-world';

import { BUILDING_IMGS, PROP_IMGS, SPRITE_IMGS, TERRAIN_IMGS, TILE_TEXTURE } from './game-assets';

import { SPECIES, resolveSpeciesId, shinyFilter, speciesOf } from './game-monsters';

import { cosmeticById } from './game-systems';



/* Cached walkable route to the map marker, shared by 3D dots, 2D dots, minimap. */

let guideCache: { mx: number; my: number; sx: number; sy: number; lockKey: string; pts: { x: number; y: number }[] } | null = null;

function lockedZoneSet(state: any) {

  const s = new Set<string>();

  for (const z of Object.keys(ZONE_LOCKS)) if (!zoneUnlocked(z, state?.flags || {}, !!state?.badge, !!state?.isAdmin)) s.add(z);

  return s;

}

function guidePath(pos: { x: number; y: number }, marker: { x: number; y: number }, locked?: Set<string>) {

  const lockKey = locked ? [...locked].sort().join('|') : '';

  const moved = !guideCache || Math.hypot(pos.x - guideCache.sx, pos.y - guideCache.sy) > 3;

  if (!guideCache || guideCache.mx !== marker.x || guideCache.my !== marker.y || guideCache.lockKey !== lockKey || moved) {

    guideCache = { mx: marker.x, my: marker.y, sx: pos.x, sy: pos.y, lockKey, pts: findPath(pos.x, pos.y, marker.x, marker.y, locked) };

  }

  return guideCache.pts;

}

function guideDotsAt(pos: { x: number; y: number }, marker: { x: number; y: number }, count: number, locked?: Set<string>) {

  const pts = guidePath(pos, marker, locked); const out: { x: number; y: number }[] = [];

  if (pts.length < 2) return out;

  let need = 1.4; let acc = 0;

  for (let i = 1; i < pts.length && out.length < count; i++) {

    const a = pts[i - 1]; const b = pts[i]; const seg = Math.hypot(b.x - a.x, b.y - a.y);

    while (acc + seg >= need && out.length < count) {

      const f = seg ? (need - acc) / seg : 0;

      out.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });

      need += 1.5;

    }

    acc += seg;

  }

  return out;

}



/* ---------- 3D world renderer hook (Three.js overlay; 2D loop still runs logic) ---------- */

export function use3DRenderer(ctx: Record<string, any>) {

  const { started, region, glRef, canvasRef, avatarRef, badge, setWorldLoading, setLoadStage, camHeightRef, camYawRef, camZoomRef, clockMinRef, companionPosRef, cosmeticsEquipped, faceRef, posRef, stateRef, viewRef, wanderersRef } = ctx;

  useEffect(() => {

    if (!started) return;

    const glCanvas = glRef.current;

    if (!glCanvas) return;

    let raf = 0; let disposed = false; let renderer: any = null;

    const threeUrls = [

      'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',

      'https://unpkg.com/three@0.160.0/build/three.module.js',

      'https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js',

    ];

    (async () => {

      let THREE: any = null;

      /* retry the CDN import: a single failed load used to strand the

         game in the flat 2D fallback until a manual refresh */

      for (let attempt = 0; attempt < 6 && !THREE && !disposed; attempt++) {

        try { const u = threeUrls[attempt % threeUrls.length]; THREE = await import(/* @vite-ignore */ attempt >= threeUrls.length ? `${u}?retry=${attempt}` : u); }

        catch { await new Promise((res) => setTimeout(res, 700 * (attempt + 1))); }

      }

      if (disposed) return;

      if (!THREE) {

        if (setLoadStage) setLoadStage('3D engine unavailable — opening in 2D…');

        if (setWorldLoading) setTimeout(() => setWorldLoading(false), 1500);

        try {

          const last = Number(sessionStorage.getItem('bv-gl-reload') || 0);

          if (Date.now() - last > 60000) { sessionStorage.setItem('bv-gl-reload', String(Date.now())); window.location.reload(); }

        } catch { /* noop */ }

        return;

      }

      if (setLoadStage) setLoadStage('Building the world…');

      try {

        renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, powerPreference: 'high-performance', stencil: false });

      } catch {

        try {

          const last = Number(sessionStorage.getItem('bv-gl-reload') || 0);

          if (Date.now() - last > 60000) { sessionStorage.setItem('bv-gl-reload', String(Date.now())); window.location.reload(); }

        } catch { /* noop */ }

        if (setLoadStage) setLoadStage('3D unavailable — opening in 2D…');

        if (setWorldLoading) setTimeout(() => setWorldLoading(false), 800);

        return;

      }

      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;

      renderer.outputColorSpace = THREE.SRGBColorSpace;

      /* Per-device graphics tier: spec hints give a starting guess, measured

         frame time is the ground truth and moves the tier up/down in Auto.

         Manual override lives in Settings (bv-gfx-mode). */

      const GFX_TIERS = [

        { name: 'low', pixelCap: 1, pixelFloor: 0.85, shadow: 1024, shadowRange: 22, cull: 46, labelFar: 30, players: 8 },

        { name: 'mid', pixelCap: 1.25, pixelFloor: 1, shadow: 1024, shadowRange: 26, cull: 52, labelFar: 34, players: 12 },

        { name: 'high', pixelCap: 1.5, pixelFloor: 1.15, shadow: 1536, shadowRange: 30, cull: 58, labelFar: 38, players: 16 },

        { name: 'ultra', pixelCap: 2, pixelFloor: 1.4, shadow: 2048, shadowRange: 34, cull: 64, labelFar: 42, players: 16 },

      ];

      let gfxMode = (() => { try { return localStorage.getItem('bv-gfx-mode') || 'auto'; } catch { return 'auto'; } })();

      const gpuName = (() => { try { const gl = renderer.getContext(); const ext = gl.getExtension('WEBGL_debug_renderer_info'); return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '') : ''; } catch { return ''; } })();

      const weakGpu = /mali-g3|mali-g5[12]|adreno \(tm\) [45]|powervr|swiftshader|llvmpipe/i.test(gpuName);

      const cores = navigator.hardwareConcurrency || 4;

      const ram = (navigator as any).deviceMemory || 0;

      const touchDevice = window.matchMedia?.('(pointer: coarse)').matches;

      let gfxTier = gfxMode !== 'auto' ? Math.max(0, GFX_TIERS.findIndex((t) => t.name === gfxMode))

        : (() => { try { const raw = localStorage.getItem('bv-gfx-tier') || ''; const [t, ts] = raw.split(':'); const saved = Number(t);

              /* saved tier expires after 14 days so the device re-probes */

              if (Number.isFinite(saved) && saved >= 0 && saved <= 3 && Date.now() - Number(ts || 0) < 14 * 864e5) return saved; } catch { /* noop */ }

            return weakGpu ? 0 : touchDevice ? 1 : cores >= 8 && ram !== 0 && ram < 4 ? 1 : 2; })();

      let gfx = GFX_TIERS[gfxTier];

      let pixelScale = Math.min(gfx.pixelCap, window.devicePixelRatio || 1); renderer.setPixelRatio(pixelScale);

      renderer.shadowMap.enabled = true;

      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      const onContextLost = (e: any) => {

        e.preventDefault(); pixelScale = 1.25;

        /* a dead context leaves a white world; reload once to recover */

        try {

          const last = Number(sessionStorage.getItem('bv-gl-reload') || 0);

          if (Date.now() - last > 60000) { sessionStorage.setItem('bv-gl-reload', String(Date.now())); setTimeout(() => window.location.reload(), 400); }

        } catch { /* noop */ }

      };

      glCanvas.addEventListener('webglcontextlost', onContextLost);

      const scene = new THREE.Scene();

      scene.background = new THREE.Color('#87ceeb');

      scene.fog = new THREE.Fog('#a8dcf7', 38, 78);

      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 150);

      const skyUniforms = { topColor: { value: new THREE.Color('#3d8fd1') }, horizonColor: { value: new THREE.Color('#cfeeff') }, sunDir: { value: new THREE.Vector3(0.5, 0.7, 0.3) }, sunColor: { value: new THREE.Color('#fff2cc') } };

      const skyDome = new THREE.Mesh(new THREE.SphereGeometry(260, 24, 14), new THREE.ShaderMaterial({

        uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false,

        vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',

        fragmentShader: 'uniform vec3 topColor; uniform vec3 horizonColor; uniform vec3 sunDir; uniform vec3 sunColor; varying vec3 vDir;' +

          'void main(){ float h = clamp(vDir.y, -0.08, 1.0); vec3 col = mix(horizonColor, topColor, pow(max(h,0.0), 0.62));' +

          'float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0); col += sunColor * (pow(s, 220.0) * 1.4 + pow(s, 10.0) * 0.22);' +

          'gl_FragColor = vec4(col, 1.0); }',

      }));

      skyDome.renderOrder = -10; scene.add(skyDome);

      const hemi = new THREE.HemisphereLight('#d8f0ff', '#4a7a3d', 1.18); scene.add(hemi);

      const sun = new THREE.DirectionalLight('#fff0c8', 2.3);

      sun.castShadow = true;

      sun.shadow.mapSize.set(gfx.shadow, gfx.shadow);

      sun.shadow.camera.left = -gfx.shadowRange; sun.shadow.camera.right = gfx.shadowRange;

      sun.shadow.camera.top = gfx.shadowRange; sun.shadow.camera.bottom = -gfx.shadowRange;

      sun.shadow.camera.far = 160; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;

      scene.add(sun); scene.add(sun.target);

      const fill = new THREE.DirectionalLight('#cfe6ff', 0.7); fill.position.set(-12, 12, 14); scene.add(fill); scene.add(fill.target);

      const glowLight = new THREE.PointLight('#ffd9a0', 0, 9, 1.6); scene.add(glowLight);

      const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());

      const makeTex = (draw: (c: any, w: number, h: number) => void, size = 1024) => {

        const cv = document.createElement('canvas'); cv.width = size; cv.height = size;

        draw(cv.getContext('2d'), size, size);

        const tx = new THREE.CanvasTexture(cv);

        tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = maxAniso;

        return tx;

      };

      /* subtle woven/fur grain multiplied into every coloured material:

         gives cloth, skin, fur and painted wood a surface instead of flat plastic */

      const grainTex = makeTex((c, w, h) => {

        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

        for (let i = 0; i < 16000; i++) {

          c.fillStyle = Math.random() > 0.5 ? 'rgba(60,45,35,.055)' : 'rgba(255,255,255,.06)';

          c.fillRect(Math.random() * w, Math.random() * h, 1.6, 2.6);

        }

        c.strokeStyle = 'rgba(70,55,40,.045)'; c.lineWidth = 1;

        for (let y = 0; y < h; y += 4) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }

      });

      grainTex.repeat.set(2, 2);

      const mat = (c: string, rough = 0.9) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, map: grainTex, bumpMap: grainTex, bumpScale: 0.035, roughnessMap: grainTex, clearcoat: rough < 0.5 ? 0.55 : 0.18, clearcoatRoughness: 0.5, sheen: 0.5, sheenRoughness: 0.65, sheenColor: new THREE.Color(c), specularIntensity: 0.65, envMapIntensity: 0.7 });

      /* fur streak texture for companion pets: thousands of hair strands */

      const furTex = makeTex((c, w, h) => {

        c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, w, h);

        for (let i = 0; i < 30000; i++) {

          const gx = Math.random() * w, gy = Math.random() * h, len = 14 + Math.random() * 30, lean = (Math.random() - 0.5) * 8;

          c.strokeStyle = Math.random() > 0.45 ? 'rgba(70,55,40,.20)' : 'rgba(255,255,255,.28)';

          c.lineWidth = 1 + Math.random() * 1.6;

          c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + lean, gy + len * 0.6, gx + lean * 1.6, gy + len); c.stroke();

        }

      });

      furTex.repeat.set(3, 3);

      const matFur = (c: string) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.94, map: furTex, bumpMap: furTex, bumpScale: 0.09, roughnessMap: furTex, sheen: 1, sheenRoughness: 0.42, sheenColor: new THREE.Color(c), specularIntensity: 0.5, envMapIntensity: 0.55 });

      /* skin with warm subsurface-style sheen, hair with glossy strand sheen */

      const matSkin = (c: string) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.52, map: skinTex, bumpMap: skinTex, bumpScale: 0.018, sheen: 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffb59a'), clearcoat: 0.12, clearcoatRoughness: 0.7, specularIntensity: 0.55 });

      const matHair = (c: string) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.38, map: hairTex, bumpMap: hairTex, bumpScale: 0.045, anisotropy: 0.8, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(c), clearcoat: 0.35, clearcoatRoughness: 0.4, specularIntensity: 0.8 });

      /* cartoon cel shading: 4-step toon gradient + inverted-hull outlines */

      const toonGrad = (() => { const d = new Uint8Array([90, 150, 210, 255]); const tx = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.needsUpdate = true; return tx; })();

      const matToon = (c: string) => new THREE.MeshToonMaterial({ color: c, gradientMap: toonGrad });

      const outlineMat = new THREE.MeshBasicMaterial({ color: '#2b2135', side: THREE.BackSide });

      const addOutline = (parent: any, mesh: any, grow = 1.045) => {

        const o = new THREE.Mesh(mesh.geometry, outlineMat);

        o.position.copy(mesh.position); o.rotation.copy(mesh.rotation);

        o.scale.copy(mesh.scale).multiplyScalar(grow); parent.add(o); return o;

      };

      /* woven fabric: crosshatch threads + stitch rows for clothes and packs */

      const fabricTex = makeTex((c, w, h) => {

        c.fillStyle = '#f4f4f2'; c.fillRect(0, 0, w, h);

        for (let y = 0; y < h; y += 3) { c.fillStyle = (y / 3) % 2 ? 'rgba(60,50,40,.10)' : 'rgba(255,255,255,.10)'; c.fillRect(0, y, w, 1.4); }

        for (let x = 0; x < w; x += 3) { c.fillStyle = (x / 3) % 2 ? 'rgba(60,50,40,.07)' : 'rgba(255,255,255,.07)'; c.fillRect(x, 0, 1.4, h); }

        for (let i = 0; i < 9000; i++) { c.fillStyle = Math.random() > 0.5 ? 'rgba(50,40,30,.06)' : 'rgba(255,255,255,.07)'; c.fillRect(Math.random() * w, Math.random() * h, 2.4, 1.1); }

      });

      fabricTex.repeat.set(3, 3);

      const matCloth = (c: string, rough = 0.85) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, map: fabricTex, bumpMap: fabricTex, bumpScale: 0.04, roughnessMap: fabricTex, sheen: 0.85, sheenRoughness: 0.5, sheenColor: new THREE.Color(c), specularIntensity: 0.45, envMapIntensity: 0.5 });

      /* skin pores and soft tonal variation */

      const skinTex = makeTex((c, w, h) => {

        c.fillStyle = '#f7f1ec'; c.fillRect(0, 0, w, h);

        for (let i = 0; i < 26000; i++) { c.fillStyle = Math.random() > 0.5 ? 'rgba(150,90,70,.07)' : 'rgba(255,255,255,.08)'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 0.7 + Math.random() * 1.5, 0, 7); c.fill(); }

        for (let i = 0; i < 260; i++) { c.fillStyle = 'rgba(190,120,95,.05)'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 16, 0, 7); c.fill(); }

      });

      skinTex.repeat.set(2, 2);

      /* long glossy hair strands */

      const hairTex = makeTex((c, w, h) => {

        c.fillStyle = '#ededeb'; c.fillRect(0, 0, w, h);

        for (let i = 0; i < 22000; i++) {

          const gx = Math.random() * w, gy = Math.random() * h, len = 60 + Math.random() * 130, lean = (Math.random() - 0.5) * 14;

          c.strokeStyle = Math.random() > 0.42 ? 'rgba(45,35,28,.26)' : 'rgba(255,255,255,.34)';

          c.lineWidth = 0.8 + Math.random() * 1.5;

          c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + lean, gy + len * 0.55, gx + lean * 1.7, gy + len); c.stroke();

        }

      });

      hairTex.repeat.set(2, 2);

      /* shared clock for wind/water shader injection */

      const shaderTime = { value: 0 };

      const windify = (material: any, strength: number) => {

        material.onBeforeCompile = (sh: any) => {

          sh.uniforms.uTime = shaderTime;

          sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',

            '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float wPhase = instanceMatrix[3][0] * 1.7 + instanceMatrix[3][2] * 2.3;\n float wAmt = smoothstep(-0.4, 1.2, position.y) * ' + strength.toFixed(3) + ';\n float gust = 0.65 + 0.55 * sin(uTime * 0.45 + instanceMatrix[3][0] * 0.14 + instanceMatrix[3][2] * 0.09);\n transformed.x += (sin(uTime * 1.7 + wPhase) + 0.45 * sin(uTime * 3.9 + wPhase * 2.7)) * wAmt * gust;\n transformed.z += cos(uTime * 1.3 + wPhase * 1.3) * wAmt * 0.7 * gust;\n transformed.y -= abs(sin(uTime * 1.7 + wPhase)) * wAmt * 0.22 * gust;\n#endif');

        };

        return material;

      };

      /* leaf-cluster texture: thousands of individual leaves with shadowed

         gaps, so canopies read as foliage instead of smooth balls */

      const leafTex = makeTex((c, w, h) => {

        c.fillStyle = '#cfd8c8'; c.fillRect(0, 0, w, h);

        for (let i = 0; i < 9000; i++) {

          const gx = Math.random() * w, gy = Math.random() * h, r = 5 + Math.random() * 13, a = Math.random() * Math.PI;

          const shade = Math.random();

          c.fillStyle = shade > 0.72 ? 'rgba(255,255,240,.85)' : shade > 0.38 ? 'rgba(235,242,225,.8)' : 'rgba(70,90,60,.55)';

          c.beginPath(); c.ellipse(gx, gy, r, r * 0.45, a, 0, 7); c.fill();

          c.strokeStyle = 'rgba(60,80,50,.35)'; c.lineWidth = 1;

          c.beginPath(); c.moveTo(gx - Math.cos(a) * r, gy - Math.sin(a) * r); c.lineTo(gx + Math.cos(a) * r, gy + Math.sin(a) * r); c.stroke();

        }

        for (let i = 0; i < 500; i++) { c.fillStyle = 'rgba(30,45,25,.35)'; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 22, 5 + Math.random() * 12, Math.random() * 3, 0, 7); c.fill(); }

      });

      leafTex.repeat.set(3, 3);

      /* grass blade sprite: tapered blades fanning from a base, alpha cut */

      const bladeTex = (() => {

        const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;

        const c = cv.getContext('2d')!;

        for (let i = 0; i < 46; i++) {

          const bx = 28 + Math.random() * 200, lean = (Math.random() - 0.5) * 90, ht = 150 + Math.random() * 100, wd = 5 + Math.random() * 6;

          const grad = c.createLinearGradient(0, 256, 0, 256 - ht);

          grad.addColorStop(0, 'rgba(190,205,175,1)'); grad.addColorStop(1, 'rgba(255,255,245,1)');

          c.fillStyle = grad; c.beginPath();

          c.moveTo(bx - wd, 256); c.quadraticCurveTo(bx - wd * 0.4 + lean * 0.4, 256 - ht * 0.6, bx + lean, 256 - ht);

          c.quadraticCurveTo(bx + wd * 0.4 + lean * 0.4, 256 - ht * 0.6, bx + wd, 256); c.closePath(); c.fill();

        }

        const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;

          tx.generateMipmaps = false; tx.minFilter = THREE.LinearFilter; tx.magFilter = THREE.LinearFilter; tx.anisotropy = maxAniso; tx.anisotropy = maxAniso; return tx;

      })();

      /* crossed alpha planes: grass volume from any camera angle */

      const bladeCrossGeo = (wdt: number, hgt: number) => {

        const pos: number[] = []; const uv: number[] = []; const idx: number[] = [];

        for (let p = 0; p < 3; p++) {

          const a = (p * Math.PI) / 3, dx = Math.cos(a) * wdt / 2, dz = Math.sin(a) * wdt / 2, base = p * 4;

          pos.push(-dx, 0, -dz, dx, 0, dz, dx, hgt, dz, -dx, hgt, -dz);

          uv.push(0, 0, 1, 0, 1, 1, 0, 1);

          idx.push(base, base + 1, base + 2, base, base + 2, base + 3);

        }

        const g = new THREE.BufferGeometry();

        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));

        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));

        g.setIndex(idx); g.computeVertexNormals(); return g;

      };

      /* irregular silhouette: push canopy vertices in/out by direction hash */

      const roughGeo = (geo: any, amt: number) => {

        const p = geo.attributes.position;

        for (let i = 0; i < p.count; i++) {

          const x = p.getX(i), y = p.getY(i), z = p.getZ(i);

          const len = Math.sqrt(x * x + y * y + z * z) || 1;

          const hsh = Math.sin((x / len) * 12.9 + (y / len) * 78.2 + (z / len) * 37.7) * 43758.5;

          const f = 1 + ((hsh - Math.floor(hsh)) - 0.5) * amt;

          p.setXYZ(i, x * f, y * f, z * f);

        }

        geo.computeVertexNormals(); return geo;

      };

      const roofTex = makeTex((c, w, h) => {

        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

        for (let y = 0; y < h; y += 32) {

          c.fillStyle = 'rgba(0,0,0,.30)'; c.fillRect(0, y + 26, w, 6); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, y + 18, w, 8);

          c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(0, y, w, 5);

          for (let x = ((y / 32) % 2) * 32; x < w; x += 64) { c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x, y, 4, 32); c.fillStyle = 'rgba(255,255,255,.10)'; c.fillRect(x + 4, y, 3, 32); }

        }

      });

      roofTex.repeat.set(3, 2);

      const wallTex = makeTex((c, w, h) => {

        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

        c.strokeStyle = 'rgba(120,90,60,.35)'; c.lineWidth = 3;

        for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }

        for (let i = 0; i < 2600; i++) { c.fillStyle = Math.random() > 0.5 ? 'rgba(120,90,60,.06)' : 'rgba(255,255,255,.07)'; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }

        c.strokeStyle = 'rgba(120,90,60,.16)'; for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }

        c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, h - 28, w, 28);

      });

      const groundTex = makeTex((c, w, h) => {

        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

        for (let i = 0; i < 4200; i++) {

          c.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,.075)' : 'rgba(255,255,255,.075)';

          c.fillRect(Math.random() * w, Math.random() * h, 2, 4);

        }

        c.strokeStyle = 'rgba(0,0,0,.10)'; c.lineWidth = 1.4;

        for (let i = 0; i < 700; i++) { const gx = Math.random() * w; const gy = Math.random() * h; c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + (Math.random() - 0.5) * 5, gy - 5 - Math.random() * 6); c.stroke(); }

      });

      const woodTex = makeTex((c, w, h) => {

        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

        for (let x = 0; x < w; x += 3) { c.fillStyle = 'rgba(90,55,25,' + (0.05 + Math.abs(Math.sin(x * 0.35)) * 0.13) + ')'; c.fillRect(x, 0, 2, h); }

        for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(80,48,20,.28)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 7, 9 + Math.random() * 14, 0, 0, Math.PI * 2); c.stroke(); }

      });

      const pseudo3 = (x: number, y: number, n: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };

      /* ground: one instanced box per tile, coloured by tile + biome */

      const tileColor = (tile: string, x: number, y: number) => {

        const zone = zoneAt(x, y); const v = pseudo3(x, y, 4) * 0.055 - 0.027; const hv = pseudo3(x, y, 14) * 0.02 - 0.01;

        const base =

          tile === 'W' ? '#1f6fb8' : tile === '=' ? '#c9a86a' : tile === 'P' ? (zone === 'Frostpeak Village' ? '#dbe7f2' : zone === 'Crystalford' ? '#d8cdea' : zone === 'Coral Bay Town' || zone === 'Mirrorport' || zone === 'Dunehaven' ? '#ecd9ae' : zone === 'Emberfall Basin' || zone === 'Cinder Hills' || zone === 'Stormreach Town' ? '#cfc0a8' : '#ddd2b8')

          : tile === 'B' ? '#9a6b40' : tile === 's' || tile === 'd' ? '#eed9a4'

          : tile === 'n' ? '#eef6fd' : tile === 'c' ? '#cfc3ec' : tile === 'l' ? '#453a40'

          : tile === 'R' || tile === 'M' || tile === 'r' ? '#b3a284' : tile === ',' ? '#2e7d38'

          : tile === 'f' || tile === 'F' ? '#79c25c'

          : zone === 'Dunehaven' ? '#ecd29a' : zone === 'Frostpeak Village' ? '#e6f1fa'

          : zone === 'Crystalford' ? '#b9e2c8' : zone === 'Coral Bay Town' || zone === 'Mirrorport' ? '#f0dcab'

          : zone === 'Cinder Hills' || zone === 'Emberfall Basin' ? '#a8b06a'

          : (x + y) % 2 === 0 ? '#7ac158' : '#78bd56';

        return new THREE.Color(base).offsetHSL(hv, pseudo3(x, y, 15) * 0.06 - 0.03, v);

      };

      /* realistic flooring: one instanced 3D tile mesh per surface type,

         each with its own detailed procedural texture + bump */

      const floorTex = (kind: string) => makeTex((c, w, h) => {

        c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, w, h);

        const rnd = (a: number, b: number) => a + Math.random() * (b - a);

        if (kind === 'grass') { for (let i = 0; i < 9000; i++) { const gx = rnd(0, w), gy = rnd(0, h); c.strokeStyle = Math.random() > 0.5 ? 'rgba(20,60,15,.28)' : 'rgba(255,255,230,.20)'; c.lineWidth = rnd(1, 2.4); c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + rnd(-4, 4), gy - rnd(6, 14), gx + rnd(-7, 7), gy - rnd(12, 24)); c.stroke(); } for (let i = 0; i < 240; i++) { c.fillStyle = 'rgba(90,65,35,.16)'; c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), rnd(6, 26), rnd(4, 14), rnd(0, 3), 0, 7); c.fill(); } }

        else if (kind === 'dirt') { for (let i = 0; i < 2600; i++) { c.fillStyle = Math.random() > 0.5 ? 'rgba(70,45,20,.20)' : 'rgba(255,240,210,.18)'; c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), rnd(2, 9), rnd(1.5, 6), rnd(0, 3), 0, 7); c.fill(); } for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(120,115,105,.5)'; c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), rnd(5, 15), rnd(4, 10), rnd(0, 3), 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(rnd(0, w), rnd(0, h), rnd(2, 6), rnd(1.5, 4), 0, 0, 7); c.fill(); } }

        else if (kind === 'stone') { const s = w / 4; for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 4; xx++) { const g = 225 + Math.floor(rnd(-28, 18)); c.fillStyle = 'rgb(' + g + ',' + g + ',' + (g - 6) + ')'; c.fillRect(xx * s + 5, yy * s + 5, s - 10, s - 10); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 4; c.strokeRect(xx * s + 8, yy * s + 8, s - 16, s - 16); c.strokeStyle = 'rgba(40,35,30,.55)'; c.lineWidth = 7; c.strokeRect(xx * s + 3, yy * s + 3, s - 6, s - 6); } for (let i = 0; i < 3200; i++) { c.fillStyle = Math.random() > 0.5 ? 'rgba(50,45,40,.14)' : 'rgba(255,255,255,.16)'; c.fillRect(rnd(0, w), rnd(0, h), 2.4, 2.4); } for (let i = 0; i < 46; i++) { c.strokeStyle = 'rgba(45,40,35,.4)'; c.lineWidth = 1.6; let px = rnd(0, w), py = rnd(0, h); c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 6; k++) { px += rnd(-34, 34); py += rnd(-34, 34); c.lineTo(px, py); } c.stroke(); } }

        else if (kind === 'sand') { for (let y = 0; y < h; y += 7) { c.strokeStyle = 'rgba(160,120,60,' + (0.10 + 0.10 * Math.abs(Math.sin(y * 0.05))) + ')'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.02 + y * 0.11) * 7); c.stroke(); } for (let i = 0; i < 5200; i++) { c.fillStyle = Math.random() > 0.5 ? 'rgba(150,110,55,.18)' : 'rgba(255,255,240,.22)'; c.fillRect(rnd(0, w), rnd(0, h), 2, 2); } }

        else if (kind === 'snow') { for (let i = 0; i < 130; i++) { const gx = rnd(0, w), gy = rnd(0, h), r = rnd(40, 150); const gr = c.createRadialGradient(gx, gy, 4, gx, gy, r); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(170,200,230,.16)'); c.fillStyle = gr; c.beginPath(); c.ellipse(gx, gy, r, r * 0.45, rnd(0, 3), 0, 7); c.fill(); } for (let i = 0; i < 900; i++) { c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(rnd(0, w), rnd(0, h), 2.2, 2.2); } }

        else if (kind === 'rock') { for (let y = 0; y < h; y += rnd(26, 60)) { c.fillStyle = 'rgba(60,50,40,' + rnd(0.08, 0.24) + ')'; c.fillRect(0, y, w, rnd(5, 16)); } for (let i = 0; i < 3800; i++) { c.fillStyle = Math.random() > 0.5 ? 'rgba(45,38,30,.18)' : 'rgba(255,250,235,.15)'; c.fillRect(rnd(0, w), rnd(0, h), rnd(2, 6), rnd(2, 5)); } for (let i = 0; i < 70; i++) { c.strokeStyle = 'rgba(35,30,25,.5)'; c.lineWidth = rnd(1.4, 3); let px = rnd(0, w), py = rnd(0, h); c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 7; k++) { px += rnd(-46, 46); py += rnd(-20, 46); c.lineTo(px, py); } c.stroke(); } }

        else if (kind === 'wood') { const s = h / 5; for (let yy = 0; yy < 5; yy++) { c.fillStyle = 'rgba(120,75,35,' + rnd(0.10, 0.24) + ')'; c.fillRect(0, yy * s, w, s); c.fillStyle = 'rgba(40,22,8,.65)'; c.fillRect(0, yy * s - 3, w, 6); for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(80,48,20,' + rnd(0.12, 0.3) + ')'; c.lineWidth = rnd(1, 2.6); const gy = yy * s + rnd(6, s - 6); c.beginPath(); c.moveTo(0, gy); c.bezierCurveTo(w * 0.3, gy + rnd(-5, 5), w * 0.7, gy + rnd(-5, 5), w, gy); c.stroke(); } } }

        else if (kind === 'crystal') { for (let i = 0; i < 240; i++) { const gx = rnd(0, w), gy = rnd(0, h), r = rnd(18, 74); c.fillStyle = 'rgba(' + Math.floor(rnd(150, 255)) + ',' + Math.floor(rnd(140, 230)) + ',255,' + rnd(0.10, 0.30) + ')'; c.beginPath(); c.moveTo(gx, gy - r); c.lineTo(gx + r * 0.6, gy); c.lineTo(gx, gy + r); c.lineTo(gx - r * 0.6, gy); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke(); } }

        else if (kind === 'lava') { c.fillStyle = '#3a3438'; c.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { c.strokeStyle = 'rgba(255,' + Math.floor(rnd(70, 160)) + ',20,' + rnd(0.5, 0.95) + ')'; c.lineWidth = rnd(2, 7); let px = rnd(0, w), py = rnd(0, h); c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 8; k++) { px += rnd(-70, 70); py += rnd(-70, 70); c.lineTo(px, py); } c.stroke(); } for (let i = 0; i < 1600; i++) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(rnd(0, w), rnd(0, h), rnd(2, 7), rnd(2, 7)); } }

        else { for (let i = 0; i < 4200; i++) { c.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.08)'; c.fillRect(rnd(0, w), rnd(0, h), 2, 4); } }

      });

      const floorKind = (tile: string, x: number, y: number) => {

        const zone = zoneAt(x, y);

        if (tile === 'W') return 'water'; if (tile === '=') return 'dirt'; if (tile === 'P') return 'stone';

        if (tile === 'B') return 'wood'; if (tile === 's' || tile === 'd') return 'sand';

        if (tile === 'n') return 'snow'; if (tile === 'c') return 'crystal'; if (tile === 'l') return 'lava';

        if (tile === 'R' || tile === 'M' || tile === 'r') return 'rock';

        if (zone === 'Dunehaven' || zone === 'Coral Bay Town' || zone === 'Mirrorport') return 'sand';

        if (zone === 'Frostpeak Village') return 'snow';

        if (zone === 'Cinder Hills' || zone === 'Emberfall Basin') return 'dirt';

        return 'grass';

      };

      const floorTiles: Record<string, [number, number, string][]> = {};

      const dummy = new THREE.Object3D();

      const trees: [number, number][] = []; const rocks: [number, number, boolean][] = []; const grassTufts: [number, number][] = [];

      const scatter: [number, number, string][] = []; const pathTiles: [number, number][] = [];

      const fences: [number, number][] = []; const signs: [number, number][] = []; const flowerTiles: [number, number][] = []; const waterTiles: [number, number][] = []; const bridgeTiles: [number, number][] = [];

      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {

        const tile = tileAt(x, y);

        const fk = floorKind(tile, x, y); (floorTiles[fk] = floorTiles[fk] || []).push([x, y, tile]);

        if (tile === 'T') trees.push([x, y]);

        else if (tile === 'R' || tile === 'M') rocks.push([x, y, tile === 'M']);

        else if (tile === ',') grassTufts.push([x, y]);

        if ((tile === '.' || tile === 'f' || tile === 'F') && pseudo3(x, y, 41) > 0.55) scatter.push([x, y, tile]);

        if ((tile === '=' || tile === 'P') && pseudo3(x, y, 43) > 0.35) pathTiles.push([x, y]);

        if (tile === '#') fences.push([x, y]);

        else if (tile === 'S') signs.push([x, y]);

        else if (tile === 'f' || tile === 'F') flowerTiles.push([x, y]);

        else if (tile === 'W') waterTiles.push([x, y]);

        else if (tile === 'B') bridgeTiles.push([x, y]);

      }

      Object.entries(floorTiles).forEach(([kind, list]) => {

        const tex = kind === 'water' ? groundTex : floorTex(kind);

        const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.22, 1.02),

          new THREE.MeshPhysicalMaterial({ roughness: kind === 'snow' ? 0.5 : kind === 'crystal' ? 0.22 : 0.94, metalness: kind === 'crystal' ? 0.2 : 0, map: tex, bumpMap: tex, bumpScale: kind === 'stone' ? 0.16 : 0.11, roughnessMap: tex, clearcoat: kind === 'stone' || kind === 'crystal' ? 0.35 : 0.05, clearcoatRoughness: 0.4, envMapIntensity: 0.6, emissive: kind === 'lava' ? '#571f00' : '#000000', emissiveMap: kind === 'lava' ? tex : undefined }), list.length);

        mesh.receiveShadow = true;

        list.forEach(([x, y, tile], i) => {

          dummy.position.set(x + 0.5, tile === 'W' ? -0.16 : -0.11, y + 0.5);

          dummy.rotation.set(0, (Math.floor(pseudo3(x, y, 71) * 4) * Math.PI) / 2, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();

          mesh.setMatrixAt(i, dummy.matrix); mesh.setColorAt(i, kind === 'lava' ? new THREE.Color('#ffffff') : tileColor(tile, x, y));

        });

        scene.add(mesh);

      });


      /* trees: instanced trunks + canopies, biome coloured */

      const trunkIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.08, 0.19, 0.95, 12), new THREE.MeshStandardMaterial({ color: '#7a5230', roughness: 0.95, map: woodTex, bumpMap: woodTex, bumpScale: 0.096 }), trees.length);

      const canopyIM = new THREE.InstancedMesh(roughGeo(new THREE.IcosahedronGeometry(0.68, 2), 0.34),

        windify(new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: true, map: leafTex, bumpMap: leafTex, bumpScale: 0.14 }), 0.035), trees.length);

      trunkIM.castShadow = true; canopyIM.castShadow = true;

      trees.forEach(([x, y], i) => {

        const zone = zoneAt(x, y); const sc = 0.9 + pseudo3(x, y, 3) * 0.55;

        dummy.position.set(x + 0.5, 0.45 * sc, y + 0.5); dummy.rotation.set(0, pseudo3(x, y, 6) * 3, 0);

        dummy.scale.set(sc, sc, sc); dummy.updateMatrix(); trunkIM.setMatrixAt(i, dummy.matrix);

        const pine = zone === 'Frostpeak Village' || zone === 'Whisperwood Forest' || pseudo3(x, y, 8) > 0.6;

        dummy.position.set(x + 0.5, (pine ? 1.5 : 1.42) * sc, y + 0.5);

        dummy.scale.set(sc * (pine ? 0.95 : 1.05), sc * (pine ? 1.28 : 0.92), sc * (pine ? 0.95 : 1.05));

        dummy.updateMatrix(); canopyIM.setMatrixAt(i, dummy.matrix);

        const col = zone === 'Frostpeak Village' ? '#dceef5' : zone === 'Crystalford' ? '#9b6dd6'

          : zone === 'Dunehaven' ? '#3f9e4d' : zone === 'Sunpetal Fields' && pseudo3(x, y, 9) > 0.5 ? '#f2a7c3'

          : zone === 'Cinder Hills' ? '#d97b2e' : pine ? '#3d8a47' : '#46a855';

        canopyIM.setColorAt(i, new THREE.Color(col).offsetHSL(0, 0, pseudo3(x, y, 5) * 0.06 - 0.03));

      });

      scene.add(trunkIM); scene.add(canopyIM);

      const canopyTopIM = new THREE.InstancedMesh(roughGeo(new THREE.IcosahedronGeometry(0.42, 2), 0.4),

        windify(new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: true, map: leafTex, bumpMap: leafTex, bumpScale: 0.14 }), 0.05), trees.length);

      canopyTopIM.castShadow = true;

      trees.forEach(([x, y], i) => {

        const zone = zoneAt(x, y); const sc = 0.9 + pseudo3(x, y, 3) * 0.55;

        dummy.position.set(x + 0.5 + (pseudo3(x, y, 11) - 0.5) * 0.4, 1.95 * sc, y + 0.5 + (pseudo3(y, x, 11) - 0.5) * 0.4);

        dummy.rotation.set(0, pseudo3(x, y, 12) * 3, 0); dummy.scale.set(sc, sc * 0.85, sc);

        dummy.updateMatrix(); canopyTopIM.setMatrixAt(i, dummy.matrix);

        const col = zone === 'Frostpeak Village' ? '#eef7fb' : zone === 'Crystalford' ? '#b388eb'

          : zone === 'Sunpetal Fields' && pseudo3(x, y, 9) > 0.5 ? '#f7c3d8'

          : zone === 'Cinder Hills' ? '#e8943e' : '#57b96a';

        canopyTopIM.setColorAt(i, new THREE.Color(col));

      });

      scene.add(canopyTopIM);

      /* side canopy blobs so trees read as layered foliage, not one ball */

      const canopySideIM = new THREE.InstancedMesh(roughGeo(new THREE.IcosahedronGeometry(0.4, 2), 0.42),

        windify(new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: true, map: leafTex, bumpMap: leafTex, bumpScale: 0.14 }), 0.045), Math.max(1, trees.length * 3));

      canopySideIM.castShadow = true;

      trees.forEach(([x, y], i) => {

        const zone = zoneAt(x, y); const sc = 0.9 + pseudo3(x, y, 3) * 0.55;

        for (let j = 0; j < 3; j++) {

          const ang = pseudo3(x, y, 21 + j) * Math.PI * 2;

          dummy.position.set(x + 0.5 + Math.cos(ang) * 0.48 * sc, (1.25 + pseudo3(y, x, 23 + j) * 0.35) * sc, y + 0.5 + Math.sin(ang) * 0.48 * sc);

          dummy.rotation.set(0, pseudo3(x, y, 25 + j) * 3, 0);

          const ss = sc * (0.8 + pseudo3(x, y, 27 + j) * 0.45); dummy.scale.set(ss, ss * 0.82, ss); dummy.updateMatrix();

          canopySideIM.setMatrixAt(i * 3 + j, dummy.matrix);

          const col = zone === 'Frostpeak Village' ? '#e4f2f8' : zone === 'Crystalford' ? '#a87fe0'

            : zone === 'Sunpetal Fields' && pseudo3(x, y, 9) > 0.5 ? '#f4b8d0'

            : zone === 'Cinder Hills' ? '#e08434' : j ? '#4caf5c' : '#3d9950';

          canopySideIM.setColorAt(i * 3 + j, new THREE.Color(col).offsetHSL(0, 0, pseudo3(x, y, 29 + j) * 0.05 - 0.025));

        }

      });

      scene.add(canopySideIM);

      /* stepping stones worn into paths and town paving */

      const stoneIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.36, 0.07, 9),

        new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true, map: grainTex, bumpMap: grainTex, bumpScale: 0.09 }), Math.max(1, pathTiles.length));

      stoneIM.receiveShadow = true;

      pathTiles.forEach(([x, y], i) => {

        dummy.position.set(x + 0.3 + pseudo3(x, y, 31) * 0.4, 0.035, y + 0.3 + pseudo3(y, x, 31) * 0.4);

        dummy.rotation.set(0, pseudo3(x, y, 33) * 3, 0);

        const ss = 0.75 + pseudo3(x, y, 35) * 0.6; dummy.scale.set(ss, 1, ss * (0.8 + pseudo3(y, x, 35) * 0.35)); dummy.updateMatrix();

        stoneIM.setMatrixAt(i, dummy.matrix);

        stoneIM.setColorAt(i, new THREE.Color(['#cbb894', '#c9b995', '#bfae8c', '#d4c5a2'][i % 4]));

      });

      scene.add(stoneIM);

      /* angled branches reaching into each canopy */

      const branchIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.07, 0.85, 7),

        new THREE.MeshStandardMaterial({ color: '#6b4423', roughness: 0.95, map: woodTex, bumpMap: woodTex, bumpScale: 0.09 }), Math.max(1, trees.length * 3));

      branchIM.castShadow = true;

      trees.forEach(([x, y], i) => {

        const sc = 0.9 + pseudo3(x, y, 3) * 0.55;

        for (let j = 0; j < 3; j++) {

          const ang = pseudo3(x, y, 41 + j) * Math.PI * 2;

          dummy.position.set(x + 0.5 + Math.cos(ang) * 0.28 * sc, 1.05 * sc, y + 0.5 + Math.sin(ang) * 0.28 * sc);

          dummy.rotation.set(Math.sin(ang) * 0.85, 0, -Math.cos(ang) * 0.85);

          dummy.scale.set(sc, sc, sc); dummy.updateMatrix();

          branchIM.setMatrixAt(i * 3 + j, dummy.matrix);

        }

      });

      scene.add(branchIM);

      /* root flares gripping the ground at each trunk base */

      const rootIM = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.42, 7),

        new THREE.MeshStandardMaterial({ color: '#6b4423', roughness: 0.95, map: woodTex, bumpMap: woodTex, bumpScale: 0.09 }), Math.max(1, trees.length * 4));

      trees.forEach(([x, y], i) => {

        const sc = 0.9 + pseudo3(x, y, 3) * 0.55;

        for (let j = 0; j < 4; j++) {

          const ang = (j * Math.PI) / 2 + pseudo3(x, y, 51) * 1.2;

          dummy.position.set(x + 0.5 + Math.cos(ang) * 0.17 * sc, 0.1 * sc, y + 0.5 + Math.sin(ang) * 0.17 * sc);

          dummy.rotation.set(Math.sin(ang) * 1.05, 0, -Math.cos(ang) * 1.05);

          dummy.scale.set(sc, sc, sc); dummy.updateMatrix();

          rootIM.setMatrixAt(i * 4 + j, dummy.matrix);

        }

      });

      scene.add(rootIM);

      /* soft colour patches breaking up open fields */

      const patchIM = new THREE.InstancedMesh(new THREE.CircleGeometry(0.85, 18),

        new THREE.MeshStandardMaterial({ roughness: 1, transparent: true, opacity: 0.32, depthWrite: false }), Math.max(1, scatter.length));

      scatter.forEach(([x, y], i) => {

        dummy.position.set(x + 0.5, 0.012, y + 0.5); dummy.rotation.set(-Math.PI / 2, 0, pseudo3(x, y, 61) * 3);

        const ss = 0.8 + pseudo3(x, y, 63) * 1.5; dummy.scale.set(ss, ss * (0.65 + pseudo3(y, x, 63) * 0.5), 1); dummy.updateMatrix();

        patchIM.setMatrixAt(i, dummy.matrix);

        patchIM.setColorAt(i, new THREE.Color(['#8fd06a', '#5da84a', '#a8dc8f', '#4c9440'][i % 4]));

      });

      patchIM.renderOrder = 1; scene.add(patchIM);

      /* drifting pollen / fireflies around the player */

      const pollenCount = 120; /* reduced from 420 for render speed */ const pollenPos = new Float32Array(pollenCount * 3); const pollenSeed = new Float32Array(pollenCount);

      for (let i = 0; i < pollenCount; i++) { pollenSeed[i] = Math.random() * 100; }

      const pollenGeo = new THREE.BufferGeometry();

      pollenGeo.setAttribute('position', new THREE.BufferAttribute(pollenPos, 3));

      const pollen = new THREE.Points(pollenGeo, new THREE.PointsMaterial({ color: '#fff3b0', size: 0.09, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));

      pollen.frustumCulled = false; scene.add(pollen);

      /* leaves occasionally falling from nearby trees, fluttering as they drop */

      const leafCount = 90;

      const leafIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.11), new THREE.MeshStandardMaterial({ color: '#5da84a', roughness: 0.9, side: THREE.DoubleSide }), leafCount);

      leafIM.frustumCulled = false; scene.add(leafIM);

      const leafState = Array.from({ length: leafCount }, () => ({ x: 0, y: -10, z: 0, vy: 0, phase: Math.random() * 100, active: false, rest: 0 }));

      const leafDummy = new THREE.Object3D(); const leafColor = new THREE.Color();


      const rockIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0),

        new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true, map: grainTex, bumpMap: grainTex, bumpScale: 0.112 }), Math.max(1, rocks.length));

      rockIM.castShadow = true;

      rocks.forEach(([x, y, big], i) => {

        const sc = big ? 1.7 : 0.85 + pseudo3(x, y, 2) * 0.4;

        dummy.position.set(x + 0.5, 0.32 * sc, y + 0.5); dummy.rotation.set(0, pseudo3(x, y, 7) * 3, 0);

        dummy.scale.set(sc, sc * 0.85, sc); dummy.updateMatrix(); rockIM.setMatrixAt(i, dummy.matrix);

        rockIM.setColorAt(i, new THREE.Color(zoneAt(x, y) === 'Crystalford' ? '#a678e0' : '#8d9299'));

      });

      scene.add(rockIM);


      const tuftIM = new THREE.InstancedMesh(bladeCrossGeo(0.95, 0.88), windify(new THREE.MeshStandardMaterial({ roughness: 0.9, map: bladeTex, alphaTest: 0.42, side: THREE.DoubleSide }), 0.15), Math.max(1, grassTufts.length * 9));

      grassTufts.forEach(([x, y], i) => {

        for (let j = 0; j < 9; j++) {

          dummy.position.set(x + 0.14 + pseudo3(x, y, j + 1) * 0.72, 0.0, y + 0.22 + pseudo3(y, x, j + 1) * 0.56);

          dummy.rotation.set((pseudo3(x, y, j + 5) - 0.5) * 0.35, pseudo3(x, y, j) * 3, (pseudo3(y, x, j + 5) - 0.5) * 0.35);

          const sc = 0.75 + pseudo3(x, y, j + 2) * 0.65; dummy.scale.set(sc, sc * (0.9 + pseudo3(y, x, j) * 0.5), sc);

          dummy.updateMatrix(); tuftIM.setMatrixAt(i * 9 + j, dummy.matrix);

          tuftIM.setColorAt(i * 9 + j, new THREE.Color(['#1f6b2e', '#27823a', '#1a5c27', '#2f9447'][(i + j) % 4]));

        }

      });

      scene.add(tuftIM);

      /* ground detail scatter: grass blades, pebbles, tiny blooms, mushrooms */

      {

        const bladeIM = new THREE.InstancedMesh(bladeCrossGeo(0.34, 0.24),

          windify(new THREE.MeshStandardMaterial({ roughness: 0.9, map: bladeTex, alphaTest: 0.42, side: THREE.DoubleSide }), 0.12), Math.max(1, scatter.length * 4));

        const pebIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.07, 0),

          new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true, map: grainTex }), Math.max(1, scatter.length));

        const bloomIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 7),

          new THREE.MeshStandardMaterial({ roughness: 0.65, emissive: '#ffffff', emissiveIntensity: 0.06 }), Math.max(1, scatter.length));

        scatter.forEach(([x, y], i) => {

          for (let j = 0; j < 4; j++) {

            dummy.position.set(x + 0.08 + pseudo3(x, y, j + 51) * 0.84, 0.0, y + 0.15 + pseudo3(y, x, j + 51) * 0.7);

            dummy.rotation.set((pseudo3(x, y, j + 55) - 0.5) * 0.5, pseudo3(x, y, j + 59) * 3, (pseudo3(y, x, j + 55) - 0.5) * 0.5);

            const bs = 0.8 + pseudo3(x, y, j + 63) * 0.9; dummy.scale.set(bs, bs, bs); dummy.updateMatrix();

            bladeIM.setMatrixAt(i * 4 + j, dummy.matrix);

            bladeIM.setColorAt(i * 4 + j, new THREE.Color(['#7cc46a', '#8fce7c', '#74ba62', '#86c873'][(i + j) % 4]));

          }

          dummy.position.set(x + 0.2 + pseudo3(x, y, 71) * 0.6, 0.035, y + 0.2 + pseudo3(y, x, 71) * 0.6);

          dummy.rotation.set(0, pseudo3(x, y, 73) * 3, 0); dummy.scale.set(1, 0.55, 1); dummy.updateMatrix();

          pebIM.setMatrixAt(i, dummy.matrix);

          pebIM.setColorAt(i, new THREE.Color(['#9aa0a3', '#b8b0a0', '#8d9299'][(i) % 3]));

          dummy.position.set(x + 0.25 + pseudo3(x, y, 79) * 0.5, 0.17, y + 0.25 + pseudo3(y, x, 79) * 0.5);

          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 0.75, 1); dummy.updateMatrix();

          bloomIM.setMatrixAt(i, dummy.matrix);

          bloomIM.setColorAt(i, new THREE.Color(['#ffffff', '#ffd54d', '#f29bb4', '#b388eb'][(i) % 4]));

        });

        scene.add(bladeIM); scene.add(pebIM); scene.add(bloomIM);

        /* shrubs tucked beside a share of the trees */

        const shrubTrees = trees.filter(([x, y]) => pseudo3(x, y, 83) > 0.55);

        const shrubIM = new THREE.InstancedMesh(roughGeo(new THREE.IcosahedronGeometry(0.34, 1), 0.45),

          windify(new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: true, map: leafTex, bumpMap: leafTex, bumpScale: 0.12 }), 0.03), Math.max(1, shrubTrees.length));

        shrubIM.castShadow = true;

        shrubTrees.forEach(([x, y], i) => {

          dummy.position.set(x + 0.5 + (pseudo3(x, y, 89) - 0.5) * 1.1, 0.24, y + 0.5 + (pseudo3(y, x, 89) - 0.5) * 1.1);

          dummy.rotation.set(0, pseudo3(x, y, 97) * 3, 0);

          const ss = 0.8 + pseudo3(x, y, 101) * 0.7; dummy.scale.set(ss, ss * 0.72, ss); dummy.updateMatrix();

          shrubIM.setMatrixAt(i, dummy.matrix);

          shrubIM.setColorAt(i, new THREE.Color(zoneAt(x, y) === 'Sunpetal Fields' && pseudo3(x, y, 103) > 0.6 ? '#e88bb0' : '#3d9950').offsetHSL(0, 0, pseudo3(x, y, 107) * 0.05 - 0.025));

        });

        scene.add(shrubIM);

      }


      /* buildings: 3D walls, gable roofs, doors, glowing windows */

      const buildingGroups: any[] = [];

      for (const b of BUILDINGS) {

        const g = new THREE.Group();

        const walls = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.92, 2.5, b.h * 0.92), new THREE.MeshStandardMaterial({ color: b.wall, roughness: 0.9, map: wallTex, bumpMap: wallTex, bumpScale: 0.09, roughnessMap: wallTex }));

        walls.position.y = 1.25; walls.castShadow = true; walls.receiveShadow = true; g.add(walls);

        /* gable roof: triangular prism, ridge running east-west */

        const rw = b.w * 0.53; const rd = b.h * 0.53; const rh = 1.08;

        const verts = new Float32Array([

          -rw,0,rd,  rw,0,rd,  rw,rh,0,   -rw,0,rd,  rw,rh,0,  -rw,rh,0,

          rw,0,-rd, -rw,0,-rd, -rw,rh,0,  rw,0,-rd, -rw,rh,0,  rw,rh,0,

          -rw,0,-rd, -rw,0,rd, -rw,rh,0,

          rw,0,rd,   rw,0,-rd,  rw,rh,0,

        ]);

        const roofGeo = new THREE.BufferGeometry();

        roofGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));

        const uvs = new Float32Array(verts.length / 3 * 2);

        for (let vi = 0; vi < verts.length / 3; vi++) { uvs[vi * 2] = verts[vi * 3] * 0.35; uvs[vi * 2 + 1] = (verts[vi * 3 + 1] + verts[vi * 3 + 2]) * 0.35; }

        roofGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

        roofGeo.computeVertexNormals();

        const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.8, side: THREE.DoubleSide, flatShading: true, map: roofTex, bumpMap: roofTex, bumpScale: 0.11, roughnessMap: roofTex }));

        roof.position.y = 2.5; roof.castShadow = true; g.add(roof);

        const ridge = new THREE.Mesh(new THREE.BoxGeometry(b.w * 1.14, 0.14, 0.22), mat(b.roof, 0.7));

        ridge.position.y = 2.5 + rh; g.add(ridge);

        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.42), mat('#9a6b5a'));

        chimney.position.set(b.w * 0.3, 2.5 + rh * 0.72, 0); chimney.castShadow = true; g.add(chimney);

        const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1), new THREE.MeshPhysicalMaterial({ color: '#8a5a30', roughness: 0.72, map: woodTex, bumpMap: woodTex, bumpScale: 0.08, clearcoat: 0.3, clearcoatRoughness: 0.5 }));

        door.position.set(0, 0.75, b.h * 0.46 + 0.03); g.add(door);

        const winMat = new THREE.MeshPhysicalMaterial({ color: '#bfe4f7', emissive: '#ffca55', emissiveIntensity: 0.45, roughness: 0.06, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 });

        for (const wx of [-b.w * 0.28, b.w * 0.28]) {

          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.06), mat('#ffffff', 0.7));

          frame.position.set(wx, 1.45, b.h * 0.46 + 0.02); g.add(frame);

          const win = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.08), winMat);

          win.position.set(wx, 1.45, b.h * 0.46 + 0.04); g.add(win);

          const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.09), mat('#ffffff', 0.7));

          barV.position.set(wx, 1.45, b.h * 0.46 + 0.045); g.add(barV);

          const barH = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.09), mat('#ffffff', 0.7));

          barH.position.set(wx, 1.45, b.h * 0.46 + 0.045); g.add(barH);

        }

        const awning = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.52, 0.08, 0.8),

          new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.85, map: roofTex, bumpMap: roofTex, bumpScale: 0.072 }));

        awning.position.set(0, 2.18, b.h * 0.46 + 0.34); awning.rotation.x = 0.42; awning.castShadow = true; g.add(awning);

        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.1), mat(b.roof, 0.7));

        signBoard.position.set(0, 2.38, b.h * 0.46 + 0.3); g.add(signBoard);

        /* foundation skirt, corner posts, door frame/step/knob, eave trim, flower boxes */

        const slab = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.7, 0.14, b.h + 1.7), mat('#b8b0a0', 0.95));

        slab.position.y = 0.07; slab.receiveShadow = true; g.add(slab);

        const skirt = new THREE.Mesh(new THREE.BoxGeometry(b.w * 1.02, 0.44, b.h * 1.02), mat('#7d838a', 0.95));

        skirt.position.y = 0.22; skirt.receiveShadow = true; g.add(skirt);

        for (const cx of [-b.w * 0.46, b.w * 0.46]) for (const cz of [-b.h * 0.46, b.h * 0.46]) {

          const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 0.18), new THREE.MeshStandardMaterial({ color: '#7a5230', roughness: 0.9, map: woodTex, bumpMap: woodTex, bumpScale: 0.080 }));

          post.position.set(cx, 1.25, cz); post.castShadow = true; g.add(post);

        }

        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.58, 0.07), mat('#ffffff', 0.7));

        doorFrame.position.set(0, 0.82, b.h * 0.46 + 0.015); g.add(doorFrame);

        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffd54d', roughness: 0.3, metalness: 0.75 }));

        knob.position.set(0.28, 0.78, b.h * 0.46 + 0.12); g.add(knob);

        const step = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 0.5), mat('#9fb2bd', 0.9));

        step.position.set(0, 0.07, b.h * 0.46 + 0.28); step.receiveShadow = true; g.add(step);

        for (const ez of [-b.h * 0.53, b.h * 0.53]) {

          const eave = new THREE.Mesh(new THREE.BoxGeometry(b.w * 1.08, 0.09, 0.16), mat('#ffffff', 0.75));

          eave.position.set(0, 2.52, ez); g.add(eave);

        }

        for (const wx of [-b.w * 0.28, b.w * 0.28]) {

          const box = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.16, 0.2), new THREE.MeshStandardMaterial({ color: '#7a5230', roughness: 0.9, map: woodTex }));

          box.position.set(wx, 1.02, b.h * 0.46 + 0.12); g.add(box);

          for (let fj = 0; fj < 4; fj++) {

            const fl = new THREE.Mesh(new THREE.SphereGeometry(0.075, 9, 8), mat(['#f29bb4', '#e4572e', '#ffd54d', '#ffffff'][fj], 0.65));

            fl.position.set(wx - 0.27 + fj * 0.18, 1.16, b.h * 0.46 + 0.14); fl.scale.y = 0.8; g.add(fl);

          }

        }

        /* ultra detail: gutters, wall trim band, door panels, chimney cap */

        for (const ez of [-b.h * 0.55, b.h * 0.55]) {

          const gutter = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, b.w * 1.1, 10), mat('#5a646e', 0.45));

          gutter.rotation.z = Math.PI / 2; gutter.position.set(0, 2.46, ez); g.add(gutter);

        }

        const trimBand = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.95, 0.12, b.h * 0.95), mat('#ffffff', 0.7));

        trimBand.position.y = 2.34; g.add(trimBand);

        for (const py of [1.08, 0.48]) {

          const panel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.04), mat('#6a4020', 0.75));

          panel.position.set(0, py, b.h * 0.46 + 0.09); g.add(panel);

        }

        const chimCap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, 0.56), mat('#6e4a3a', 0.85));

        chimCap.position.set(b.w * 0.3, 2.5 + rh * 0.72 + 0.5, 0); g.add(chimCap);

        /* floating name label so every building is identifiable at a glance */

        {

          const icon = b.kind === 'heal' ? '✚' : b.kind === 'shop' ? '🛒' : b.kind === 'lab' ? '🔬'

            : b.kind.startsWith('gym') ? '🏆' : '🏠';

          const text = `${icon} ${b.label}`;

          const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 224;

          const c = cv.getContext('2d')!; c.scale(2, 2);

          const pill = (x: number, y: number, w: number, h: number, r: number) => {

            c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);

            c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);

            c.arcTo(x, y, x + w, y, r); c.closePath();

          };

          pill(6, 6, 500, 100, 50);

          c.fillStyle = b.kind === 'house' ? 'rgba(20,32,44,.85)' : 'rgba(10,22,34,.95)'; c.fill();

          c.lineWidth = 7; c.strokeStyle = b.kind === 'heal' ? '#ff5a4d' : b.kind === 'shop' ? '#4db2e8'

            : b.kind.startsWith('gym') ? '#ffd54d' : b.kind === 'lab' ? '#b388eb' : 'rgba(255,255,255,.45)';

          c.stroke();

          c.font = '900 54px system-ui, sans-serif'; c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle';

          c.lineWidth = 9; c.strokeStyle = 'rgba(5,12,20,.9)'; c.strokeText(text, 256, 60, 470);

          c.fillStyle = '#ffffff'; c.fillText(text, 256, 60, 470);

          const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;

          const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));

          const lw = b.kind === 'house' ? 2.6 : 3.4; label.userData.baseW = lw;

          label.scale.set(lw, lw * 112 / 512, 1);

          label.position.set(0, 4.35, 0); label.renderOrder = 20; label.userData.noFade = true; g.userData.label = label;

          g.add(label);

        }

        g.position.set(b.x + b.w / 2, 0, b.y + b.h / 2);

        const facing = buildingFacing(b);

        g.rotation.y = facing === 1 ? Math.PI : facing === 2 ? Math.PI / 2 : facing === 3 ? -Math.PI / 2 : 0;

        g.traverse((o: any) => { if (o.material) { o.material = o.material.clone(); o.userData.origTransparent = !!o.material.transparent; } });

        scene.add(g); buildingGroups.push({ g, b });

      }


      /* legendary shrines in 3D: stepped altar, pillars, floating crystal

         in the shrine's colour; crystal grays out once dormant */

      const shrineCrystals: any[] = [];

      for (const shrine of [...SHRINES, { speciesId: 'portal', ...PORTAL_SHRINE }]) {

        const g = new THREE.Group();

        const stone = new THREE.MeshStandardMaterial({ color: '#b8a888', roughness: 0.95, flatShading: true });

        const stoneDark = new THREE.MeshStandardMaterial({ color: '#9a8a72', roughness: 0.95, flatShading: true });

        [[1.7, 0.16, stoneDark], [1.35, 0.34, stone], [1.0, 0.52, stoneDark]].forEach(([rad, h, m]: any) => {

          const step = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.06, 0.18, 8), m);

          step.position.y = h; step.castShadow = true; step.receiveShadow = true; g.add(step);

        });

        const altar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.7), stone);

        altar.position.y = 0.88; altar.castShadow = true; altar.receiveShadow = true; g.add(altar);

        for (const side of [-1, 1]) {

          const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 2.3, 8), stone);

          pillar.position.set(side * 1.25, 1.15, -0.25); pillar.castShadow = true; g.add(pillar);

          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.55), stoneDark);

          cap.position.set(side * 1.25, 2.38, -0.25); cap.castShadow = true; g.add(cap);

          const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.18, 0.55), stoneDark);

          base.position.set(side * 1.25, 0.09, -0.25); g.add(base);

        }

        const ringMat = new THREE.MeshStandardMaterial({ color: shrine.color, emissive: shrine.color, emissiveIntensity: 0.9, roughness: 0.4 });

        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.045, 8, 40), ringMat);

        ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; g.add(ring);

        const crystalMat = new THREE.MeshStandardMaterial({ color: shrine.color, emissive: shrine.color, emissiveIntensity: 0.85, roughness: 0.15, metalness: 0.1, flatShading: true, transparent: true, opacity: 0.95 });

        const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), crystalMat);

        crystal.scale.y = 1.9; crystal.position.y = 1.85; crystal.castShadow = true; g.add(crystal);

        shrineCrystals.push({ crystal, crystalMat, ringMat, color: shrine.color, speciesId: shrine.speciesId, phase: shrine.x * 0.7, dormant: !!(shrine as any).dormant, requiresArchon: !!(shrine as any).requiresArchon });

        g.position.set(shrine.x, 0, shrine.y);

        scene.add(g);

      }


      /* fences, signs, flowers, animated water surface */

      const fencePostIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), new THREE.MeshStandardMaterial({ color: '#a97c50', roughness: 0.9, map: woodTex, bumpMap: woodTex, bumpScale: 0.080 }), Math.max(1, fences.length * 3));

      const fenceRailIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.1, 0.07), new THREE.MeshStandardMaterial({ color: '#c99a5e', roughness: 0.9, map: woodTex, bumpMap: woodTex, bumpScale: 0.080 }), Math.max(1, fences.length * 2));

      fencePostIM.castShadow = true;

      fences.forEach(([x, y], i) => {

        [-0.38, 0, 0.38].forEach((ox, j) => {

          dummy.position.set(x + 0.5 + ox, 0.36, y + 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);

          dummy.updateMatrix(); fencePostIM.setMatrixAt(i * 3 + j, dummy.matrix);

        });

        [0.28, 0.55].forEach((oy, j) => {

          dummy.position.set(x + 0.5, oy, y + 0.5); dummy.updateMatrix(); fenceRailIM.setMatrixAt(i * 2 + j, dummy.matrix);

        });

      });

      scene.add(fencePostIM); scene.add(fenceRailIM);

      const signPostIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.08, 1.1, 6), mat('#8a6238'), Math.max(1, signs.length));

      const signBoardIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.85, 0.42, 0.08), mat('#c99a5e'), Math.max(1, signs.length));

      signBoardIM.castShadow = true;

      signs.forEach(([x, y], i) => {

        dummy.position.set(x + 0.5, 0.55, y + 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);

        dummy.updateMatrix(); signPostIM.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x + 0.5, 1.15, y + 0.5); dummy.updateMatrix(); signBoardIM.setMatrixAt(i, dummy.matrix);

      });

      scene.add(signPostIM); scene.add(signBoardIM);

      const flowerIM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 8),

        new THREE.MeshStandardMaterial({ roughness: 0.7 }), Math.max(1, flowerTiles.length * 13));

      flowerTiles.forEach(([x, y], i) => {

        for (let j = 0; j < 13; j++) {

          dummy.position.set(x + 0.14 + pseudo3(x, y, j) * 0.72, 0.16, y + 0.14 + pseudo3(y, x, j) * 0.72);

          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 0.8, 1); dummy.updateMatrix();

          flowerIM.setMatrixAt(i * 13 + j, dummy.matrix);

          flowerIM.setColorAt(i * 13 + j, new THREE.Color(['#f29bb4', '#f2b33d', '#ffffff', '#e4572e', '#b388eb'][(i + j) % 5]));

        }

      });

      scene.add(flowerIM);

      const waterMat = new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.86, roughness: 0.05, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5 });

      waterMat.onBeforeCompile = (sh: any) => {

        sh.uniforms.uTime = shaderTime;

        sh.vertexShader = 'uniform float uTime; varying vec3 vWPos;\n' + sh.vertexShader.replace('#include <begin_vertex>',

          '#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec4 wp4 = instanceMatrix * vec4(position, 1.0); vWPos = wp4.xyz;\n transformed.z += sin(uTime * 1.9 + wp4.x * 1.6 + wp4.z * 2.1) * 0.018 + cos(uTime * 1.3 + wp4.z * 2.7) * 0.012;\n#endif');

        sh.fragmentShader = 'uniform float uTime; varying vec3 vWPos;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',

          '#include <emissivemap_fragment>\n float sparkle = pow(max(0.0, sin(vWPos.x * 9.0 + uTime * 2.2) * sin(vWPos.z * 11.0 - uTime * 1.7)), 6.0);\n float ripple = sin(vWPos.x * 4.0 + vWPos.z * 5.0 + uTime * 1.4) * 0.5 + 0.5;\n totalEmissiveRadiance += vec3(0.55, 0.75, 0.9) * sparkle * 0.55 + vec3(0.05, 0.12, 0.18) * ripple;');

      };

      const waterIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.04, 1.04, 7, 7),

        waterMat, Math.max(1, waterTiles.length));

      const foamEdges: [number, number, number][] = [];

      waterTiles.forEach(([x, y], i) => {

        dummy.position.set(x + 0.5, 0.0, y + 0.5); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(1, 1, 1);

        dummy.updateMatrix(); waterIM.setMatrixAt(i, dummy.matrix);

        waterIM.setColorAt(i, new THREE.Color(['#3a9ad4', '#3896d0', '#3e9ed8', '#3692cc'][Math.floor(pseudo3(x, y, 31) * 4)]));

        if (tileAt(x, y - 1) !== 'W' && tileAt(x, y - 1) !== 'B') foamEdges.push([x + 0.5, y + 0.08, 0]);

        if (tileAt(x, y + 1) !== 'W' && tileAt(x, y + 1) !== 'B') foamEdges.push([x + 0.5, y + 0.92, 0]);

        if (tileAt(x - 1, y) !== 'W' && tileAt(x - 1, y) !== 'B') foamEdges.push([x + 0.08, y + 0.5, 1]);

        if (tileAt(x + 1, y) !== 'W' && tileAt(x + 1, y) !== 'B') foamEdges.push([x + 0.92, y + 0.5, 1]);

      });

      scene.add(waterIM);

      const foamIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.04, 0.16),

        new THREE.MeshStandardMaterial({ color: '#eaf7ff', transparent: true, opacity: 0.75, roughness: 0.4 }),

        Math.max(1, foamEdges.length));

      foamEdges.forEach(([fx, fy, rot], i) => {

        dummy.position.set(fx, 0.03, fy); dummy.rotation.set(0, rot ? Math.PI / 2 : 0, 0); dummy.scale.set(1, 1, 1);

        dummy.updateMatrix(); foamIM.setMatrixAt(i, dummy.matrix);

      });

      scene.add(foamIM);

      /* sparkles on the surface */

      const sparkTiles = waterTiles.filter(([x, y]) => pseudo3(x, y, 21) > 0.72);

      const sparkIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.07),

        new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.55 }),

        Math.max(1, sparkTiles.length));

      sparkTiles.forEach(([x, y], i) => {

        dummy.position.set(x + 0.25 + pseudo3(x, y, 22) * 0.5, 0.035, y + 0.25 + pseudo3(y, x, 22) * 0.5);

        dummy.rotation.set(-Math.PI / 2, 0, pseudo3(x, y, 23) * 0.8 - 0.4); dummy.scale.set(1, 1, 1);

        dummy.updateMatrix(); sparkIM.setMatrixAt(i, dummy.matrix);

      });

      scene.add(sparkIM);

      /* bridge: raised planks, posts and rails where it meets water */

      const plankIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.16, 1.02),

        new THREE.MeshStandardMaterial({ roughness: 0.9, map: woodTex, bumpMap: woodTex, bumpScale: 0.088 }), Math.max(1, bridgeTiles.length));

      plankIM.castShadow = true; plankIM.receiveShadow = true;

      const railSegs: [number, number, number][] = [];

      bridgeTiles.forEach(([x, y], i) => {

        dummy.position.set(x + 0.5, 0.1, y + 0.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);

        dummy.updateMatrix(); plankIM.setMatrixAt(i, dummy.matrix);

        plankIM.setColorAt(i, new THREE.Color(['#a87a4e', '#a37447', '#ad8054'][Math.floor(pseudo3(x, y, 32) * 3)]));

        if (tileAt(x, y - 1) === 'W') railSegs.push([x + 0.5, y + 0.12, 0]);

        if (tileAt(x, y + 1) === 'W') railSegs.push([x + 0.5, y + 0.88, 0]);

        if (tileAt(x - 1, y) === 'W') railSegs.push([x + 0.12, y + 0.5, 1]);

        if (tileAt(x + 1, y) === 'W') railSegs.push([x + 0.88, y + 0.5, 1]);

      });

      scene.add(plankIM);

      const railIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.04, 0.09, 0.09), mat('#7a5230'), Math.max(1, railSegs.length));

      const postIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.72, 0.13), mat('#6b4423'), Math.max(1, railSegs.length));

      railSegs.forEach(([rx, ry, rot], i) => {

        dummy.position.set(rx, 0.78, ry); dummy.rotation.set(0, rot ? Math.PI / 2 : 0, 0); dummy.scale.set(1, 1, 1);

        dummy.updateMatrix(); railIM.setMatrixAt(i, dummy.matrix);

        dummy.position.set(rx, 0.45, ry); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();

        postIM.setMatrixAt(i, dummy.matrix);

      });

      scene.add(railIM); scene.add(postIM);


      /* flowerbed bushes + fountain */

      for (const [fx, fy] of FLOWERBEDS) {

        const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1),

          new THREE.MeshStandardMaterial({ color: '#3d9950', roughness: 0.95, flatShading: true }));

        bush.scale.set(1.25, 0.75, 1); bush.position.set(fx + 0.5, 0.38, fy + 0.5); bush.castShadow = true; scene.add(bush);

        for (let j = 0; j < 6; j++) {

          const fl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8),

            mat(['#f29bb4', '#f2b33d', '#ffffff'][j % 3], 0.7));

          fl.position.set(fx + 0.15 + pseudo3(fx, fy, j) * 0.7, 0.72, fy + 0.2 + pseudo3(fy, fx, j) * 0.6);

          scene.add(fl);

        }

      }

      {

        const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.65, 0.55, 18), mat('#9fb2bd', 0.7));

        basin.position.set(FOUNTAIN.x, 0.28, FOUNTAIN.y); basin.castShadow = true; scene.add(basin);

        const fWater = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.1, 18),

          new THREE.MeshStandardMaterial({ color: '#4aa8d9', roughness: 0.15, transparent: true, opacity: 0.9 }));

        fWater.position.set(FOUNTAIN.x, 0.56, FOUNTAIN.y); scene.add(fWater);

        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.1, 10), mat('#b8c8d2', 0.7));

        pillar.position.set(FOUNTAIN.x, 1.05, FOUNTAIN.y); pillar.castShadow = true; scene.add(pillar);

        const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.3, 0.28, 14), mat('#9fb2bd', 0.7));

        topBowl.position.set(FOUNTAIN.x, 1.68, FOUNTAIN.y); scene.add(topBowl);

      }


      /* drifting clouds */

      const clouds: any[] = [];

      const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0.88 });

      for (let i = 0; i < 16; i++) {

        const cg = new THREE.Group();

        for (let j = 0; j < 4; j++) {

          const puff = new THREE.Mesh(new THREE.SphereGeometry(1 + pseudo3(i, j, 1) * 1.1, 10, 8), cloudMat);

          puff.scale.y = 0.45; puff.position.set(j * 1.3 - 2, pseudo3(j, i, 2) * 0.4, pseudo3(i, j, 3) * 1.2);

          cg.add(puff);

        }

        cg.position.set(pseudo3(i, 7, 1) * MAP_W, 17 + pseudo3(i, 7, 2) * 6, pseudo3(i, 7, 3) * MAP_H);

        scene.add(cg); clouds.push(cg);

      }


      /* lamps */

      for (const [lx, ly] of LAMPS) {

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.7, 6), mat('#2c3a44', 0.6));

        pole.position.set(lx + 0.5, 0.85, ly + 0.5); pole.castShadow = true; scene.add(pole);

        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10),

          new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffc94d', emissiveIntensity: 1.4 }));

        bulb.position.set(lx + 0.5, 1.8, ly + 0.5); scene.add(bulb);

      }


      const SKINS = ['#f2c79b', '#e8b088', '#c98a5e', '#8a5a3b', '#f7d7b5'];

      const HAIRS = ['#3a2a1e', '#1e1a24', '#7a4a26', '#c9a24d', '#8a8f98', '#b34a2e'];

      const PANTS = ['#33415c', '#4a3a5c', '#2e4a3a', '#5c3a2e', '#3a3f4a'];

      /* ===== STYLIZED 3D CHARACTER: ~5-head proportions, sculpted hair,

         layered outfit, smooth PBR shading with sheen ===== */

      const makePerson = (body: string, cap: string, variant = 1, girl = false, premium = '') => {

        const g = new THREE.Group();

        const skin = premium === 'charCrimson' ? '#8a5a3b' : premium === 'charAzure' ? '#c98a5e' : variant === 0 ? '#f2c49b' : SKINS[variant % SKINS.length];

        const hair = premium === 'charAurum' ? '#e8c25a' : premium === 'charCrimson' ? '#241a20' : premium === 'charAzure' ? '#4a3566' : girl ? '#6e3d20' : variant === 0 ? '#33241a' : HAIRS[variant % HAIRS.length];

        const pants = variant === 0 ? '#2e4a8a' : PANTS[variant % PANTS.length];

        const add = (geo: any, material: any, x: number, y: number, z: number) => {

          const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;

        };

        const addTo = (parent: any, geo: any, material: any, x: number, y: number, z: number) => {

          const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;

        };

        const mSkin = matSkin(skin), mHair = matHair(hair), mBody = matCloth(body), mCap = matCloth(cap),

          mPants = matCloth(pants), mWhite = matCloth('#f7f3ea'), mDark = mat('#2e2a33', 0.55), mGold = mat('#d9a832', 0.3);

        /* long stylized legs: thigh, shin, cuff, sneaker with sole + toe */

        const legs: any[] = [];

        for (const lx of [-0.11, 0.11]) {

          const hip = new THREE.Group(); hip.position.set(lx, 0.88, 0); g.add(hip);

          addTo(hip, new THREE.CapsuleGeometry(0.085, 0.3, 8, 20), mPants, 0, -0.2, 0).scale.set(1, 1, 1.12);

          addTo(hip, new THREE.SphereGeometry(0.075, 18, 14), mPants, 0, -0.42, 0.01);

          addTo(hip, new THREE.CapsuleGeometry(0.062, 0.28, 8, 20), girl && !premium ? mSkin : mPants, 0, -0.62, -0.01);

          if (!(girl && !premium)) addTo(hip, new THREE.CylinderGeometry(0.07, 0.075, 0.09, 16), mPants, 0, -0.78, 0);

          addTo(hip, new THREE.CylinderGeometry(0.055, 0.06, 0.1, 16), mWhite, 0, -0.82, 0);

          const shoe = addTo(hip, new THREE.SphereGeometry(0.095, 24, 18), variant === 0 ? matCloth('#e84a30') : mDark, 0, -0.9, 0.05);

          shoe.scale.set(0.92, 0.58, 1.55);

          addTo(hip, new THREE.SphereGeometry(0.098, 24, 18), mWhite, 0, -0.94, 0.05).scale.set(0.94, 0.34, 1.58);

          addTo(hip, new THREE.SphereGeometry(0.068, 18, 14), mWhite, 0, -0.89, 0.17).scale.set(1, 0.68, 0.85);

          for (const lz of [0.02, 0.09]) addTo(hip, new THREE.BoxGeometry(0.09, 0.016, 0.03), mWhite, 0, -0.845, lz).rotation.x = -0.45;

          legs.push(hip);

        }

        /* tapered torso: jacket shell, shirt front, zip, pockets, belt */

        const torso = add(new THREE.CapsuleGeometry(0.24, 0.34, 12, 28), mBody, 0, 1.14, 0);

        torso.scale.set(1.06, 1, 0.78);

        add(new THREE.SphereGeometry(0.25, 28, 20), mBody, 0, 0.94, 0).scale.set(1.02, 0.72, 0.76);

        add(new THREE.SphereGeometry(0.2, 28, 20), mWhite, 0, 1.16, 0.09).scale.set(0.78, 1.25, 0.72);

        add(new THREE.BoxGeometry(0.035, 0.44, 0.025), mCap, 0, 1.16, 0.225);

        add(new THREE.SphereGeometry(0.035, 14, 10), mGold, 0, 1.36, 0.23);

        for (const px of [-0.15, 0.15]) {

          add(new THREE.SphereGeometry(0.07, 18, 14), mCap, px, 1.0, 0.15).scale.set(1, 0.9, 0.55);

          add(new THREE.BoxGeometry(0.11, 0.03, 0.025), mWhite, px, 1.06, 0.19);

          const strap = add(new THREE.BoxGeometry(0.065, 0.42, 0.03), mCap, px * 1.15, 1.2, 0.17);

          strap.rotation.x = 0.1;

        }

        const belt = add(new THREE.TorusGeometry(0.235, 0.04, 12, 32), mDark, 0, 0.9, 0);

        belt.rotation.x = Math.PI / 2; belt.scale.set(1.05, 0.8, 1);

        add(new THREE.BoxGeometry(0.1, 0.07, 0.03), mGold, 0, 0.9, 0.2);

        const collar = add(new THREE.TorusGeometry(0.145, 0.055, 14, 28), mCap, 0, 1.42, 0);

        collar.rotation.x = Math.PI / 2; collar.scale.set(1, 0.88, 1);

        if (variant % 3 === 2) {

          const scarf = add(new THREE.TorusGeometry(0.16, 0.065, 14, 28), matCloth('#f0a030'), 0, 1.44, 0);

          scarf.rotation.x = Math.PI / 2;

          add(new THREE.BoxGeometry(0.13, 0.36, 0.045), matCloth('#f0a030'), 0.14, 1.2, 0.19).rotation.z = 0.12;

          add(new THREE.BoxGeometry(0.13, 0.045, 0.05), matCloth('#d9542a'), 0.16, 1.05, 0.19).rotation.z = 0.12;

        }

        /* arms: shoulder pad, sleeve, forearm, hand with fingers */

        const arms: any[] = [];

        for (const ax of [-0.27, 0.27]) {

          const sh = new THREE.Group(); sh.position.set(ax, 1.34, 0); sh.rotation.z = ax < 0 ? 0.14 : -0.14; g.add(sh);

          addTo(sh, new THREE.SphereGeometry(0.105, 22, 16), mBody, 0, 0, 0).scale.set(1, 0.92, 0.95);

          addTo(sh, new THREE.CapsuleGeometry(0.075, 0.2, 8, 20), mBody, 0, -0.16, 0);

          addTo(sh, new THREE.CylinderGeometry(0.08, 0.085, 0.07, 16), mWhite, 0, -0.31, 0);

          const elbow = new THREE.Group(); elbow.position.y = -0.34; sh.add(elbow);

          addTo(elbow, new THREE.CapsuleGeometry(0.058, 0.18, 8, 18), mSkin, 0, -0.13, 0);

          addTo(elbow, new THREE.SphereGeometry(0.062, 20, 16), mSkin, 0, -0.3, 0.005).scale.set(0.85, 1.2, 0.55);

          addTo(elbow, new THREE.CapsuleGeometry(0.02, 0.05, 4, 10), mSkin, ax < 0 ? 0.055 : -0.055, -0.3, 0.03).rotation.z = ax < 0 ? -0.6 : 0.6;

          for (const fx of [-0.038, -0.013, 0.013, 0.038])

            addTo(elbow, new THREE.CapsuleGeometry(0.013, 0.055, 4, 10), mSkin, fx, -0.4, 0.01).rotation.x = 0.18;

          sh.userData.elbow = elbow;

          arms.push(sh);

        }

        /* backpack: rounded shell, flap, pocket, bedroll, bottle */

        const pack = new THREE.Group(); pack.position.set(0, 1.16, -0.27); g.add(pack); g.userData.pack = pack;

        addTo(pack, new THREE.SphereGeometry(0.26, 32, 24), mCap, 0, 0, 0).scale.set(0.85, 1.05, 0.52);

        addTo(pack, new THREE.SphereGeometry(0.25, 28, 20), mBody, 0, 0.2, -0.02).scale.set(0.87, 0.48, 0.54);

        addTo(pack, new THREE.SphereGeometry(0.17, 24, 18), mWhite, 0, -0.13, -0.11).scale.set(0.85, 0.8, 0.4);

        addTo(pack, new THREE.SphereGeometry(0.04, 14, 10), mGold, 0, 0.02, -0.15);

        const roll = addTo(pack, new THREE.CapsuleGeometry(0.08, 0.26, 8, 20), matCloth('#2aa88c'), 0, 0.34, 0);

        roll.rotation.z = Math.PI / 2;

        for (const rx of [-0.13, 0.13]) addTo(pack, new THREE.TorusGeometry(0.083, 0.017, 8, 18), mat('#6e4426', 0.7), rx, 0.34, 0).rotation.y = Math.PI / 2;

        addTo(pack, new THREE.CapsuleGeometry(0.05, 0.12, 6, 14), mat('#3d9fd6', 0.35), 0.23, -0.1, -0.02);

        addTo(pack, new THREE.CylinderGeometry(0.027, 0.027, 0.045, 12), mWhite, 0.23, 0.02, -0.02);

        /* head: shaped skull, jaw, ears, stylized face */

        add(new THREE.CylinderGeometry(0.065, 0.075, 0.14, 16), mSkin, 0, 1.48, 0);

        const head = add(new THREE.SphereGeometry(0.215, 44, 34), mSkin, 0, 1.7, 0);

        head.scale.set(0.92, 1.05, 0.96);

        add(new THREE.SphereGeometry(0.15, 28, 20), mSkin, 0, 1.58, 0.06).scale.set(0.92, 0.85, 0.9);

        add(new THREE.SphereGeometry(0.07, 18, 14), mSkin, 0, 1.52, 0.1).scale.set(0.9, 0.7, 0.8);

        for (const ex of [-0.195, 0.195]) {

          add(new THREE.SphereGeometry(0.055, 18, 14), mSkin, ex, 1.7, 0).scale.set(0.45, 1, 0.75);

          add(new THREE.SphereGeometry(0.03, 12, 10), matSkin('#e8a58c'), ex * 1.03, 1.7, 0.015).scale.set(0.35, 0.8, 0.55);

        }

        for (const ex of [-0.078, 0.078]) {

          add(new THREE.SphereGeometry(0.047, 24, 18), mat('#ffffff', 0.18), ex, 1.72, 0.175).scale.set(0.9, 1.15, 0.55);

          add(new THREE.SphereGeometry(0.028, 20, 14), mat(['#4a2e1e', '#2e6ab8', '#2e9a5a', '#7a4a9e'][variant % 4], 0.2), ex, 1.72, 0.2).scale.set(0.9, 1.15, 0.55);

          add(new THREE.SphereGeometry(0.015, 14, 10), mat('#14101a', 0.2), ex, 1.72, 0.218).scale.set(0.9, 1.15, 0.55);

          add(new THREE.SphereGeometry(0.009, 10, 8), mat('#ffffff', 0.15), ex + 0.011, 1.745, 0.228);

          const lid = add(new THREE.TorusGeometry(0.04, 0.008, 8, 20, Math.PI), mat('#2b2135', 0.6), ex, 1.735, 0.195);

          lid.scale.set(0.95, 1.15, 1);

          if (girl) for (let li = 0; li < 3; li++) {

            const lash = add(new THREE.BoxGeometry(0.032, 0.009, 0.009), mat('#2b2135', 0.6), ex + (ex < 0 ? -1 : 1) * (0.04 + li * 0.008), 1.755 - li * 0.02, 0.19);

            lash.rotation.z = (ex < 0 ? -1 : 1) * (0.7 - li * 0.3);

          }

          const brow = add(new THREE.CapsuleGeometry(0.009, 0.045, 4, 10), mHair, ex, 1.8, 0.185);

          brow.rotation.z = Math.PI / 2 + (ex < 0 ? 0.12 : -0.12);

          add(new THREE.SphereGeometry(0.038, 16, 12), matSkin('#f0a58c'), ex * 1.75, 1.63, 0.15).scale.set(1.15, 0.65, 0.4);

        }

        add(new THREE.SphereGeometry(0.026, 16, 12), mSkin, 0, 1.66, 0.205).scale.set(0.85, 1.15, 0.9);

        const mouth = add(new THREE.TorusGeometry(0.038, 0.01, 8, 18, Math.PI), mat('#9a4a3a', 0.5), 0, 1.585, 0.19);

        mouth.rotation.z = Math.PI;

        add(new THREE.SphereGeometry(0.026, 14, 10), mat('#d97a68', 0.5), 0, 1.565, 0.18).scale.set(1.3, 0.45, 0.5);

        if (variant % 3 === 1) for (const fx of [-0.12, -0.09, 0.09, 0.12])

          add(new THREE.SphereGeometry(0.008, 8, 8), mat('#b8703f', 0.7), fx, 1.66, 0.18).scale.z = 0.4;

        if (variant % 7 === 3 && !girl) {

          add(new THREE.SphereGeometry(0.17, 28, 20), mHair, 0, 1.56, 0.06).scale.set(0.95, 0.95, 0.9);

          add(new THREE.SphereGeometry(0.11, 20, 14), mSkin, 0, 1.64, 0.12).scale.set(1, 0.8, 0.8);

          const bm = add(new THREE.TorusGeometry(0.035, 0.009, 8, 16, Math.PI), mat('#9a4a3a', 0.5), 0, 1.585, 0.2);

          bm.rotation.z = Math.PI;
        }

        /* sculpted swept hair: fringe wedges, side and back mass */

        for (const [fx, fy, rz] of [[-0.13, 1.88, 0.45], [-0.06, 1.92, 0.2], [0.02, 1.93, -0.05], [0.1, 1.9, -0.3], [0.15, 1.85, -0.55]] as any) {

          const wedge = add(new THREE.ConeGeometry(0.055, 0.2, 14), mHair, fx, fy, 0.13);

          wedge.rotation.z = rz + Math.PI; wedge.rotation.x = 0.4; wedge.scale.z = 0.65;

        }

        add(new THREE.SphereGeometry(0.225, 36, 26, Math.PI * 0.82, Math.PI * 1.36, Math.PI * 0.3, Math.PI * 0.58), mHair, 0, 1.72, -0.015).scale.set(0.95, 1.05, 0.98);

        add(new THREE.SphereGeometry(0.2, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), mHair, 0, 1.74, -0.01).scale.set(0.96, 0.95, 0.98);

        for (const sx of [-0.19, 0.19]) add(new THREE.CapsuleGeometry(0.045, girl ? 0.34 : 0.12, 6, 14), mHair, sx, girl ? 1.52 : 1.66, 0.05);

        if (girl && !premium) {

          const backHair = add(new THREE.SphereGeometry(0.2, 32, 24), mHair, 0, 1.42, -0.14);

          backHair.scale.set(0.92, 1.65, 0.55);

          for (const tx of [-0.12, 0, 0.12]) add(new THREE.ConeGeometry(0.055, 0.22, 12), mHair, tx, 1.08, -0.16).rotation.x = Math.PI - 0.15;

          const pony = new THREE.Group(); pony.position.set(0, 1.9, -0.16); g.add(pony); g.userData.pony = pony;

          addTo(pony, new THREE.SphereGeometry(0.05, 14, 10), matCloth('#e84a6e'), 0, 0, 0);

          addTo(pony, new THREE.CapsuleGeometry(0.06, 0.4, 8, 16), mHair, 0, -0.28, -0.05).rotation.x = 0.18;

          const skirt = add(new THREE.CylinderGeometry(0.24, 0.42, 0.32, 28, 1, true), mCap, 0, 0.78, 0);

          skirt.scale.z = 0.82;

          for (let i = 0; i < 12; i++) {

            const a = (i / 12) * Math.PI * 2;

            add(new THREE.SphereGeometry(0.045, 14, 10), mWhite, Math.sin(a) * 0.41, 0.63, Math.cos(a) * 0.35).scale.y = 0.7;

          }

          add(new THREE.TorusGeometry(0.25, 0.032, 10, 28), mWhite, 0, 0.93, 0).rotation.x = Math.PI / 2;

        }

        /* hats by variant */

        if (variant % 5 === 1 && !girl) {

          add(new THREE.SphereGeometry(0.23, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.55), mCap, 0, 1.78, 0).scale.set(0.95, 0.92, 0.98);

          add(new THREE.CylinderGeometry(0.225, 0.23, 0.1, 28), mBody, 0, 1.83, 0).scale.z = 0.96;

          add(new THREE.SphereGeometry(0.065, 18, 14), mWhite, 0, 2.02, 0);

        } else if (variant % 5 === 2 && !girl) {

          const band = add(new THREE.TorusGeometry(0.21, 0.038, 12, 32), mCap, 0, 1.85, 0);

          band.rotation.x = Math.PI / 2 - 0.18; band.scale.set(0.94, 1, 1);

          add(new THREE.SphereGeometry(0.038, 14, 10), mGold, 0.19, 1.9, 0.09);

          add(new THREE.ConeGeometry(0.05, 0.18, 12), mHair, 0, 2.02, -0.04).rotation.x = -0.4;

        } else if (variant % 5 !== 4) {

          const dome = add(new THREE.SphereGeometry(0.23, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2), mCap, 0, 1.8, 0);

          dome.scale.set(0.94, 0.82, 0.97);

          add(new THREE.SphereGeometry(0.04, 16, 12), mWhite, 0, 1.99, 0);

          const brim = add(new THREE.CylinderGeometry(0.23, 0.23, 0.03, 28, 1, false, -0.8, 1.6), mCap, 0, 1.81, 0.08);

          brim.scale.set(1, 1, 1.35); brim.rotation.x = 0.1;

          add(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 24), mWhite, 0, 1.89, 0.2).rotation.x = Math.PI / 2 - 0.35;

          add(new THREE.SphereGeometry(0.028, 14, 10), mat('#d93425', 0.4), 0, 1.9, 0.215);

        }

        if (variant % 6 === 5) {

          for (const ex of [-0.078, 0.078]) add(new THREE.TorusGeometry(0.058, 0.011, 8, 24), mDark, ex, 1.72, 0.2);

          add(new THREE.BoxGeometry(0.05, 0.014, 0.014), mDark, 0, 1.74, 0.205);

        }

        if (premium) {

          g.scale.set(0.96, 1.04, 0.96);

          const trim = premium === 'charAurum' ? '#ffcf3d' : premium === 'charCrimson' ? '#e8e8f2' : '#cfe0ee';

          const coat = premium === 'charAurum' ? '#fff8ea' : premium === 'charCrimson' ? '#7e1424' : '#145a92';

          const capeCol = premium === 'charAurum' ? '#9c1c32' : premium === 'charCrimson' ? '#1c1c26' : '#0d3554';

          add(new THREE.CylinderGeometry(0.25, girl ? 0.46 : 0.36, girl ? 0.72 : 0.56, 32, 1, true), matCloth(coat), 0, girl ? 0.62 : 0.68, 0).scale.z = 0.8;

          add(new THREE.TorusGeometry(girl ? 0.44 : 0.34, 0.025, 10, 36), mat(trim, 0.35), 0, girl ? 0.27 : 0.41, 0).rotation.x = Math.PI / 2;

          const cape = add(new THREE.BoxGeometry(0.46, 1.05, 0.04), matCloth(capeCol), 0, 0.95, -0.34);

          cape.rotation.x = 0.1;

          add(new THREE.BoxGeometry(0.48, 0.05, 0.045), mat(trim, 0.35), 0, 0.45, -0.39).rotation.x = 0.1;

          for (const sx of [-0.27, 0.27]) add(new THREE.SphereGeometry(0.125, 24, 18), mat(trim, 0.35), sx, 1.4, 0).scale.set(1, 0.7, 1);

          add(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 6), mat(trim, 0.35), 0, 1.3, 0.22).rotation.x = Math.PI / 2;

          add(new THREE.SphereGeometry(0.035, 14, 10), mat('#d93425', 0.3), 0, 1.3, 0.24);

          if (premium === 'charAurum') {

            const circlet = add(new THREE.TorusGeometry(0.21, 0.026, 10, 36), mGold, 0, 1.9, 0);

            circlet.rotation.x = Math.PI / 2 - 0.16;

            add(new THREE.SphereGeometry(0.04, 16, 12), mat('#d93425', 0.3), 0, 1.92, 0.21);

            if (!girl) for (const cx of [-0.13, -0.065, 0, 0.065, 0.13])

              add(new THREE.ConeGeometry(0.032, 0.13, 10), mGold, cx, 2.0, -Math.abs(cx) * 0.6);

          } else if (premium === 'charCrimson') {

            add(new THREE.TorusGeometry(0.16, 0.055, 12, 28), matCloth('#1c1c26'), 0, 1.46, 0).rotation.x = Math.PI / 2;

            for (const lx of [-0.2, 0.2]) add(new THREE.CapsuleGeometry(0.05, 0.36, 8, 16), mHair, lx, 1.52, 0.06);

            if (girl) { for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.062 - i * 0.006, 16, 12), mHair, (i % 2 ? 0.03 : -0.03), 1.86 - i * 0.14, -0.24);

              add(new THREE.SphereGeometry(0.038, 12, 10), mat('#d93425', 0.4), 0, 1.08, -0.24); }

          } else {

            const scarf = add(new THREE.TorusGeometry(0.17, 0.065, 14, 28), matCloth('#f0a030'), 0, 1.46, 0);

            scarf.rotation.x = Math.PI / 2;

            add(new THREE.BoxGeometry(0.13, 0.42, 0.045), matCloth('#f0a030'), -0.15, 1.18, -0.24).rotation.z = -0.14;

            for (const gx of [-0.08, 0.08]) add(new THREE.TorusGeometry(0.058, 0.018, 8, 22), mat('#a87a28', 0.35), gx, 1.95, 0.16);

            add(new THREE.BoxGeometry(0.07, 0.026, 0.026), mat('#a87a28', 0.35), 0, 1.95, 0.17);

          }

        }

        const contact = new THREE.Mesh(new THREE.CircleGeometry(0.36, 28), new THREE.MeshBasicMaterial({ color: '#1a2e1a', transparent: true, opacity: 0.24, depthWrite: false }));

        contact.rotation.x = -Math.PI / 2; contact.position.y = 0.02; g.add(contact);

        g.userData.arms = arms; g.userData.legs = legs;

        return g;

      };

      const swingPerson = (g: any, phase: number, amount: number) => {

        const a = Math.sin(phase) * amount;

        if (g.userData.arms) {

          g.userData.arms[0].rotation.x = a; g.userData.arms[1].rotation.x = -a;

          const bend = -0.25 - Math.abs(amount) * 0.55;

          if (g.userData.arms[0].userData.elbow) g.userData.arms[0].userData.elbow.rotation.x = bend + Math.max(0, a) * 0.5;

          if (g.userData.arms[1].userData.elbow) g.userData.arms[1].userData.elbow.rotation.x = bend + Math.max(0, -a) * 0.5;

        }

        if (g.userData.legs) { g.userData.legs[0].rotation.x = -a * 0.9; g.userData.legs[1].rotation.x = a * 0.9; }

        if (g.userData.pack) { g.userData.pack.rotation.z = Math.sin(phase) * amount * 0.14; g.userData.pack.position.y = 1.16 + Math.abs(Math.cos(phase)) * Math.abs(amount) * 0.045; }

        if (g.userData.pony) g.userData.pony.rotation.z = Math.sin(phase - 0.7) * amount * 0.35;

      };

      let shownGirl = avatarRef.current.girl;

      let shownChar = stateRef.current.cosmeticsEquipped?.character;

      const charOutfit = () => { const c = cosmeticById(stateRef.current.cosmeticsEquipped?.character); return c?.body ? [c.body, c.accent || c.color] : ['#e4572e', shownGirl ? '#c9577b' : '#1668b8']; };

      const premiumId = () => ['charAurum', 'charCrimson', 'charAzure'].includes(stateRef.current.cosmeticsEquipped?.character) ? stateRef.current.cosmeticsEquipped.character : '';

      let player = makePerson(charOutfit()[0], charOutfit()[1], 0, shownGirl, premiumId());

      player.scale.setScalar(1.02); scene.add(player);


      /* companion monster: one builder per starter */

      /* ===== STYLIZED 3D COMPANION: natural proportions, fur sheen,

         sculpted ears/muzzle/tail ===== */

      const makeCompanion = (petId: string) => {

      const comp = new THREE.Group();

      const compShadow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 28), new THREE.MeshBasicMaterial({ color: '#1a2e1a', transparent: true, opacity: 0.24, depthWrite: false }));

      compShadow.rotation.x = -Math.PI / 2; compShadow.position.y = 0.015; comp.add(compShadow);

      const pAdd = (geo: any, material: any, x: number, y: number, z: number) => {

        const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = true; comp.add(m); return m;

      };

      const pLegs = (color: string, paw: string, spread = 0.16, fz = 0.24, bz = -0.3) => {

        const legs: any[] = [];

        for (const [lx, lz] of [[-spread, fz], [spread, fz], [-spread, bz], [spread, bz]]) {

          const hip = new THREE.Group(); hip.position.set(lx, 0.42, lz); comp.add(hip);

          const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 22, 16), matFur(color));

          thigh.position.y = -0.06; thigh.scale.set(0.9, 1.25, 1.05); thigh.castShadow = true; hip.add(thigh);

          const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.2, 8, 18), matFur(color));

          shin.position.y = -0.26; shin.castShadow = true; hip.add(shin);

          const foot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 22, 16), matFur(paw));

          foot.position.set(0, -0.41, 0.04); foot.scale.set(0.95, 0.6, 1.35); foot.castShadow = true; hip.add(foot);

          for (const tx of [-0.045, 0, 0.045]) {

            const toe = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), matFur(paw));

            toe.position.set(tx, -0.425, 0.14); toe.scale.set(1, 0.7, 1.2); hip.add(toe);

            const claw = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.045, 10), mat('#fff6e6', 0.4));

            claw.position.set(tx, -0.435, 0.19); claw.rotation.x = Math.PI / 2 + 0.35; hip.add(claw);

          }

          legs.push(hip);

        }

        comp.userData.legs = legs;

      };

      const pEyes = (y: number, z: number, spread = 0.11, iris = '#2e4a1e') => {

        for (const ex of [-spread, spread]) {

          pAdd(new THREE.SphereGeometry(0.054, 24, 18), mat('#ffffff', 0.16), ex, y, z).scale.set(0.9, 1.12, 0.55);

          pAdd(new THREE.SphereGeometry(0.032, 20, 14), mat(iris, 0.18), ex, y, z + 0.026).scale.set(0.9, 1.12, 0.55);

          pAdd(new THREE.SphereGeometry(0.017, 14, 10), mat('#14101a', 0.18), ex, y, z + 0.042).scale.set(0.9, 1.12, 0.55);

          pAdd(new THREE.SphereGeometry(0.01, 10, 8), mat('#ffffff', 0.12), ex + 0.012, y + 0.022, z + 0.052);

          const lid = pAdd(new THREE.TorusGeometry(0.045, 0.008, 8, 20, Math.PI), mat('#2b2135', 0.6), ex, y + 0.012, z + 0.028);

          lid.scale.set(0.95, 1.12, 1);

        }

      };

      if (petId === 'sproutodon') {

        pAdd(new THREE.SphereGeometry(0.34, 44, 34), matFur('#66b84f'), 0, 0.52, -0.05).scale.set(0.92, 0.9, 1.3);

        pAdd(new THREE.SphereGeometry(0.26, 36, 28), matFur('#eef6d2'), 0, 0.44, 0.14).scale.set(0.78, 0.82, 1.1);

        pLegs('#57a244', '#eef6d2');

        pAdd(new THREE.CapsuleGeometry(0.16, 0.18, 10, 24), matFur('#74c45c'), 0, 0.72, 0.34).rotation.x = 0.7;

        pAdd(new THREE.SphereGeometry(0.24, 44, 34), matFur('#7cc862'), 0, 0.92, 0.48).scale.set(0.94, 0.96, 1);

        pAdd(new THREE.SphereGeometry(0.15, 28, 20), matFur('#a9dc8f'), 0, 0.82, 0.68).scale.set(0.98, 0.74, 1.05);

        for (const nx of [-0.05, 0.05]) pAdd(new THREE.SphereGeometry(0.018, 12, 10), mat('#2f5a2e', 0.6), nx, 0.88, 0.82);

        const sm = pAdd(new THREE.TorusGeometry(0.042, 0.009, 8, 16, Math.PI), mat('#2f5a2e', 0.6), 0, 0.78, 0.82);

        sm.rotation.z = Math.PI;

        pAdd(new THREE.ConeGeometry(0.02, 0.06, 12), mat('#ffffff', 0.35), 0.045, 0.735, 0.8).rotation.x = Math.PI;

        pEyes(1.0, 0.69, 0.105, '#2e6a24');

        for (const [sx, sy, sz, sr] of [[-0.3, 0.62, -0.18, 0.085], [0.3, 0.56, -0.32, 0.072], [-0.29, 0.46, 0.1, 0.062], [0.31, 0.7, 0.0, 0.06]] as any)

          pAdd(new THREE.SphereGeometry(sr, 20, 14), matFur('#478c3a'), sx, sy, sz).scale.set(0.45, 1, 1);

        for (const cx of [-0.23, 0.23]) {

          const cheekLeaf = pAdd(new THREE.SphereGeometry(0.11, 22, 16), matFur('#2e8440'), cx, 0.94, 0.44);

          cheekLeaf.scale.set(0.18, 1.05, 0.55); cheekLeaf.rotation.z = cx < 0 ? 0.75 : -0.75;

        }

        [[0, 1.3, 0.44, 0], [-0.13, 1.23, 0.4, 0.55], [0.13, 1.23, 0.4, -0.55]].forEach(([lx, ly, lz, rz]: any) => {

          const leaf = pAdd(new THREE.SphereGeometry(0.14, 24, 18), matFur('#2e8440'), lx, ly, lz);

          leaf.scale.set(0.52, 1.4, 0.16); leaf.rotation.z = rz; leaf.rotation.x = -0.28;

          const vein = pAdd(new THREE.BoxGeometry(0.014, 0.32, 0.01), mat('#a9dc8f', 0.7), lx, ly, lz + 0.026);

          vein.rotation.z = rz; vein.rotation.x = -0.28;

        });

        pAdd(new THREE.CylinderGeometry(0.022, 0.034, 0.16, 12), matFur('#2e8440'), 0, 1.14, 0.44);

        [0.14, -0.08, -0.3].forEach((pz, i) => {

          const plate = pAdd(new THREE.ConeGeometry(0.11 - i * 0.018, 0.26 - i * 0.03, 14), matFur('#2e8440'), 0, 0.92 - i * 0.05, pz);

          plate.scale.z = 0.42; plate.rotation.x = -0.32;

        });

        const tailG = new THREE.Group(); tailG.position.set(0, 0.5, -0.46); comp.add(tailG);

        [[0.15, 0, 0], [0.115, 0.04, -0.2], [0.075, 0.1, -0.38]].forEach(([r, ty, tz]: any) => {

          const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), matFur('#57a244'));

          seg.position.set(0, ty, tz); seg.castShadow = true; tailG.add(seg);

        });

        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 22, 16), matFur('#2e8440'));

        tip.position.set(0, 0.22, -0.5); tip.scale.set(0.52, 1.35, 0.16); tip.rotation.x = -0.6; tailG.add(tip);

        comp.userData.tail = tailG;

        comp.scale.setScalar(1.18); return comp;

      }

      if (petId === 'shellume') {

        pAdd(new THREE.SphereGeometry(0.33, 44, 34), matFur('#5ab2d8'), 0, 0.44, 0).scale.set(0.94, 0.8, 1.28);

        pAdd(new THREE.SphereGeometry(0.26, 36, 28), matFur('#e2f4fc'), 0, 0.36, 0.14).scale.set(0.78, 0.7, 1.1);

        pLegs('#429ec4', '#e2f4fc', 0.2, 0.28, -0.3);

        const shell = pAdd(new THREE.SphereGeometry(0.38, 40, 28, 0, Math.PI * 2, 0, Math.PI / 2), mat('#2a7fc0', 0.42), 0, 0.5, -0.07);

        shell.scale.set(1, 0.95, 1.22);

        const rim = pAdd(new THREE.TorusGeometry(0.38, 0.048, 14, 40), matFur('#e2f4fc'), 0, 0.51, -0.07);

        rim.rotation.x = Math.PI / 2; rim.scale.set(1, 1.22, 1);

        [[0, 0.87, -0.07, 0.155], [-0.2, 0.76, 0.13, 0.12], [0.2, 0.76, 0.13, 0.12], [-0.19, 0.74, -0.3, 0.115], [0.19, 0.74, -0.3, 0.115], [0, 0.8, -0.4, 0.11]].forEach(([hx, hy, hz, hr]: any) => {

          const plate = pAdd(new THREE.CylinderGeometry(hr, hr * 1.08, 0.045, 6), mat('#3f9ad2', 0.38), hx, hy, hz);

          plate.rotation.x = (hz + 0.07) * 0.9; plate.rotation.z = -hx * 1.4;

          const dot = pAdd(new THREE.SphereGeometry(hr * 0.38, 16, 12), mat('#cdeffb', 0.3), hx, hy + 0.028, hz);

          dot.scale.y = 0.4;

        });

        const neckRing = pAdd(new THREE.TorusGeometry(0.15, 0.04, 12, 28), matFur('#e2f4fc'), 0, 0.6, 0.4);

        neckRing.rotation.x = Math.PI / 2 - 0.5;

        pAdd(new THREE.CapsuleGeometry(0.13, 0.14, 10, 24), matFur('#74c2e4'), 0, 0.64, 0.42).rotation.x = 0.8;

        pAdd(new THREE.SphereGeometry(0.215, 44, 34), matFur('#82cbe9'), 0, 0.76, 0.54).scale.set(0.94, 0.96, 1);

        for (const fx of [-0.2, 0.2]) {

          const fin = pAdd(new THREE.SphereGeometry(0.11, 22, 16), matFur('#429ec4'), fx, 0.84, 0.5);

          fin.scale.set(0.22, 0.85, 0.6); fin.rotation.z = fx < 0 ? 0.6 : -0.6;

        }

        pAdd(new THREE.SphereGeometry(0.12, 26, 20), matFur('#e2f4fc'), 0, 0.67, 0.72).scale.set(0.95, 0.74, 1);

        pAdd(new THREE.SphereGeometry(0.032, 16, 12), mat('#1e5a7a', 0.45), 0, 0.73, 0.83).scale.set(1.15, 0.8, 0.7);

        const tm = pAdd(new THREE.TorusGeometry(0.04, 0.009, 8, 16, Math.PI), mat('#1e5a7a', 0.6), 0, 0.65, 0.82);

        tm.rotation.z = Math.PI;

        pEyes(0.85, 0.74, 0.1, '#1e5a8a');

        const bubbleMat = new THREE.MeshPhysicalMaterial({ color: '#9fdcf7', transparent: true, opacity: 0.7, roughness: 0.08, clearcoat: 1, emissive: '#3a9ad4', emissiveIntensity: 0.3 });

        const bubbles: any[] = [];

        [[0, 1.1, 0.54, 0.14], [-0.16, 1.0, 0.52, 0.095], [0.16, 1.0, 0.52, 0.095], [-0.08, 1.2, 0.48, 0.075], [0.09, 1.18, 0.6, 0.07]].forEach(([bx, by, bz, br]: any) => {

          const bub = new THREE.Mesh(new THREE.SphereGeometry(br, 28, 22), bubbleMat);

          bub.position.set(bx, by, bz); bub.userData.base = 1; comp.add(bub); bubbles.push(bub);

          const shine = new THREE.Mesh(new THREE.SphereGeometry(br * 0.3, 14, 10), mat('#ffffff', 0.2));

          shine.position.set(bx - br * 0.35, by + br * 0.4, bz + br * 0.78); comp.add(shine);

        });

        comp.userData.tailSegs = bubbles;

        const tailT = pAdd(new THREE.ConeGeometry(0.085, 0.32, 16), matFur('#429ec4'), 0, 0.42, -0.56);

        tailT.rotation.x = Math.PI / 2 + 0.3;

        comp.userData.tail = tailT;

        comp.scale.setScalar(1.18); return comp;

      }

      /* stylized Cindervix, the flame fox */

      pAdd(new THREE.SphereGeometry(0.33, 44, 34), matFur('#ef752c'), 0, 0.52, -0.03).scale.set(0.9, 0.88, 1.32);

      pAdd(new THREE.SphereGeometry(0.25, 36, 28), matFur('#ffe9cf'), 0, 0.44, 0.15).scale.set(0.76, 0.8, 1.1);

      pAdd(new THREE.SphereGeometry(0.29, 36, 28), matFur('#d95c1c'), 0, 0.66, -0.1).scale.set(0.52, 0.48, 1.25);

      pLegs('#e06420', '#ffe9cf');

      pAdd(new THREE.CapsuleGeometry(0.15, 0.16, 10, 24), matFur('#f4833a'), 0, 0.7, 0.33).rotation.x = 0.75;

      pAdd(new THREE.SphereGeometry(0.24, 44, 34), matFur('#f78f3f'), 0, 0.9, 0.47).scale.set(0.94, 0.96, 1);

      for (const ex of [-0.135, 0.135]) {

        const ear = pAdd(new THREE.ConeGeometry(0.1, 0.42, 16), matFur('#d95c1c'), ex, 1.24, 0.4);

        ear.rotation.z = ex < 0 ? 0.16 : -0.16;

        const inner = pAdd(new THREE.ConeGeometry(0.05, 0.26, 14), matFur('#f7b8a3'), ex * 0.96, 1.22, 0.46);

        inner.rotation.z = ex < 0 ? 0.16 : -0.16;

        const tip = pAdd(new THREE.ConeGeometry(0.045, 0.16, 14), matFur('#552a12'), ex * 1.16, 1.42, 0.4);

        tip.rotation.z = ex < 0 ? 0.16 : -0.16;

        const cheek = pAdd(new THREE.ConeGeometry(0.09, 0.3, 14), matFur('#ffe9cf'), ex * 1.75, 0.78, 0.49);

        cheek.rotation.z = ex < 0 ? 1.3 : -1.3;

      }

      const mark = pAdd(new THREE.ConeGeometry(0.045, 0.14, 14), mat('#f5c93d', 0.5), 0, 1.1, 0.66);

      mark.rotation.x = Math.PI;

      for (const [fx, fy] of [[0, 0.58], [-0.09, 0.5], [0.09, 0.5], [0, 0.43]] as any) {

        const fluff = pAdd(new THREE.ConeGeometry(0.08, 0.2, 14), matFur('#ffe9cf'), fx, fy, 0.36);

        fluff.rotation.x = Math.PI - 0.35;

      }

      pAdd(new THREE.ConeGeometry(0.08, 0.26, 14), matFur('#f5a832'), 0, 1.18, 0.52).rotation.x = 0.35;

      pAdd(new THREE.SphereGeometry(0.14, 28, 20), matFur('#ffe9cf'), 0, 0.8, 0.68).scale.set(0.92, 0.72, 1.1);

      pAdd(new THREE.SphereGeometry(0.042, 18, 14), mat('#33221c', 0.4), 0, 0.86, 0.83).scale.set(1.15, 0.8, 0.7);

      const cMouth = pAdd(new THREE.TorusGeometry(0.04, 0.009, 8, 16, Math.PI), mat('#8a4030', 0.6), 0, 0.78, 0.82);

      cMouth.rotation.z = Math.PI;

      pEyes(0.98, 0.68, 0.105, '#7e360e');

      const tailGroup = new THREE.Group(); tailGroup.position.set(0, 0.58, -0.44); comp.add(tailGroup);

      const tailSegs: any[] = [];

      [[0.19, 0, 0, '#e06420', 0], [0.165, 0.24, -0.14, '#f78f3f', 0], [0.13, 0.5, -0.2, '#f5a832', 0.55], [0.085, 0.74, -0.18, '#f5c93d', 0.95]].forEach(([r, y, z, col, glow]: any) => {

        const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 22),

          glow ? new THREE.MeshStandardMaterial({ color: col, emissive: '#ff9d00', emissiveIntensity: glow, roughness: 0.6 }) : matFur(col));

        seg.position.set(0, y, z); seg.scale.set(0.88, 1.35, 0.88); seg.castShadow = true;

        tailGroup.add(seg); tailSegs.push(seg);

      });

      comp.userData.tail = tailGroup; comp.userData.tailSegs = tailSegs;

      comp.scale.setScalar(1.18); return comp;

      };

      let shownPet = avatarRef.current.pet;

      let comp = makeCompanion(shownPet); scene.add(comp);

      const trailMat = new THREE.MeshStandardMaterial({ color: '#ffd54d', emissive: '#ffd54d', emissiveIntensity: 1.4, transparent: true, opacity: 0.95 });

      const trailSparks = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), trailMat); m.visible = false; scene.add(m); return m; });


      const guideMat = new THREE.MeshStandardMaterial({ color: '#ffd54d', emissive: '#ff9d00', emissiveIntensity: 1.6, transparent: true, opacity: 0.95 });

      const guideDots = Array.from({ length: 30 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), guideMat); m.visible = false; scene.add(m); return m; });

      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 7, 14, 1, true),

        new THREE.MeshBasicMaterial({ color: '#ffd54d', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));

      beacon.visible = false; scene.add(beacon);

      const npcMeshes = NPCS.map((n: any, i: number) => {

        const m = makePerson(['#7a5fa8', '#2e8b7a', '#c9577b', '#1668b8'][i % 4], ['#3a3238', '#e8b13d', '#2e8b7a', '#c9577b'][i % 4], i + 1);

        const marker = new THREE.Group();

        const markMat = new THREE.MeshStandardMaterial({ color: '#ffd54d', emissive: '#ff9d00', emissiveIntensity: 0.65 });

        const markBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.16, 4, 10), markMat);

        markBar.position.y = 0.18; marker.add(markBar);

        const markDot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), markMat);

        markDot.position.y = -0.14; marker.add(markDot);

        marker.position.y = 2.32; m.add(marker); m.userData.marker = marker;

        m.position.set(n.x, 0, n.y); scene.add(m); return m;

      });

      /* Pool for real online players (presence); hidden when unused. */

      const wanderMeshes = Array.from({ length: 24 }, (_, i) => {

        const m = makePerson(['#2f7a3d', '#b5651d', '#5b7fb8', '#c9577b'][i % 4], ['#6f4e28', '#33415c', '#7a2e3a', '#22304a'][i % 4], i + 7);

        m.visible = false; scene.add(m); return m;

      });



      /* Chunk static instanced meshes into 24x24-tile pieces so the GPU

         frustum-culls off-screen parts of the map instead of drawing

         every tree/tile on the whole 216x128 map every frame. */

      {

        const CH = 24; const m4 = new THREE.Matrix4(); const col = new THREE.Color();

        const statics: any[] = [];

        scene.children.forEach((o: any) => { if (o.isInstancedMesh && o.count >= 200 && o.frustumCulled) statics.push(o); });

        for (const im of statics) {

          const buckets = new Map<string, number[]>();

          for (let i = 0; i < im.count; i++) {

            im.getMatrixAt(i, m4);

            const key = Math.floor(m4.elements[12] / CH) + ',' + Math.floor(m4.elements[14] / CH);

            const b = buckets.get(key); if (b) b.push(i); else buckets.set(key, [i]);

          }

          if (buckets.size < 2) continue;

          for (const idxs of buckets.values()) {

            const part = new THREE.InstancedMesh(im.geometry, im.material, idxs.length);

            idxs.forEach((src: number, j: number) => {

              im.getMatrixAt(src, m4); part.setMatrixAt(j, m4);

              if (im.instanceColor) { im.getColorAt(src, col); part.setColorAt(j, col); }

            });

            part.castShadow = im.castShadow; part.receiveShadow = im.receiveShadow;

            part.renderOrder = im.renderOrder;

            if (part.computeBoundingSphere) part.computeBoundingSphere();

            scene.add(part);

          }

          scene.remove(im);

        }

      }


      const resize = () => {

        const r = glCanvas.getBoundingClientRect();

        renderer.setSize(Math.max(300, r.width), Math.max(300, r.height), false);

        camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix();

      };

      resize();

      const ro = new ResizeObserver(resize); ro.observe(glCanvas);

      const camPos = new THREE.Vector3(posRef.current.x, 8.8, posRef.current.y + 12.4);

      let last = performance.now(); let shown = false; let frameAcc = 0; let frameCount = 0;

      const gfxSessionStart = performance.now(); let gfxPromoted = false; let gfxFastStreak = 0;

      const applyGfxTier = (save: boolean) => { gfx = GFX_TIERS[gfxTier]; pixelScale = Math.min(gfx.pixelCap, window.devicePixelRatio || 1); renderer.setPixelRatio(pixelScale); resize(); sun.shadow.mapSize.set(gfx.shadow, gfx.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.camera.left = -gfx.shadowRange; sun.shadow.camera.right = gfx.shadowRange; sun.shadow.camera.top = gfx.shadowRange; sun.shadow.camera.bottom = -gfx.shadowRange; sun.shadow.camera.updateProjectionMatrix(); if (save) { try { localStorage.setItem('bv-gfx-tier', gfxTier + ':' + Date.now()); } catch { /* noop */ } } }; let nearTrees: any[] = []; let nearTreesAt = 0;

      /* Settings graphics selector applies live, no reload needed. */

      const onGfxMode = (e: any) => { const mode = String(e?.detail || 'auto'); gfxMode = mode;

        if (mode !== 'auto') { const idx = GFX_TIERS.findIndex((t) => t.name === mode); if (idx >= 0) { gfxTier = idx; applyGfxTier(false); } }

        else { try { localStorage.removeItem('bv-gfx-tier'); } catch { /* noop */ } gfxPromoted = false; gfxFastStreak = 0; }

      };

      window.addEventListener('bv-gfx-mode', onGfxMode);

      let prevPX = posRef.current.x; let prevPY = posRef.current.y; let walkPhase = 0;

      const daySky = new THREE.Color('#87ceeb'); const nightSky = new THREE.Color('#16233f'); const duskSky = new THREE.Color('#f2a56b');

      const frame3d = (now: number) => {

        if (disposed) return;

        raf = requestAnimationFrame(frame3d);

        const rawDt = (now - last) / 1000;

        const dt = Math.min(0.05, rawDt); last = now; shaderTime.value = now / 1000;

        for (const sc of shrineCrystals) {

          const dormant = sc.speciesId === 'portal' || sc.dormant || (sc.requiresArchon && !stateRef.current.flags.archon_defeated) || !!stateRef.current.flags[`legend_caught_${sc.speciesId}`];

          sc.crystal.rotation.y = now / 1400 + sc.phase;

          sc.crystal.position.y = 1.85 + Math.sin(now / 700 + sc.phase) * 0.09;

          const target = dormant ? '#8d949c' : sc.color;

          sc.crystalMat.color.set(target); sc.crystalMat.emissive.set(target);

          sc.crystalMat.emissiveIntensity = dormant ? 0.05 : 0.85;

          sc.ringMat.color.set(target); sc.ringMat.emissive.set(target);

          sc.ringMat.emissiveIntensity = dormant ? 0.05 : 0.9;

        }

        /* dynamic resolution: hold frame rate on weaker phones, sharpen on strong ones */

        frameAcc += rawDt; frameCount++;

        if (frameCount >= 90) {

          const avg = frameAcc / frameCount; frameAcc = 0; frameCount = 0;

          const cap = Math.min(gfx.pixelCap, window.devicePixelRatio || 1);

          if (avg > 0.024 && pixelScale > gfx.pixelFloor) { pixelScale = Math.max(gfx.pixelFloor, pixelScale - 0.15); renderer.setPixelRatio(pixelScale); resize(); }

          else if (avg > 0.024 && gfxMode === 'auto' && gfxTier > 0) {

            gfxTier--; gfxFastStreak = 0;

            /* a downgrade in the first minute is not saved: world-building

               makes that sample unrepresentative */

            applyGfxTier(now - gfxSessionStart > 60000);

          }

          else if (avg < 0.013 && pixelScale < cap) { pixelScale = Math.min(cap, pixelScale + 0.15); renderer.setPixelRatio(pixelScale); resize(); gfxFastStreak = 0; }

          else if (avg < 0.013 && gfxMode === 'auto' && !gfxPromoted && gfxTier < 3 && now - gfxSessionStart > 60000) {

            /* sustained fast frames earn one promotion per session */

            if (++gfxFastStreak >= 7) { gfxTier++; gfxPromoted = true; gfxFastStreak = 0; applyGfxTier(true); }

          }

          else gfxFastStreak = 0;

        }

        const p = posRef.current; const f = faceRef.current;

        if (avatarRef.current.girl !== shownGirl || stateRef.current.cosmeticsEquipped?.character !== shownChar) {

          shownGirl = avatarRef.current.girl;

          shownChar = stateRef.current.cosmeticsEquipped?.character;

          scene.remove(player);

          player = makePerson(charOutfit()[0], charOutfit()[1], 0, shownGirl, premiumId());

          player.scale.setScalar(1.02); scene.add(player);

        }

        if (avatarRef.current.pet !== shownPet) {

          shownPet = avatarRef.current.pet;

          scene.remove(comp);

          comp = makeCompanion(shownPet); scene.add(comp);

        }

        const bob = Math.abs(Math.sin(now / 130)) * 0.05;

        const pSpeed = Math.hypot(p.x - prevPX, p.y - prevPY) / Math.max(dt, 0.001);

        prevPX = p.x; prevPY = p.y;

        walkPhase += dt * (pSpeed > 0.3 ? 11 : 0);

        player.position.set(p.x, pSpeed > 0.3 ? bob : 0, p.y);

        player.rotation.y = Math.atan2(f.x, f.y);

        swingPerson(player, walkPhase, pSpeed > 0.3 ? 0.65 : Math.sin(now / 900) * 0.05);

        const cp = companionPosRef.current;

        comp.position.set(cp.x, Math.abs(Math.sin(now / 110 + 1)) * 0.09, cp.y);

        comp.rotation.y = Math.atan2(f.x, f.y);

        if (comp.userData.legs) comp.userData.legs.forEach((l: any, i: number) => {

          l.rotation.x = pSpeed > 0.3 ? Math.sin(walkPhase * 1.15 + (i % 2) * Math.PI) * 0.7 : 0;

        });

        if (comp.userData.tail) comp.userData.tail.rotation.y = Math.sin(now / 260) * 0.35;

        if (comp.userData.tailSegs) comp.userData.tailSegs.forEach((seg: any, i: number) => {

          const fl = 1 + Math.sin(now / 150 + i * 1.3) * 0.07;

          if (seg.userData.base) seg.scale.setScalar(fl); else seg.scale.set(0.9 * fl, 1.25 * fl, 0.9 * fl);

        });

        const trailDef = cosmeticById(stateRef.current.cosmeticsEquipped.trail);

        trailSparks.forEach((m: any, i: number) => {

          m.visible = !!trailDef;

          if (!trailDef) return;

          trailMat.color.set(trailDef.color); trailMat.emissive.set(trailDef.color);

          const back = 0.35 + i * 0.22; const wob = Math.sin(now / 180 + i * 1.4) * 0.16;

          m.position.set(p.x - f.x * back - f.y * wob, 0.35 + Math.abs(Math.sin(now / 220 + i)) * 0.55, p.y - f.y * back + f.x * wob);

          m.rotation.y = now / 300 + i; m.rotation.x = now / 420 + i;

          const sc = Math.max(0.25, 1 - i * 0.06) * (0.75 + 0.35 * Math.abs(Math.sin(now / 260 + i * 1.7)));

          m.scale.set(sc, sc * 1.7, sc);

        });

        const marker = stateRef.current.mapMarker;

        if (marker) {

          const dist = Math.hypot(marker.x - p.x, marker.y - p.y);

          const dots = guideDotsAt(p, marker, guideDots.length, lockedZoneSet(stateRef.current));

          beacon.visible = dist > 1.2;

          beacon.position.set(marker.x, 3.5 + Math.sin(now / 400) * 0.25, marker.y);

          guideDots.forEach((m: any, i: number) => {

            const d = dots[i]; m.visible = !!d && dist > 1.2;

            if (!d) return;

            const flow = ((now / 450 + i * 0.55) % 1);

            m.position.set(d.x, 0.32 + Math.sin(now / 260 + i * 0.9) * 0.1, d.y);

            const sc = 0.75 + flow * 0.7; m.scale.set(sc, sc * 0.55, sc);

          });

        } else { beacon.visible = false; guideDots.forEach((m: any) => { m.visible = false; }); }

        wanderMeshes.forEach((m: any, i: number) => { const w = wanderersRef.current[i]; m.visible = !!w && i < gfx.players && Math.hypot(w.x - posRef.current.x, w.y - posRef.current.y) < 48; });

        wanderersRef.current.forEach((w: any, i: number) => {

          const m = wanderMeshes[i]; if (!m) return;

          m.position.set(w.x, w.moving ? Math.abs(Math.sin(now / 140 + i)) * 0.04 : 0, w.y);

          m.rotation.y = Math.atan2(w.faceX, w.faceY);

          swingPerson(m, now / 130 + i * 2, w.moving ? 0.55 : Math.sin(now / 1000 + i) * 0.04);

        });

        npcMeshes.forEach((m: any, i: number) => { const nd = Math.hypot(m.position.x - p.x, m.position.z - p.y); m.visible = nd < gfx.cull; if (!m.visible) return; swingPerson(m, now / 1100 + i * 1.7, 0.06); m.rotation.y = Math.sin(now / 2400 + i * 1.7) * 0.5; if (m.userData.marker) m.userData.marker.position.y = 2.32 + Math.sin(now / 320 + i) * 0.09; });

        waterIM.position.y = Math.sin(now / 900) * 0.02; sparkIM.material.opacity = 0.4 + Math.sin(now / 500) * 0.2;

        camYawRef.current -= viewRef.current.x * 0.005; /* inverted: drag right turns view left */

        camHeightRef.current = Math.max(4, Math.min(16, camHeightRef.current + viewRef.current.y * 0.04)); /* inverted vertical: drag up lowers camera, drag down raises it */

        viewRef.current = { x: 0, y: 0 };

        const yaw = camYawRef.current; const zoom = camZoomRef ? camZoomRef.current : 1;

        const camH = camHeightRef.current * (0.65 + zoom * 0.35) * 0.94; /* camera a touch closer */

        const camDist = (16.1 - camHeightRef.current * 0.42) * zoom; /* camera a touch closer */

        const target = new THREE.Vector3(p.x + Math.sin(yaw) * camDist, camH, p.y + Math.cos(yaw) * camDist);

        camPos.lerp(target, Math.min(1, dt * 6));

        camera.position.copy(camPos);

        camera.lookAt(p.x - Math.sin(yaw) * 2.8, 0.9, p.y - Math.cos(yaw) * 2.8);

        const mins = clockMinRef.current; const hour = mins / 60;

        const dayF = Math.max(0, Math.min(1, Math.sin(((hour - 6) / 12) * Math.PI)));

        const duskF = Math.max(0, 1 - Math.abs(hour - 18.5) / 1.6) + Math.max(0, 1 - Math.abs(hour - 6.5) / 1.6);

        const wx = weatherAtMinute(mins);

        const wxGrey = wx === 'Storm' ? 0.72 : wx === 'Rain' ? 0.55 : wx === 'Fog' ? 0.6 : wx === 'Snow' ? 0.4 : 0;

        const sky = nightSky.clone().lerp(daySky, dayF).lerp(duskSky, Math.min(0.55, duskF * 0.55)).lerp(new THREE.Color(wx === 'Snow' ? '#dfe9f2' : '#5f7488'), wxGrey * dayF);

        scene.background = sky; (scene.fog as any).color.copy(sky);

        skyDome.position.set(p.x, 0, p.y);

        skyUniforms.horizonColor.value.copy(sky);

        skyUniforms.topColor.value.copy(new THREE.Color('#101c38').lerp(new THREE.Color('#2f7fc4'), dayF).lerp(duskSky, Math.min(0.4, duskF * 0.4)));

        skyUniforms.sunDir.value.set(0.55, 0.18 + dayF * 0.65, 0.32).normalize();

        skyUniforms.sunColor.value.copy(new THREE.Color('#ffb37a').lerp(new THREE.Color('#fff2cc'), dayF));

        sun.intensity = (0.25 + dayF * 1.75) * (1 - wxGrey * 0.65); hemi.intensity = 0.35 + dayF * 0.65;

        fill.intensity = 0.12 + dayF * 0.28;

        glowLight.position.set(p.x, 1.7, p.y); glowLight.intensity = (1 - dayF) * 14;

        for (let i = 0; i < pollenCount; i++) {

          const sd = pollenSeed[i]; const ang = sd * 6.28 + now / 9000;

          const rad = 2 + (sd % 13);

          pollenPos[i * 3] = p.x + Math.cos(ang) * rad + Math.sin(now / 700 + sd) * 0.6;

          pollenPos[i * 3 + 1] = 0.4 + ((sd * 7) % 22) / 10 + Math.sin(now / 520 + sd * 3) * 0.35;

          pollenPos[i * 3 + 2] = p.y + Math.sin(ang) * rad + Math.cos(now / 810 + sd) * 0.6;

        }

        pollenGeo.attributes.position.needsUpdate = true;

        pollen.material.opacity = 0.35 + (1 - dayF) * 0.55;

        leafState.forEach((lf, i) => {

          if (!lf.active) {

            if (Math.random() < dt * 0.25) { if (now - nearTreesAt > 1000) { nearTreesAt = now; nearTrees = trees.filter(([tx, ty]) => Math.abs(tx - p.x) < 16 && Math.abs(ty - p.y) < 16); } const near = nearTrees; if (near.length) { const [tx, ty] = near[Math.floor(Math.random() * near.length)]; lf.x = tx + 0.5 + (Math.random() - 0.5) * 1.4; lf.z = ty + 0.5 + (Math.random() - 0.5) * 1.4; lf.y = 2.2 + Math.random() * 1.2; lf.vy = 0.35 + Math.random() * 0.3; lf.active = true; lf.rest = 0; leafIM.setColorAt(i, leafColor.setHSL(0.26 + Math.random() * 0.09, 0.55, 0.32 + Math.random() * 0.18)); if (leafIM.instanceColor) leafIM.instanceColor.needsUpdate = true; } }

          } else if (lf.y > 0.06) {

            lf.y -= lf.vy * dt; lf.x += (Math.sin(now / 380 + lf.phase) * 0.55 + 0.18) * dt; lf.z += Math.cos(now / 460 + lf.phase) * 0.45 * dt;

          } else { lf.rest += dt; if (lf.rest > 4) { lf.active = false; lf.y = -10; } }

          leafDummy.position.set(lf.x, lf.y, lf.z);

          leafDummy.rotation.set(now / 420 + lf.phase, lf.phase, now / 560 + lf.phase);

          const ls = lf.active ? 1 : 0.001; leafDummy.scale.set(ls, ls, ls);

          leafDummy.updateMatrix(); leafIM.setMatrixAt(i, leafDummy.matrix);

        });

        leafIM.instanceMatrix.needsUpdate = true;

        const sx = Math.round(p.x * 2) / 2; const sy = Math.round(p.y * 2) / 2;

        sun.position.set(sx + 14, 20, sy + 8); sun.target.position.set(sx, 0, sy);

        fill.position.set(p.x - 9, 13, p.y + 15); fill.target.position.set(p.x, 1, p.y);

        for (const { g, b } of buildingGroups) {

          const cx = b.x + b.w / 2; const cz = b.y + b.h / 2;

          const bDist = Math.hypot(cx - p.x, cz - p.y);

          g.visible = bDist < gfx.cull;

          if (!g.visible) continue;

          const bx = cx - p.x; const bz = cz - p.y;

          const along = bx * Math.sin(yaw) + bz * Math.cos(yaw);

          const across = bx * Math.cos(yaw) - bz * Math.sin(yaw);

          const blocking = along > 0.5 && along < 11 && Math.abs(across) < b.w / 2 + 2.2;

          const targetO = blocking ? 0.16 : 1;

          if (!g.userData.fadeMats) {

            g.userData.fadeMats = []; g.userData.fadeO = 1;

            g.traverse((o: any) => { if (!o.userData.noFade && o.material && typeof o.material.opacity === 'number') g.userData.fadeMats.push(o); });

          }

          if (Math.abs(g.userData.fadeO - targetO) > 0.004) {

            g.userData.fadeO += (targetO - g.userData.fadeO) * Math.min(1, dt * 7);

            for (const o of g.userData.fadeMats) { o.material.opacity = g.userData.fadeO; o.castShadow = g.userData.fadeO > 0.5; const tr = g.userData.fadeO < 0.999 || o.userData.origTransparent; if (o.material.transparent !== tr) { o.material.transparent = tr; o.material.needsUpdate = true; } }

          }

          /* labels fade out when the camera is right on top of them (they'd fill the screen)

             and when far away in the fog */

          const label = g.userData.label;

          if (label) {

            const camD = Math.hypot(cx - camPos.x, 4.35 - camPos.y, cz - camPos.z);

            const near = Math.max(0, Math.min(1, (camD - 5) / 4));

            const far = Math.max(0, Math.min(1, (gfx.labelFar + 14 - camD) / 10));

            label.material.opacity = near * far;

            const grow = Math.max(1, Math.min(1.25, camD / 17));

            label.scale.set(label.userData.baseW * grow, label.userData.baseW * grow * 112 / 512, 1);

            label.visible = label.material.opacity > 0.02;

          }

        }

        waterIM.position.y = Math.sin(now / 650) * 0.035;

        for (const cg of clouds) { cg.position.x += dt * 0.55; if (cg.position.x > MAP_W + 8) cg.position.x = -8; }

        renderer.render(scene, camera);

        if (!shown) {

          shown = true; glCanvas.style.opacity = '1';

          if (setLoadStage) setLoadStage('Ready!');

          if (setWorldLoading) setTimeout(() => setWorldLoading(false), 350);

          if (canvasRef.current) canvasRef.current.style.opacity = '0';

        }

      };

      raf = requestAnimationFrame(frame3d);

      (glCanvas as any).__cleanup3d = () => { ro.disconnect(); window.removeEventListener('bv-gfx-mode', onGfxMode); glCanvas.removeEventListener('webglcontextlost', onContextLost); };

    })();

    return () => {

      disposed = true; cancelAnimationFrame(raf);

      if ((glCanvas as any).__cleanup3d) (glCanvas as any).__cleanup3d();

      if (renderer) renderer.dispose();

      glCanvas.style.opacity = '0';

      if (canvasRef.current) canvasRef.current.style.opacity = '1';

    };

  }, [started, region]);

}


/* ---------- canvas world hook (2D loop: movement, encounters, drawing, minimap) ---------- */

export function useCanvasWorld(ctx: Record<string, any>) {

  const { battle, bigmapRef, camYawRef, canvasRef, clockAccRef, clockMinRef, companionPosRef, cosmeticsEquipped, currentEvo, currentEvoKey, dialogue, faceRef, findInteractable, flags, interact, joyRef, keysRef, lastTileRef, markVisited, minimapBaseRef, minimapRef, nearbyTrainerRef, panel, party, posRef, promptKeyRef, roamerHiddenRef, roamerPresenceRef, setClock, setLocation, setNearbyTrainerId, setPrompt, showToast, showGatePopup, shrinePopup, startEncounter, startWild, started, stateRef, storeOpen, trackDailyZone, trainerName, wanderersRef, zoneRef, setMapMarker } = ctx;

  useEffect(() => {

    if (!started || battle) return;

    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    let raf = 0;

    let last = performance.now();

    const frozen = () => !!dialogue || !!panel || !!currentEvo || !!shrinePopup || storeOpen;


    const resize = () => {

      const r = canvas.getBoundingClientRect();

      const dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.max(300, Math.round(r.width * dpr));

      canvas.height = Math.max(300, Math.round(r.height * dpr));

    };

    resize();

    const ro = new ResizeObserver(resize);

    ro.observe(canvas);


    const pseudo = (x: number, y: number, n: number) => {

      const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453;

      return v - Math.floor(v);

    };


    const frame = (now: number) => {

      raf = requestAnimationFrame(frame);

      const dt = Math.min(0.05, (now - last) / 1000);

      last = now;

      const t = now / 1000;

      const W = canvas.width; const H = canvas.height;

      const TILE = Math.max(46, Math.min(88, W / 13.5));

      const YS = 0.74;

      const pos = posRef.current;


      /* movement (keyboard + analog joystick) */

      let mx = 0; let my = 0;

      if (!frozen()) {

        const k = keysRef.current;

        if (k.has('a') || k.has('arrowleft')) mx -= 1;

        if (k.has('d') || k.has('arrowright')) mx += 1;

        if (k.has('w') || k.has('arrowup')) my -= 1;

        if (k.has('s') || k.has('arrowdown')) my += 1;

        mx += joyRef.current.x; my += joyRef.current.y;

        /* rotate input into camera space so up always walks away from camera */

        const cy = Math.cos(camYawRef.current); const sy = Math.sin(camYawRef.current);

        const ix = mx; const iy = my;

        mx = ix * cy + iy * sy; my = -ix * sy + iy * cy;

      }

      const rawMag = Math.hypot(mx, my);

      const moving = rawMag > 0.08;

      if (moving) {

        const mag = Math.min(1, rawMag);

        mx /= rawMag; my /= rawMag;

        faceRef.current = { x: mx, y: my };

        const speed = 4.4 * mag;

        const nx = pos.x + mx * speed * dt;

        const ny = pos.y + my * speed * dt;

        /* badge gates: block entering a locked region (being inside

           one already, e.g. an older save, never traps you) */

        const curZone = zoneAt(pos.x, pos.y);

        const gateBlocked = (x: number, y: number) => {

          const z = zoneAt(x, y);

          if (z === curZone || zoneUnlocked(z, stateRef.current.flags || {}, !!stateRef.current.badge, !!(stateRef.current as any).isAdmin)) return false;

          /* already inside a locked area (older save): never trap, let them walk out */

          if (!zoneUnlocked(curZone, stateRef.current.flags || {}, !!stateRef.current.badge, !!(stateRef.current as any).isAdmin)) return false;

          const lock = ZONE_LOCKS[z];

          const nowMs = performance.now();

          if (lock && nowMs - ((gateBlocked as any).lastToast || 0) > 2600) {

            (gateBlocked as any).lastToast = nowMs;

            showGatePopup(lock.badgeName.includes('Seal') ? `${z} is sealed. Earn ${lock.badgeName} by defeating ${lock.gymLabel} to enter.` : `${z} is badge-gated. Win the ${lock.badgeName} (${lock.gymLabel}) to enter.`);

          }

          return true;

        };

        if (!gateBlocked(nx, pos.y) && !collides(nx, pos.y)) pos.x = nx;

        if (!gateBlocked(pos.x, ny) && !collides(pos.x, ny)) pos.y = ny;

        pos.x = Math.max(1.3, Math.min(MAP_W - 1.3, pos.x));

        pos.y = Math.max(1.3, Math.min(MAP_H - 1.3, pos.y));


        const zone = zoneAt(pos.x, pos.y);

        if (zone !== zoneRef.current) {

          zoneRef.current = zone; setLocation(zone); showToast(zone); markVisited(zone); trackDailyZone(zone);

        }

        const tileKey = `${Math.floor(pos.x)},${Math.floor(pos.y)}`;

        if (tileKey !== lastTileRef.current) {

          lastTileRef.current = tileKey;

          if (tileAt(Math.floor(pos.x), Math.floor(pos.y)) === ',' && Math.random() < 0.16) {

            startWild();

            return;

          }

        }

        /* Nearby trainer: show a non-blocking battle prompt only.

           Movement stays free, walking away dismisses it. */

        const trainer = NPCS.find((n) => n.kind === 'trainer' && !stateRef.current.flags[`trainer_${n.id}`]

          && Math.hypot(n.x - pos.x, n.y - pos.y) < 2.6);

        const tid = trainer ? trainer.id : null;

        if (tid !== nearbyTrainerRef.current) { nearbyTrainerRef.current = tid; setNearbyTrainerId(tid); }

      }


      /* real online players: smooth toward their last presence position */

      for (const w of wanderersRef.current) {

        if (frozen() || w.tx === undefined || w.ty === undefined) continue;

        const dx = w.tx - w.x; const dy = w.ty - w.y; const d = Math.hypot(dx, dy);

        if (d > 6) { w.x = w.tx; w.y = w.ty; w.moving = false; }

        else if (d > 0.05) {

          w.moving = true; w.faceX = dx / d; w.faceY = dy / d;

          const step = Math.min(d, Math.max(1.7 * dt, d * dt * 4));

          w.x += (dx / d) * step; w.y += (dy / d) * step;

        } else w.moving = false;

        if (w.companion) {

          const gx = w.x - w.faceX * 0.85; const gy = w.y - w.faceY * 0.85 + 0.15;

          w.cx += (gx - w.cx) * Math.min(1, dt * 3.2);

          w.cy += (gy - w.cy) * Math.min(1, dt * 3.2);

        }

      }


      /* lead monster trails behind the player */

      {

        const cp = companionPosRef.current;

        const tx = pos.x - faceRef.current.x * 1.15 + faceRef.current.y * 0.55;

        const ty = pos.y - faceRef.current.y * 1.15 - faceRef.current.x * 0.55 + 0.18;

        if (Math.hypot(tx - cp.x, ty - cp.y) > 5) { cp.x = tx; cp.y = ty; }

        else {

          cp.x += (tx - cp.x) * Math.min(1, dt * 3.4);

          cp.y += (ty - cp.y) * Math.min(1, dt * 3.4);

        }

      }


      /* clock */

      clockAccRef.current += dt;

      if (clockAccRef.current >= 1) {

        clockAccRef.current = 0;

        clockMinRef.current = (clockMinRef.current + 1) % (24 * 60);

        const hh = String(Math.floor(clockMinRef.current / 60)).padStart(2, '0');

        const mm = String(clockMinRef.current % 60).padStart(2, '0');

        setClock(`${hh}:${mm}`);

      }


      /* interact prompt */

      const it = frozen() ? null : findInteractable();

      const key = it ? it.key : '';

      if (key !== promptKeyRef.current) {

        promptKeyRef.current = key;

        setPrompt(it ? it.label : '');

      }


      /* camera */

      const vw = W / TILE; const vh = H / (TILE * YS);

      const camX = Math.max(-1.5, Math.min(MAP_W - vw + 1.5, pos.x - vw / 2));

      const camY = Math.max(-1.5, Math.min(MAP_H - vh + 1.5, pos.y - vh / 2));

      const sx = (wx: number) => (wx - camX) * TILE;

      const sy = (wy: number) => (wy - camY) * TILE * YS;


      /* sky + distant hills at edges */

      const sky = ctx.createLinearGradient(0, 0, 0, H);

      sky.addColorStop(0, '#5db9f2'); sky.addColorStop(0.5, '#a8dcf7'); sky.addColorStop(1, '#7cc463');

      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255,255,255,.85)';

      for (let i = 0; i < 4; i++) {

        const cxp = ((i * 0.27 + 0.08 + Math.sin(t * 0.05 + i) * 0.01) * W);

        const cyp = H * (0.05 + (i % 2) * 0.05);

        ctx.beginPath();

        ctx.ellipse(cxp, cyp, TILE * 0.9, TILE * 0.26, 0, 0, 7);

        ctx.ellipse(cxp + TILE * 0.55, cyp + 4, TILE * 0.65, TILE * 0.2, 0, 0, 7);

        ctx.fill();

      }


      /* ground */

      const x0 = Math.floor(camX) - 1; const x1 = Math.ceil(camX + vw) + 1;

      const y0 = Math.floor(camY) - 1; const y1 = Math.ceil(camY + vh) + 1;

      for (let y = y0; y <= y1; y++) {

        for (let x = x0; x <= x1; x++) {

          const X = sx(x); const Y = sy(y); const th = TILE * YS;

          const tile = tileAt(x, y);

          const outside = x < 0 || y < 0 || x >= MAP_W || y >= MAP_H;

          if (tile === 'W' && !outside) {

            const grad = ctx.createLinearGradient(X, Y, X, Y + th);

            grad.addColorStop(0, '#5db9e8'); grad.addColorStop(1, '#2e86c9');

            ctx.fillStyle = grad; ctx.fillRect(X, Y, TILE + 1, th + 1);

            ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2;

            const off = Math.sin(t * 1.6 + x * 1.3 + y) * 4;

            ctx.beginPath(); ctx.moveTo(X + 8 + off, Y + th * 0.35);

            ctx.quadraticCurveTo(X + TILE * 0.4 + off, Y + th * 0.35 - 4, X + TILE * 0.65 + off, Y + th * 0.35); ctx.stroke();

            ctx.beginPath(); ctx.moveTo(X + 14 - off, Y + th * 0.72);

            ctx.quadraticCurveTo(X + TILE * 0.5 - off, Y + th * 0.72 - 4, X + TILE * 0.8 - off, Y + th * 0.72); ctx.stroke();

            if (pseudo(x, y, 5) > 0.6) {

              ctx.fillStyle = '#3f9e4d';

              ctx.beginPath(); ctx.ellipse(X + TILE * 0.7, Y + th * 0.55, 9, 5, 0.4, 0, 7); ctx.fill();

              ctx.fillStyle = '#f29bb4'; ctx.beginPath(); ctx.arc(X + TILE * 0.7, Y + th * 0.5, 3.4, 0, 7); ctx.fill();

            }

            /* sun sparkle + foamy shore where water meets land */

            if (pseudo(x, y, 9) > 0.55) {

              const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.4 + x * 2.1 + y * 1.3));

              ctx.fillStyle = `rgba(255,255,255,${0.75 * tw})`;

              const pxp = X + pseudo(x, y, 12) * TILE; const pyp = Y + pseudo(y, x, 12) * th;

              ctx.beginPath();

              ctx.moveTo(pxp, pyp - 5); ctx.lineTo(pxp + 2, pyp - 1.5); ctx.lineTo(pxp + 6, pyp);

              ctx.lineTo(pxp + 2, pyp + 1.5); ctx.lineTo(pxp, pyp + 5); ctx.lineTo(pxp - 2, pyp + 1.5);

              ctx.lineTo(pxp - 6, pyp); ctx.lineTo(pxp - 2, pyp - 1.5); ctx.closePath(); ctx.fill();

            }

            ctx.fillStyle = 'rgba(240,220,171,.95)';

            if (!['W', 'B'].includes(tileAt(x, y - 1))) ctx.fillRect(X, Y, TILE + 1, 5);

            if (!['W', 'B'].includes(tileAt(x, y + 1))) ctx.fillRect(X, Y + th - 5, TILE + 1, 5);

            if (!['W', 'B'].includes(tileAt(x - 1, y))) ctx.fillRect(X, Y, 5, th + 1);

            if (!['W', 'B'].includes(tileAt(x + 1, y))) ctx.fillRect(X + TILE - 4, Y, 5, th + 1);

            ctx.fillStyle = 'rgba(255,255,255,.8)';

            if (!['W', 'B'].includes(tileAt(x, y - 1))) ctx.fillRect(X, Y + 5, TILE + 1, 2.5);

            if (!['W', 'B'].includes(tileAt(x, y + 1))) ctx.fillRect(X, Y + th - 8, TILE + 1, 2.5);

            continue;

          }

          if (tile === 'B' && !outside) {

            /* wooden bridge over water */

            const grad = ctx.createLinearGradient(X, Y, X, Y + th);

            grad.addColorStop(0, '#5db9e8'); grad.addColorStop(1, '#2e86c9');

            ctx.fillStyle = grad; ctx.fillRect(X, Y, TILE + 1, th + 1);

            ctx.fillStyle = '#a97c50'; ctx.fillRect(X, Y + th * 0.08, TILE + 1, th * 0.84);

            ctx.fillStyle = '#c99a5e'; ctx.fillRect(X, Y + th * 0.08, TILE + 1, th * 0.3);

            ctx.strokeStyle = 'rgba(90,58,28,.65)'; ctx.lineWidth = 2;

            for (let i = 0; i <= 2; i++) {

              ctx.beginPath(); ctx.moveTo(X + (TILE / 2) * i, Y + th * 0.08);

              ctx.lineTo(X + (TILE / 2) * i, Y + th * 0.92); ctx.stroke();

            }

            ctx.fillStyle = 'rgba(10,50,80,.35)';

            ctx.fillRect(X, Y + th * 0.94, TILE + 1, th * 0.06);

            ctx.fillStyle = '#7a5230';

            ctx.fillRect(X, Y + th * 0.04, TILE + 1, 3.5);

            ctx.fillRect(X, Y + th * 0.92, TILE + 1, 3.5);

            /* raised rails with posts (only where the bridge edge is open) */

            ctx.fillStyle = '#8a6238';

            if (tileAt(x, y - 1) !== 'B') {

              ctx.fillRect(X, Y - 7, TILE + 1, 4);

              ctx.fillRect(X + 3, Y - 7, 4.5, 11);

              ctx.fillRect(X + TILE - 8, Y - 7, 4.5, 11);

            }

            if (tileAt(x, y + 1) !== 'B') {

              ctx.fillRect(X, Y + th - 1, TILE + 1, 4.5);

              ctx.fillStyle = '#6f4e28';

              ctx.fillRect(X + 3, Y + th - 8, 4.5, 12);

              ctx.fillRect(X + TILE - 8, Y + th - 8, 4.5, 12);

            }

            continue;

          }

          /* building/sign/fence/tree tiles have no ground texture of their own:

             paint the biome ground underneath instead of default green */

          const gt = (tile === 'H' || tile === 'S' || tile === '#' || tile === 'T')

            ? ({ 'Frostpeak Village': 'n', 'Crystalford': 'c', 'Dunehaven': 's', 'Coral Bay Town': 's', 'Mirrorport': 's', 'Stormreach Town': 'r', 'Verdant Hollow': 'f', 'Whisperwood Forest': 'f', 'Emberfall Basin': 'r', 'Cinder Hills': 'r', 'Summit Gym Grounds': 'r' } as Record<string, string>)[zoneAt(x, y)] || '.'

            : tile;

          const base = outside ? '#4c8a3f'

            : gt === 'f' ? ((x + y) % 2 === 0 ? '#5da34a' : '#579b44')

            : (gt === 'r' || gt === 'R' || gt === 'M') ? ((x + y) % 2 === 0 ? '#c2a878' : '#b89e6e')

            : gt === 's' || gt === 'd' ? ((x + y) % 2 === 0 ? '#f0dcab' : '#ead29e')

            : gt === 'n' ? '#eef6fd'

            : gt === 'c' ? '#d8cfee'

            : gt === 'l' ? '#3a3238'

            : (x + y) % 2 === 0 ? '#82c95e' : '#7ac256';

          ctx.fillStyle = base; ctx.fillRect(X, Y, TILE + 1, th + 1);

          if (!outside && TILE_TEXTURE[gt]) {

            const [tSheet, tCol, tRow] = TILE_TEXTURE[gt];

            const tImg = TERRAIN_IMGS[tSheet];

            if (tImg && tImg.complete && tImg.naturalWidth) {

              const qw = tImg.naturalWidth / 2; const qh = tImg.naturalHeight / 2;

              const win = qw * 0.42;

              const ox = tCol * qw + pseudo(x, y, 31) * (qw - win);

              const oy = tRow * qh + pseudo(x, y, 47) * (qh - win);

              ctx.save();

              ctx.globalAlpha = 0.95;

              ctx.drawImage(tImg, ox, oy, win, win * 0.74, X, Y, TILE + 1, th + 1);

              ctx.restore();

            }

          }

          if ((tile === '=' || tile === 'P') && !outside) {

            ctx.fillStyle = tile === 'P' ? 'rgba(90,58,28,.55)' : 'rgba(120,90,50,.5)';

            if (tileAt(x, y - 1) !== tile) ctx.fillRect(X, Y, TILE + 1, 3);

            if (tileAt(x, y + 1) !== tile) ctx.fillRect(X, Y + th - 3, TILE + 1, 3);

            if (tileAt(x - 1, y) !== tile) ctx.fillRect(X, Y, 3, th + 1);

            if (tileAt(x + 1, y) !== tile) ctx.fillRect(X + TILE - 3, Y, 3, th + 1);

          }

          if (tile === '=' && !outside) {

            /* raised stone-slab path: top face, bevelled slab joints, dirt border */

            ctx.fillStyle = 'rgba(160,128,74,.18)'; ctx.fillRect(X, Y, TILE + 1, th + 1);

            const slab = ctx.createLinearGradient(X, Y, X + TILE, Y + th);

            slab.addColorStop(0, '#f4e3b8'); slab.addColorStop(0.55, '#ecd9ac'); slab.addColorStop(1, '#dcc084');

            ctx.fillStyle = 'rgba(244,227,184,.14)'; ctx.fillRect(X + 3, Y + 3, TILE - 5, th - 5);

            ctx.strokeStyle = 'rgba(120,90,50,.28)'; ctx.lineWidth = 1.8;

            ctx.strokeRect(X + 3, Y + 3, TILE - 6, th - 6);

            ctx.beginPath(); ctx.moveTo(X + TILE / 2, Y + 3); ctx.lineTo(X + TILE / 2, Y + th - 3); ctx.stroke();

            ctx.beginPath(); ctx.moveTo(X + 3, Y + th / 2); ctx.lineTo(X + TILE - 3, Y + th / 2); ctx.stroke();

            ctx.fillStyle = 'rgba(255,255,255,.5)';

            ctx.fillRect(X + 3, Y + 3, TILE - 6, 2.5); ctx.fillRect(X + 3, Y + 3, 2.5, th - 6);

            ctx.fillStyle = 'rgba(120,90,45,.35)';

            ctx.fillRect(X + 3, Y + th - 6, TILE - 6, 3); ctx.fillRect(X + TILE - 6, Y + 3, 3, th - 6);

            if (pseudo(x, y, 17) > 0.6) {

              ctx.strokeStyle = 'rgba(140,110,60,.5)'; ctx.lineWidth = 1.3;

              ctx.beginPath();

              ctx.moveTo(X + TILE * 0.2, Y + th * 0.75);

              ctx.lineTo(X + TILE * 0.38, Y + th * 0.55); ctx.lineTo(X + TILE * 0.34, Y + th * 0.36);

              ctx.stroke();

            }

          } else if (tile === ',' && !outside) {

            const spawnPal = (x >= 145 && y < 45) ? ['#e8f4fc', '#bcd9ee', '#ffffff', '#9fc6e4', '#d6ecfa', '#ffffff']

              : (x >= 140 && y >= 40 && y < 85) ? ['#d9c8f2', '#a98fd6', '#e6dcff', '#8fd8f2', '#c4aef0', '#bff0ff']

              : (x >= 110 && x < 162 && y >= 70) ? ['#f2dfae', '#dfc184', '#3fae9c', '#e8d193', '#7cc4ae', '#fff3cf']

              : (x >= 75 && x < 125 && y >= 88) ? ['#f0d79a', '#dcb96e', '#c9a13f', '#e8cd85', '#a97c2e', '#ffe9a8']

              : (x >= 115 && y < 48) ? ['#9aa7b4', '#6e7d8c', '#c7d6e2', '#7e93a6', '#e2eef7', '#ffffff']

              : (x < 56 && y < 52) ? ['#4c8a3f', '#2f6128', '#7cc463', '#3d7a34', '#a8e063', '#d8ffb0']

              : (x >= 56 && y < 72) ? ['#7fc4a8', '#4c9478', '#b8ecd8', '#5da88c', '#e0fff2', '#ffffff']

              : (x >= 112 && y >= 72) ? ['#c98a5a', '#9c5f38', '#ffb36b', '#d98a4a', '#8a4a28', '#ffd54d']

              : ['#6db856', '#4c8a3f', '#2f6e2a', '#3d7a34', '#7cc463', '#ffffdc'];

            const gg = ctx.createLinearGradient(X, Y, X, Y + th);

            gg.addColorStop(0, spawnPal[0]); gg.addColorStop(1, spawnPal[1]);

            ctx.fillStyle = gg; ctx.fillRect(X, Y, TILE + 1, th + 1);

            ctx.lineCap = 'round';

            /* blades part around the player as they wade through */

            const pdx = (x + 0.5) - pos.x; const pdy = (y + 0.5) - pos.y;

            const pDist = Math.hypot(pdx, pdy);

            const part = pDist < 1.35 ? (1.35 - pDist) * 16 : 0;

            const partX = pDist > 0.01 ? (pdx / pDist) * part : 0;

            for (let i = 0; i < 11; i++) {

              const bx = X + 4 + pseudo(x, y, i) * (TILE - 8);

              const by = Y + th - 1 - pseudo(y, x, i + 3) * th * 0.35;

              const sway = Math.sin(t * 2.2 + x * 2 + y + i) * 3.5;

              const hgt = th * (0.55 + pseudo(x, y, i + 6) * 0.45);

              ctx.strokeStyle = i % 3 === 0 ? spawnPal[2] : i % 2 ? spawnPal[3] : spawnPal[4];

              ctx.lineWidth = 3.4;

              ctx.beginPath(); ctx.moveTo(bx, by);

              ctx.quadraticCurveTo(bx - 3 + partX * 0.4, by - hgt * 0.55,

                bx - 5 + sway + partX + pseudo(y, x, i) * 10, by - hgt);

              ctx.stroke();

              ctx.fillStyle = spawnPal[5];

              if (i % 3 === 0) { ctx.beginPath(); ctx.arc(bx + 2, by - hgt - 2, 2.1, 0, 7); ctx.fill(); }

              ctx.strokeStyle = 'rgba(255,255,220,.35)'; ctx.lineWidth = 1.2;

              ctx.beginPath(); ctx.moveTo(bx + 1, by - 2);

              ctx.quadraticCurveTo(bx - 2 + partX * 0.4, by - hgt * 0.55, bx - 4 + sway + partX + pseudo(y, x, i) * 10, by - hgt + 2);

              ctx.stroke();

            }

          } else {

            ctx.fillStyle = 'rgba(255,255,255,.10)';

            for (let i = 0; i < 3; i++) {

              ctx.fillRect(X + pseudo(x, y, i) * TILE, Y + pseudo(y, x, i) * th, 5, 2.4);

            }

            ctx.strokeStyle = 'rgba(61,122,52,.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';

            for (let i = 0; i < 3; i++) {

              const bx = X + 7 + pseudo(x, y, i + 6) * (TILE - 14);

              const by = Y + th - 4 - pseudo(y, x, i + 6) * th * 0.5;

              ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 2.5, by - 7);

              ctx.moveTo(bx + 3, by); ctx.lineTo(bx + 5.5, by - 7); ctx.stroke();

            }

          }

          /* 3D tile bevel: sunlit top/left edge, shaded bottom/right edge.

             Stronger where a raised tile (road/grass/rock) meets lower ground. */

          if (!outside) {

            const raised = tile === '=' || tile === 'P' || tile === ',';

            ctx.fillStyle = raised ? 'rgba(255,255,255,.38)' : 'rgba(255,255,255,.16)';

            ctx.fillRect(X, Y, TILE + 1, raised ? 3.5 : 2);

            ctx.fillRect(X, Y, raised ? 3.5 : 2, th + 1);

            ctx.fillStyle = raised ? 'rgba(30,60,25,.34)' : 'rgba(30,60,25,.16)';

            ctx.fillRect(X, Y + th - (raised ? 4.5 : 2.5), TILE + 1, raised ? 4.5 : 2.5);

            ctx.fillRect(X + TILE - (raised ? 3.5 : 2), Y, raised ? 3.5 : 2, th + 1);

            if (tile === 'r' || tile === 's' || tile === 'f') {

              ctx.fillStyle = 'rgba(90,65,35,.28)';

              for (let i = 0; i < 3; i++) {

                ctx.beginPath();

                ctx.ellipse(X + pseudo(x, y, i + 14) * TILE, Y + pseudo(y, x, i + 14) * th, 3.6, 2, 0.4, 0, 7);

                ctx.fill();

              }

            }

          }

          if (tile === 'F' && !outside) {

            const cols = ['#f29bb4', '#f2b33d', '#ffffff', '#e77fa2'];

            for (let i = 0; i < 5; i++) {

              const fx = X + 8 + pseudo(x, y, i) * (TILE - 16);

              const fy = Y + 8 + pseudo(y, x, i) * (th - 14);

              ctx.fillStyle = cols[(x + y + i) % 4];

              for (let p = 0; p < 4; p++) { ctx.beginPath(); ctx.arc(fx + Math.cos(p * 1.57) * 3.6, fy + Math.sin(p * 1.57) * 3.6, 3.1, 0, 7); ctx.fill(); }

              ctx.fillStyle = '#f2b33d'; ctx.beginPath(); ctx.arc(fx, fy, 2.3, 0, 7); ctx.fill();

            }

          }

        }

      }

      /* plaza paving + fountain base */

      ctx.fillStyle = 'rgba(236,217,172,.9)';

      ctx.beginPath(); ctx.ellipse(sx(FOUNTAIN.x), sy(FOUNTAIN.y), TILE * 2.1, TILE * 2.1 * YS, 0, 0, 7); ctx.fill();

      ctx.strokeStyle = 'rgba(160,128,74,.6)'; ctx.lineWidth = 3;

      ctx.beginPath(); ctx.ellipse(sx(FOUNTAIN.x), sy(FOUNTAIN.y), TILE * 1.55, TILE * 1.55 * YS, 0, 0, 7); ctx.stroke();

      ctx.beginPath(); ctx.ellipse(sx(FOUNTAIN.x), sy(FOUNTAIN.y), TILE * 2.1, TILE * 2.1 * YS, 0, 0, 7); ctx.stroke();


      /* ---- drawable objects sorted by depth ---- */

      type Obj = { depth: number; draw: () => void };

      const objs: Obj[] = [];

      /* viewport culling: only objects near the camera are queued/drawn */

      const visible = (wx: number, wy: number, margin = 3) =>

        wx > camX - margin && wx < camX + vw + margin && wy > camY - margin && wy < camY + vh + margin;

      const shadow = (wx: number, wy: number, rx: number) => {

        ctx.fillStyle = 'rgba(20,50,25,.28)';

        ctx.beginPath(); ctx.ellipse(sx(wx) + rx * 0.25, sy(wy), rx, rx * 0.34, 0, 0, 7); ctx.fill();

      };

      const nameplate = (wx: number, wy: number, hPx: number, name: string, level: number | null, color: string) => {

        const label = level ? `${name}  Lv${level}` : name;

        ctx.font = `800 ${Math.max(11, TILE * 0.24)}px Nunito, sans-serif`;

        const w = ctx.measureText(label).width + 14;

        const cxp = sx(wx); const top = sy(wy) - hPx;

        ctx.fillStyle = 'rgba(10,24,34,.55)';

        ctx.beginPath(); ctx.roundRect(cxp - w / 2, top - 11, w, 21, 10); ctx.fill();

        ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

        ctx.fillText(label, cxp, top);

      };

      const drawPerson = (wx: number, wy: number, body: string, hair: string, fx: number, fy: number, isMoving: boolean, isPlayer: boolean, phase: number) => {

        const X = sx(wx); const Y = sy(wy);

        const s = TILE / 56;

        const bob = isMoving ? Math.abs(Math.sin(t * 11 + phase)) * 4.5 * s : Math.sin(t * 2 + phase) * 1.2 * s;

        const swing = isMoving ? Math.sin(t * 11 + phase) * 7 * s : 0;

        shadow(wx, wy + 0.06, 15 * s);

        ctx.save();

        ctx.translate(X, Y - bob);

        ctx.scale(s, s);

        /* legs */

        ctx.fillStyle = '#33415c';

        ctx.beginPath(); ctx.roundRect(-11 + swing * 0.7, -17, 8.5, 16, 3.5); ctx.fill();

        ctx.beginPath(); ctx.roundRect(2.5 - swing * 0.7, -17, 8.5, 16, 3.5); ctx.fill();

        ctx.fillStyle = '#f4f4f4';

        ctx.beginPath(); ctx.roundRect(-12 + swing * 0.7, -4, 10.5, 4.5, 2); ctx.fill();

        ctx.beginPath(); ctx.roundRect(1.5 - swing * 0.7, -4, 10.5, 4.5, 2); ctx.fill();

        /* arms */

        ctx.fillStyle = body;

        ctx.beginPath(); ctx.roundRect(-19, -38 - swing * 0.5, 7.5, 19, 3.5); ctx.fill();

        ctx.beginPath(); ctx.roundRect(11.5, -38 + swing * 0.5, 7.5, 19, 3.5); ctx.fill();

        ctx.fillStyle = '#f6c89f';

        ctx.beginPath(); ctx.arc(-15.2, -18 - swing * 0.5, 3.8, 0, 7); ctx.fill();

        ctx.beginPath(); ctx.arc(15.2, -18 + swing * 0.5, 3.8, 0, 7); ctx.fill();

        /* torso with shading */

        const grad = ctx.createLinearGradient(-14, 0, 14, 0);

        grad.addColorStop(0, body); grad.addColorStop(0.55, body); grad.addColorStop(1, 'rgba(0,0,0,.28)');

        ctx.fillStyle = grad;

        ctx.beginPath(); ctx.roundRect(-14, -42, 28, 27, 8); ctx.fill();

        ctx.fillStyle = 'rgba(255,255,255,.85)';

        ctx.beginPath(); ctx.roundRect(-14, -42, 28, 6, 3); ctx.fill();

        if (isPlayer) {

          ctx.fillStyle = '#f2b33d';

          ctx.beginPath(); ctx.roundRect(9, -40, 9, 15, 3); ctx.fill();

          ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.4; ctx.stroke();

        }

        /* head */

        const headGrad = ctx.createRadialGradient(-5, -58, 4, 0, -52, 17);

        headGrad.addColorStop(0, '#ffe0bd'); headGrad.addColorStop(1, '#f0b984');

        ctx.fillStyle = headGrad;

        ctx.beginPath(); ctx.arc(0, -52, 14.5, 0, 7); ctx.fill();

        /* hair / cap */

        ctx.fillStyle = hair;

        ctx.beginPath(); ctx.arc(0, -55, 14.8, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();

        ctx.beginPath(); ctx.ellipse(fx * 6, -57 + (fy > 0.4 ? 3.5 : fy < -0.4 ? -2 : 0.5), 14.5, 6.5, 0, 0, 7); ctx.fill();

        if (isPlayer) {

          ctx.fillStyle = '#0e7c86';

          ctx.beginPath(); ctx.ellipse(fx * 11, -56 + fy * 4, 10, 3.6, fx * 0.25, 0, 7); ctx.fill();

        }

        /* face */

        if (fy > -0.55) {

          ctx.fillStyle = '#24312b';

          const ex = fx * 4;

          ctx.beginPath(); ctx.arc(-5 + ex, -50 + fy * 1.6, 1.9, 0, 7); ctx.fill();

          ctx.beginPath(); ctx.arc(5 + ex, -50 + fy * 1.6, 1.9, 0, 7); ctx.fill();

          ctx.strokeStyle = '#b96a45'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';

          ctx.beginPath(); ctx.arc(ex, -45.5 + fy * 1.6, 3.6, 0.25, Math.PI - 0.25); ctx.stroke();

          ctx.fillStyle = 'rgba(242,155,180,.65)';

          ctx.beginPath(); ctx.arc(-9 + ex, -46, 3, 0, 7); ctx.fill();

          ctx.beginPath(); ctx.arc(9 + ex, -46, 3, 0, 7); ctx.fill();

        }

        ctx.restore();

        return 72 * s;

      };

      const drawCompanion = (wx: number, wy: number, speciesId: string, scale = 1, rarity?: RarityTier, shiny = false) => {

        const sp = SPECIES[resolveSpeciesId(speciesId)];

        const X = sx(wx); const Y = sy(wy);

        const s = TILE / 56;

        const bob = Math.abs(Math.sin(t * 8 + wx)) * 5 * s;

        shadow(wx, wy + 0.05, 17 * s * scale);

        /* rarity glow + orbiting sparkles: cyan-white for stage 2,

           golden for final forms */

        const rare = rarity === 'stage2' || rarity === 'final' || rarity === 'legendary' || !!sp.legendary || shiny;

        const sparkleColor = rarity === 'stage2' && !shiny ? '#a8ecff' : '#ffd54d';

        if (rare) {

          const pulse = 0.75 + Math.sin(t * 3.2 + wx) * 0.25;

          const glow = ctx.createRadialGradient(X, Y - TILE * 0.55, 2, X, Y - TILE * 0.55, TILE * 0.95 * pulse);

          glow.addColorStop(0, rarity === 'stage2' && !shiny ? 'rgba(140,225,255,.42)' : 'rgba(255,213,77,.55)');

          glow.addColorStop(1, 'rgba(255,255,255,0)');

          ctx.fillStyle = glow;

          ctx.beginPath(); ctx.arc(X, Y - TILE * 0.55, TILE * 0.95 * pulse, 0, 7); ctx.fill();

        }

        const drawSparkles = () => {

          if (!rare) return;

          ctx.fillStyle = sparkleColor;

          for (let i = 0; i < 5; i++) {

            const ang = t * 2.1 + (i / 5) * Math.PI * 2 + wx;

            const pxp = X + Math.cos(ang) * TILE * 0.52;

            const pyp = Y - TILE * 0.55 + Math.sin(ang) * TILE * 0.42;

            const r = (rarity === 'stage2' && !shiny ? 5 : 6.5) * s * (0.7 + 0.5 * Math.abs(Math.sin(t * 3 + i * 1.7)));

            ctx.beginPath();

            ctx.moveTo(pxp, pyp - r); ctx.lineTo(pxp + r * 0.32, pyp - r * 0.32);

            ctx.lineTo(pxp + r, pyp); ctx.lineTo(pxp + r * 0.32, pyp + r * 0.32);

            ctx.lineTo(pxp, pyp + r); ctx.lineTo(pxp - r * 0.32, pyp + r * 0.32);

            ctx.lineTo(pxp - r, pyp); ctx.lineTo(pxp - r * 0.32, pyp - r * 0.32);

            ctx.closePath(); ctx.fill();

          }

        };

        /* sliced sprite-sheet quadrant (source rect = quarter of sheet) */

        const sheetImg = SPRITE_IMGS[sp.sheet];

        if (sheetImg && sheetImg.complete && sheetImg.naturalWidth > 0) {

          const qw = sheetImg.naturalWidth / 2; const qh = sheetImg.naturalHeight / 2;

          const crop = sp.crop ?? { x: 0, y: 0, w: 1, h: 1 };

          const size = TILE * 1.28 * scale * (sp.scale ?? 1);

          const drawH = size * crop.h;

          /* Shiny: same hue shift as DOM sprites, scoped by save/restore

             so the filter never leaks into other drawing. */

          if (shiny) { ctx.save(); ctx.filter = shinyFilter(sp.id); }

          ctx.drawImage(sheetImg, (sp.col + crop.x) * qw, (sp.row + crop.y) * qh, crop.w * qw, crop.h * qh,

            X - (size * crop.w) / 2, Y - drawH + 6 * s - bob, size * crop.w, drawH);

          if (shiny) ctx.restore();

          drawSparkles();

          return;

        }

        ctx.save(); ctx.translate(X, Y - bob); ctx.scale(s, s);

        if (shiny) ctx.filter = shinyFilter(sp.id);

        ctx.strokeStyle = sp.accent; ctx.lineWidth = 4; ctx.lineCap = 'round';

        ctx.beginPath(); ctx.moveTo(12, -12); ctx.quadraticCurveTo(24, -16, 22, -28); ctx.stroke();

        const grad = ctx.createRadialGradient(-5, -26, 4, 0, -16, 20);

        grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, sp.body); grad.addColorStop(1, sp.accent);

        ctx.fillStyle = grad;

        ctx.beginPath(); ctx.ellipse(0, -15, 16, 14, 0, 0, 7); ctx.fill();

        ctx.fillStyle = sp.belly;

        ctx.beginPath(); ctx.ellipse(0, -10, 9, 7.5, 0, 0, 7); ctx.fill();

        ctx.fillStyle = sp.accent;

        ctx.beginPath(); ctx.moveTo(-11, -26); ctx.lineTo(-14, -38); ctx.lineTo(-4, -30); ctx.closePath(); ctx.fill();

        ctx.beginPath(); ctx.moveTo(11, -26); ctx.lineTo(14, -38); ctx.lineTo(4, -30); ctx.closePath(); ctx.fill();

        ctx.fillStyle = '#24312b';

        ctx.beginPath(); ctx.arc(-5, -19, 2.1, 0, 7); ctx.fill();

        ctx.beginPath(); ctx.arc(5, -19, 2.1, 0, 7); ctx.fill();

        ctx.restore();

        drawSparkles();

      };


      const drawProp = (sheet: number, col: number, row: number, cx: number, baseY: number, w: number) => {

        const img = PROP_IMGS[sheet];

        if (!img || !img.complete || !img.naturalWidth) return false;

        ctx.drawImage(img, col * img.naturalWidth / 2, row * img.naturalHeight / 2,

          img.naturalWidth / 2, img.naturalHeight / 2, cx - w / 2, baseY - w, w, w);

        return true;

      };

      const drawTree = (x: number, y: number) => {


        {

          const zone = zoneAt(x, y); const v = pseudo(x, y, 8);

          const pick: [number, number, number] =

            zone === 'Frostpeak Village' || zone === 'Summit Gym Grounds' ? [0, 1, 1]

            : zone === 'Crystalford' ? [1, 0, 0]

            : zone === 'Dunehaven' ? [1, 1, 0]

            : zone === 'Coral Bay Town' || zone === 'Mirrorport' ? [0, 0, 1]

            : zone === 'Sunpetal Fields' ? (v > 0.5 ? [1, 0, 1] : [0, 0, 0])

            : zone === 'Cinder Hills' || zone === 'Emberfall Basin' ? [1, 1, 1]

            : zone === 'Whisperwood Forest' || zone === 'Verdant Hollow' ? (v > 0.45 ? [0, 1, 0] : [0, 0, 0])

            : v > 0.6 ? [0, 1, 0] : [0, 0, 0];

          const tw = TILE * (1.75 + pseudo(x, y, 3) * 0.45);

          shadow(x + 0.5, y + 0.94, tw * 0.3);

          if (drawProp(pick[0], pick[1], pick[2], sx(x + 0.5), sy(y + 0.98), tw)) return;

        }

        const wx = x + 0.5; const wy = y + 0.92;

        const X = sx(wx); const Y = sy(wy);

        const s = (TILE / 56) * (0.92 + pseudo(x, y, 3) * 0.3);

        shadow(wx + 0.18, wy, 27 * s);

        ctx.fillStyle = 'rgba(15,45,20,.30)';

        ctx.beginPath(); ctx.ellipse(sx(wx), sy(wy), 13 * s, 4.5 * s, 0, 0, 7); ctx.fill();

        ctx.fillStyle = '#7a5230';

        ctx.beginPath(); ctx.roundRect(X - 4 * s, Y - 24 * s, 8 * s, 24 * s, 3 * s); ctx.fill();

        ctx.fillStyle = 'rgba(0,0,0,.18)';

        ctx.fillRect(X + 1 * s, Y - 24 * s, 3 * s, 24 * s);

        if (pseudo(x, y, 8) > 0.55) {

          const tiers: [number, number, string][] = [[30, 26, '#2c6e35'], [24, 48, '#358544'], [17, 68, '#419c50']];

          for (const [w, top, col] of tiers) {

            ctx.fillStyle = col;

            ctx.beginPath();

            ctx.moveTo(X - w * s, Y - (top - 22) * s);

            ctx.lineTo(X, Y - (top + 16) * s);

            ctx.lineTo(X + w * s, Y - (top - 22) * s);

            ctx.quadraticCurveTo(X, Y - (top - 32) * s, X - w * s, Y - (top - 22) * s);

            ctx.fill();

          }

          ctx.fillStyle = 'rgba(255,255,255,.22)';

          ctx.beginPath(); ctx.ellipse(X - 7 * s, Y - 62 * s, 6 * s, 12 * s, 0.4, 0, 7); ctx.fill();

        } else {

          const blobs: [number, number, number, string][] = [

            [0, 52, 27, '#2f7a3d'], [-18, 40, 19, '#3d9950'], [18, 40, 19, '#358544'],

            [-8, 64, 17, '#4caf5c'], [10, 62, 15, '#57b96a'],

          ];

          for (const [ox, oy, r, col] of blobs) {

            ctx.fillStyle = col;

            ctx.beginPath(); ctx.arc(X + ox * s, Y - oy * s, r * s, 0, 7); ctx.fill();

          }

          ctx.fillStyle = 'rgba(255,255,255,.25)';

          ctx.beginPath(); ctx.ellipse(X - 11 * s, Y - 68 * s, 10 * s, 6 * s, -0.5, 0, 7); ctx.fill();

          if (pseudo(x, y, 7) > 0.66) {

            ctx.fillStyle = '#e4572e';

            [[-14, 46], [12, 54], [2, 38]].forEach(([ox, oy]) => {

              ctx.beginPath(); ctx.arc(X + ox * s, Y - oy * s, 3.4 * s, 0, 7); ctx.fill();

            });

          }

        }

      };

      const drawBuilding = (b: Building) => {


        /* painted building model (sprite sheet quadrant) by kind + town biome */

        {

          const zone = zoneAt(b.x + 2, b.y + 2);

          const pick: [number, number, number] =

            b.kind === 'heal' ? [0, 0, 0]

            : b.kind === 'lab' ? [3, 0, 0]

            : b.kind === 'gymRoute4' ? [3, 0, 1]

            : b.kind === 'gymRoute6' ? [3, 1, 0]

            : b.kind === 'gymRoute2' ? [2, 0, 1]

            : b.kind === 'gymRoute3' ? [3, 1, 1]

            : b.kind === 'gymRoute5' ? [1, 1, 0]

            : b.kind === 'gymRoute8' ? [1, 0, 1]

            : b.kind === 'gymRoute7' ? [2, 1, 1]

            : b.kind === 'gymRoute1' ? [3, 0, 0]

            : b.kind === 'shop' ? (zone === 'Mirrorport' || zone === 'Coral Bay Town' ? [2, 0, 1] : [0, 1, 0])

            : zone === 'Frostpeak Village' ? [1, 0, 0]

            : zone === 'Crystalford' ? [1, 1, 0]

            : zone === 'Dunehaven' ? [1, 0, 1]

            : zone === 'Coral Bay Town' || zone === 'Mirrorport' ? [1, 1, 1]

            : zone === 'Verdant Hollow' || zone === 'Whisperwood Forest' ? [2, 0, 0]

            : zone === 'Stormreach Town' ? [2, 1, 0]

            : zone === 'Sunpetal Fields' || zone === 'Pebblebrook Crossing' ? [2, 1, 1]

            : [0, 1, 1];

          const bImg = BUILDING_IMGS[pick[0]];

          if (bImg && bImg.complete && bImg.naturalWidth) {

            const bw = b.w * TILE * 1.14; const bh = bw * 0.94;

            const cxp = sx(b.x + b.w / 2); const baseY = sy(b.y + b.h) + TILE * 0.22;

            shadow(b.x + b.w / 2, b.y + b.h + 0.08, bw * 0.36);

            ctx.drawImage(bImg, pick[1] * bImg.naturalWidth / 2, pick[2] * bImg.naturalHeight / 2,

              bImg.naturalWidth / 2, bImg.naturalHeight / 2, cxp - bw / 2, baseY - bh, bw, bh);

            if (b.kind !== 'house') {

              ctx.font = `800 ${Math.max(12, TILE * 0.27)}px 'Baloo 2', Nunito, sans-serif`;

              const w = ctx.measureText(b.label).width + 26;

              const signY = baseY - bh + TILE * 0.32;

              ctx.fillStyle = 'rgba(255,250,240,.95)';

              ctx.beginPath(); ctx.roundRect(cxp - w / 2, signY - TILE * 0.24, w, TILE * 0.48, 9); ctx.fill();

              ctx.strokeStyle = b.roof; ctx.lineWidth = 3; ctx.stroke();

              ctx.fillStyle = '#1d2a33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

              ctx.fillText(b.label, cxp, signY + 1);

            }

            return;

          }

        }

        const x0 = b.x; const x1 = b.x + b.w; const yb = b.y + b.h;

        const wallH = TILE * 1.5; const roofH = TILE * 0.92;

        const dx = TILE * 0.52; const dy = -TILE * 0.4;

        const FL = { x: sx(x0), y: sy(yb) }; const FR = { x: sx(x1), y: sy(yb) };

        const BR = { x: FR.x + dx, y: FR.y + dy - TILE * YS * (b.h - 0.4) };

        const backY = sy(b.y + 0.4);

        const BRb = { x: FR.x + dx, y: backY + dy };

        void BR;

        /* long cast shadow to the lower-right (consistent sun from upper-left) */

        ctx.fillStyle = 'rgba(20,50,25,.22)';

        ctx.beginPath();

        ctx.moveTo(FL.x - TILE * 0.15, FL.y + TILE * 0.1);

        ctx.lineTo(FR.x + dx + TILE * 0.55, FL.y + dy + TILE * 0.42);

        ctx.lineTo(FR.x + dx + TILE * 0.75, FL.y + dy + TILE * 0.72);

        ctx.lineTo(FL.x + TILE * 0.35, FL.y + TILE * 0.42);

        ctx.closePath(); ctx.fill();

        shadow((x0 + x1) / 2 + 0.3, yb + 0.12, (x1 - x0) * TILE * 0.56);

        /* raised stone platform: top face + extruded front/side faces + steps */

        {

          const px0 = FL.x - TILE * 0.22; const px1 = FR.x + TILE * 0.22;

          const pTopY = FL.y - TILE * 0.06; const pBotY = FL.y + TILE * 0.3;

          ctx.fillStyle = '#9a8a72';

          ctx.beginPath();

          ctx.moveTo(px1, pTopY); ctx.lineTo(px1 + dx * 0.7, pTopY + dy * 0.7);

          ctx.lineTo(px1 + dx * 0.7, pBotY + dy * 0.7); ctx.lineTo(px1, pBotY);

          ctx.closePath(); ctx.fill();

          ctx.fillStyle = '#b8a888';

          ctx.fillRect(px0, pTopY, px1 - px0, pBotY - pTopY);

          ctx.fillStyle = '#d8c8a8';

          ctx.beginPath();

          ctx.moveTo(px0, pTopY); ctx.lineTo(px1, pTopY);

          ctx.lineTo(px1 + dx * 0.7, pTopY + dy * 0.7); ctx.lineTo(px0 + dx * 0.7, pTopY + dy * 0.7);

          ctx.closePath(); ctx.fill();

          ctx.strokeStyle = 'rgba(90,75,50,.45)'; ctx.lineWidth = 2;

          for (let i = 1; i < 5; i++) {

            const lx = px0 + (px1 - px0) * (i / 5);

            ctx.beginPath(); ctx.moveTo(lx, pTopY); ctx.lineTo(lx, pBotY); ctx.stroke();

          }

          ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(px0, pTopY, px1 - px0, 3);

          ctx.fillStyle = 'rgba(60,45,25,.35)'; ctx.fillRect(px0, pBotY - 4, px1 - px0, 4);

          /* door steps */

          const dcx = (FL.x + FR.x) / 2;

          ctx.fillStyle = '#c9b896';

          ctx.fillRect(dcx - TILE * 0.62, FL.y + TILE * 0.3, TILE * 1.24, TILE * 0.13);

          ctx.fillStyle = '#e2d4b4';

          ctx.fillRect(dcx - TILE * 0.52, FL.y + TILE * 0.18, TILE * 1.04, TILE * 0.13);

          ctx.fillStyle = 'rgba(255,255,255,.5)';

          ctx.fillRect(dcx - TILE * 0.52, FL.y + TILE * 0.18, TILE * 1.04, 2.5);

        }

        /* side wall */

        ctx.fillStyle = '#e3d5bd';

        ctx.beginPath();

        ctx.moveTo(FR.x, FR.y); ctx.lineTo(BRb.x, BRb.y + (FR.y - backY) * 0 + (sy(yb) - backY) * 0 + (FR.y - sy(yb)));

        ctx.lineTo(BRb.x, BRb.y); ctx.lineTo(FR.x, FR.y - wallH);

        ctx.closePath();

        /* simpler side wall polygon */

        ctx.beginPath();

        ctx.moveTo(FR.x, FR.y);

        ctx.lineTo(FR.x + dx, FR.y + dy);

        ctx.lineTo(FR.x + dx, FR.y + dy - wallH);

        ctx.lineTo(FR.x, FR.y - wallH);

        ctx.closePath(); ctx.fill();

        ctx.fillStyle = 'rgba(0,0,0,.10)';

        ctx.beginPath();

        ctx.moveTo(FR.x, FR.y); ctx.lineTo(FR.x + dx, FR.y + dy);

        ctx.lineTo(FR.x + dx, FR.y + dy - wallH); ctx.lineTo(FR.x, FR.y - wallH);

        ctx.closePath(); ctx.fill();

        /* side windows */

        ctx.fillStyle = '#bfe6f5';

        for (let i = 0; i < 2; i++) {

          const wxp = FR.x + dx * (0.28 + i * 0.42);

          const wyp = FR.y + dy * (0.28 + i * 0.42) - wallH * 0.62;

          ctx.beginPath();

          ctx.moveTo(wxp, wyp); ctx.lineTo(wxp + dx * 0.3, wyp + dy * 0.3);

          ctx.lineTo(wxp + dx * 0.3, wyp + dy * 0.3 + TILE * 0.42);

          ctx.lineTo(wxp, wyp + TILE * 0.42);

          ctx.closePath(); ctx.fill();

          ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2; ctx.stroke();

        }

        /* front wall */

        const wallGrad = ctx.createLinearGradient(FL.x, 0, FR.x, 0);

        wallGrad.addColorStop(0, b.wall); wallGrad.addColorStop(1, '#e8dcc4');

        ctx.fillStyle = wallGrad;

        ctx.fillRect(FL.x, FL.y - wallH, FR.x - FL.x, wallH);

        ctx.fillStyle = 'rgba(0,0,0,.14)';

        ctx.fillRect(FL.x, FL.y - TILE * 0.16, FR.x - FL.x, TILE * 0.16);

        ctx.fillStyle = b.roof;

        ctx.fillRect(FL.x, FL.y - wallH, FR.x - FL.x, TILE * 0.13);

        /* eaves shadow cast down the front wall + corner AO */

        {

          const eg = ctx.createLinearGradient(0, FL.y - wallH + TILE * 0.13, 0, FL.y - wallH + TILE * 0.55);

          eg.addColorStop(0, 'rgba(40,30,20,.38)'); eg.addColorStop(1, 'rgba(40,30,20,0)');

          ctx.fillStyle = eg;

          ctx.fillRect(FL.x, FL.y - wallH + TILE * 0.13, FR.x - FL.x, TILE * 0.42);

          ctx.fillStyle = 'rgba(40,30,20,.18)';

          ctx.fillRect(FR.x - TILE * 0.14, FL.y - wallH, TILE * 0.14, wallH);

          ctx.fillStyle = 'rgba(255,255,255,.35)';

          ctx.fillRect(FL.x, FL.y - wallH, 3, wallH);

        }

        /* front windows + flower boxes */

        const doorCx = (FL.x + FR.x) / 2;

        for (const off of [-1.55, 1.55]) {

          const wxp = doorCx + off * TILE - TILE * 0.34;

          const wyp = FL.y - wallH * 0.78;

          ctx.fillStyle = '#a8dcf7';

          ctx.beginPath(); ctx.roundRect(wxp, wyp, TILE * 0.68, TILE * 0.62, 5); ctx.fill();

          ctx.fillStyle = 'rgba(255,255,255,.65)';

          ctx.beginPath();

          ctx.moveTo(wxp + 5, wyp + TILE * 0.55); ctx.lineTo(wxp + TILE * 0.36, wyp + 5);

          ctx.lineTo(wxp + TILE * 0.52, wyp + 5); ctx.lineTo(wxp + TILE * 0.2, wyp + TILE * 0.55);

          ctx.closePath(); ctx.fill();

          ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 3;

          ctx.beginPath(); ctx.roundRect(wxp, wyp, TILE * 0.68, TILE * 0.62, 5); ctx.stroke();

          ctx.beginPath(); ctx.moveTo(wxp + TILE * 0.34, wyp); ctx.lineTo(wxp + TILE * 0.34, wyp + TILE * 0.62); ctx.stroke();

          ctx.fillStyle = '#8a5a34';

          ctx.fillRect(wxp - 3, wyp + TILE * 0.64, TILE * 0.68 + 6, TILE * 0.13);

          const cols = ['#f29bb4', '#e4572e', '#f2b33d'];

          for (let i = 0; i < 4; i++) {

            ctx.fillStyle = cols[i % 3];

            ctx.beginPath(); ctx.arc(wxp + 8 + i * TILE * 0.17, wyp + TILE * 0.63, 4.2, 0, 7); ctx.fill();

          }

        }

        /* door (recessed dark frame first) */

        const doorW = TILE * 0.78; const doorH = TILE * 1.12;

        ctx.fillStyle = 'rgba(35,25,18,.85)';

        ctx.beginPath();

        ctx.moveTo(doorCx - doorW / 2 - 6, FL.y);

        ctx.lineTo(doorCx - doorW / 2 - 6, FL.y - doorH + doorW / 2);

        ctx.arc(doorCx, FL.y - doorH + doorW / 2, doorW / 2 + 6, Math.PI, 0);

        ctx.lineTo(doorCx + doorW / 2 + 6, FL.y);

        ctx.closePath(); ctx.fill();

        ctx.fillStyle = b.kind === 'heal' ? '#14665a' : b.kind === 'shop' ? '#1668b8' : b.kind === 'gymRoute4' ? '#2e3f8f' : b.kind === 'gymRoute6' ? '#c93a12' : '#7a5fa8';

        ctx.beginPath();

        ctx.moveTo(doorCx - doorW / 2, FL.y);

        ctx.lineTo(doorCx - doorW / 2, FL.y - doorH + doorW / 2);

        ctx.arc(doorCx, FL.y - doorH + doorW / 2, doorW / 2, Math.PI, 0);

        ctx.lineTo(doorCx + doorW / 2, FL.y);

        ctx.closePath(); ctx.fill();

        ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2.5; ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,.28)';

        ctx.fillRect(doorCx - doorW / 2 + 5, FL.y - doorH + doorW / 2, 6, doorH - doorW / 2 - 6);

        ctx.fillStyle = '#f2b33d';

        ctx.beginPath(); ctx.arc(doorCx + doorW / 2 - 10, FL.y - doorH * 0.45, 4, 0, 7); ctx.fill();

        if (b.kind === 'heal') {

          ctx.fillStyle = '#fff';

          ctx.fillRect(doorCx - 3.5, FL.y - doorH + 12, 7, 20);

          ctx.fillRect(doorCx - 10, FL.y - doorH + 18.5, 20, 7);

        }

        /* shop awning */

        if (b.kind === 'shop') {

          for (let i = 0; i < 6; i++) {

            ctx.fillStyle = i % 2 ? '#fff' : '#1668b8';

            const ax = FL.x + (FR.x - FL.x) * (i / 6);

            const aw = (FR.x - FL.x) / 6;

            ctx.beginPath();

            ctx.moveTo(ax, FL.y - wallH + TILE * 0.13);

            ctx.lineTo(ax + aw, FL.y - wallH + TILE * 0.13);

            ctx.lineTo(ax + aw - 4, FL.y - wallH + TILE * 0.42);

            ctx.lineTo(ax + 4, FL.y - wallH + TILE * 0.42);

            ctx.closePath(); ctx.fill();

          }

        }

        /* roof: front slope + side slope + ridge */

        const eaveY = FL.y - wallH;

        const ridgeL = { x: FL.x - TILE * 0.18 + dx * 0.5, y: eaveY - roofH };

        const ridgeR = { x: FR.x + TILE * 0.18 + dx * 0.5, y: eaveY - roofH };

        const eaveL = { x: FL.x - TILE * 0.22, y: eaveY + TILE * 0.05 };

        const eaveR = { x: FR.x + TILE * 0.22, y: eaveY + TILE * 0.05 };

        const backEaveR = { x: eaveR.x + dx, y: eaveR.y + dy };

        ctx.fillStyle = b.roof;

        ctx.beginPath();

        ctx.moveTo(eaveR.x, eaveR.y); ctx.lineTo(backEaveR.x, backEaveR.y);

        ctx.lineTo(ridgeR.x + dx * 0.5, ridgeR.y + dy * 0.5); ctx.lineTo(ridgeR.x, ridgeR.y);

        ctx.closePath(); ctx.fill();

        ctx.fillStyle = 'rgba(0,0,0,.22)';

        ctx.beginPath();

        ctx.moveTo(eaveR.x, eaveR.y); ctx.lineTo(backEaveR.x, backEaveR.y);

        ctx.lineTo(ridgeR.x + dx * 0.5, ridgeR.y + dy * 0.5); ctx.lineTo(ridgeR.x, ridgeR.y);

        ctx.closePath(); ctx.fill();

        const roofGrad = ctx.createLinearGradient(0, ridgeL.y, 0, eaveY);

        roofGrad.addColorStop(0, b.roof); roofGrad.addColorStop(1, 'rgba(0,0,0,.28)');

        ctx.fillStyle = b.roof;

        ctx.beginPath();

        ctx.moveTo(eaveL.x, eaveL.y); ctx.lineTo(eaveR.x, eaveR.y);

        ctx.lineTo(ridgeR.x, ridgeR.y); ctx.lineTo(ridgeL.x, ridgeL.y);

        ctx.closePath(); ctx.fill();

        ctx.fillStyle = roofGrad;

        ctx.beginPath();

        ctx.moveTo(eaveL.x, eaveL.y); ctx.lineTo(eaveR.x, eaveR.y);

        ctx.lineTo(ridgeR.x, ridgeR.y); ctx.lineTo(ridgeL.x, ridgeL.y);

        ctx.closePath(); ctx.fill();

        ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;

        for (let i = 1; i <= 3; i++) {

          const f = i / 4;

          ctx.beginPath();

          ctx.moveTo(eaveL.x + (ridgeL.x - eaveL.x) * f, eaveL.y + (ridgeL.y - eaveL.y) * f);

          ctx.lineTo(eaveR.x + (ridgeR.x - eaveR.x) * f, eaveR.y + (ridgeR.y - eaveR.y) * f);

          ctx.stroke();

        }

        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 4; ctx.lineCap = 'round';

        ctx.beginPath(); ctx.moveTo(ridgeL.x, ridgeL.y); ctx.lineTo(ridgeR.x, ridgeR.y); ctx.stroke();

        /* chimney */

        if (b.kind === 'lab' || b.kind === 'gymRoute4' || b.kind === 'gymRoute6') {

          const chx = ridgeR.x - TILE * 0.9;

          ctx.fillStyle = '#b08968';

          ctx.fillRect(chx, ridgeR.y - TILE * 0.42, TILE * 0.3, TILE * 0.48);

          ctx.fillStyle = '#8a6238';

          ctx.fillRect(chx - 3, ridgeR.y - TILE * 0.48, TILE * 0.3 + 6, TILE * 0.1);

          ctx.fillStyle = 'rgba(255,255,255,.75)';

          for (let i = 0; i < 3; i++) {

            const pu = (t * 0.35 + i / 3) % 1;

            ctx.beginPath();

            ctx.arc(chx + TILE * 0.15 + pu * 14, ridgeR.y - TILE * 0.55 - pu * TILE * 0.7, 5 + pu * 8, 0, 7);

            ctx.fill();

          }

        }

        /* sign board */

        ctx.font = `800 ${Math.max(12, TILE * 0.27)}px 'Baloo 2', Nunito, sans-serif`;

        const label = b.label;

        const w = ctx.measureText(label).width + 26;

        const signY = eaveY - roofH * 0.32;

        ctx.fillStyle = '#fffaf0';

        ctx.beginPath(); ctx.roundRect(doorCx - w / 2, signY - TILE * 0.24, w, TILE * 0.48, 9); ctx.fill();

        ctx.strokeStyle = b.roof; ctx.lineWidth = 3; ctx.stroke();

        if (b.kind === 'heal') {

          ctx.fillStyle = '#d92c1a';

          const cxp = doorCx - w / 2 + 15;

          ctx.fillRect(cxp - 2.5, signY - 8, 5, 16); ctx.fillRect(cxp - 8, signY - 2.5, 16, 5);

        }

        ctx.fillStyle = '#1d2a33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

        ctx.fillText(label, doorCx + (b.kind === 'heal' ? 8 : 0), signY + 1);

      };


      for (let y = y0; y <= y1; y++) {

        for (let x = x0; x <= x1; x++) {

          const tile = tileAt(x, y);

          if (tile === 'T') objs.push({ depth: y + 0.92, draw: () => drawTree(x, y) });

          if (tile === 'R') {

            objs.push({

              depth: y + 0.9,

              draw: () => {

                const X = sx(x + 0.5); const Y = sy(y + 0.9); const s = (TILE / 56) * (0.9 + pseudo(x, y, 4) * 0.35);

                shadow(x + 0.5, y + 0.92, 22 * s);

                if (drawProp(3, zoneAt(x, y) === 'Crystalford' ? 1 : 0, 0, sx(x + 0.5), sy(y + 0.98), TILE * 1.5)) return;

                ctx.fillStyle = '#8d949c';

                ctx.beginPath();

                ctx.moveTo(X - 24 * s, Y); ctx.lineTo(X - 16 * s, Y - 24 * s); ctx.lineTo(X - 2 * s, Y - 34 * s);

                ctx.lineTo(X + 15 * s, Y - 27 * s); ctx.lineTo(X + 24 * s, Y); ctx.closePath(); ctx.fill();

                ctx.fillStyle = '#aeb6be';

                ctx.beginPath();

                ctx.moveTo(X - 16 * s, Y - 24 * s); ctx.lineTo(X - 2 * s, Y - 34 * s);

                ctx.lineTo(X + 4 * s, Y - 12 * s); ctx.lineTo(X - 8 * s, Y - 8 * s); ctx.closePath(); ctx.fill();

                ctx.fillStyle = 'rgba(0,0,0,.18)';

                ctx.beginPath();

                ctx.moveTo(X + 15 * s, Y - 27 * s); ctx.lineTo(X + 24 * s, Y); ctx.lineTo(X + 6 * s, Y);

                ctx.lineTo(X + 4 * s, Y - 12 * s); ctx.closePath(); ctx.fill();

              },

            });

          }

          if (tile === 'M') {

            objs.push({

              depth: y + 0.95,

              draw: () => {

                const X = sx(x + 0.5); const Y = sy(y + 0.95); const s = (TILE / 56) * (1.05 + pseudo(x, y, 6) * 0.3);

                shadow(x + 0.68, y + 0.97, 34 * s);

                /* extruded cliff base face */

                ctx.fillStyle = '#5c6773';

                ctx.beginPath();

                ctx.moveTo(X - 34 * s, Y); ctx.lineTo(X + 34 * s, Y);

                ctx.lineTo(X + 38 * s, Y + 9 * s); ctx.lineTo(X - 30 * s, Y + 9 * s);

                ctx.closePath(); ctx.fill();

                ctx.fillStyle = 'rgba(255,255,255,.25)';

                ctx.fillRect(X - 34 * s, Y, 68 * s, 2.5 * s);

                ctx.fillStyle = '#7c8794';

                ctx.beginPath();

                ctx.moveTo(X - 34 * s, Y); ctx.lineTo(X, Y - 72 * s); ctx.lineTo(X + 34 * s, Y); ctx.closePath(); ctx.fill();

                ctx.fillStyle = 'rgba(0,0,0,.20)';

                ctx.beginPath();

                ctx.moveTo(X, Y - 72 * s); ctx.lineTo(X + 34 * s, Y); ctx.lineTo(X + 6 * s, Y); ctx.closePath(); ctx.fill();

                ctx.fillStyle = '#ffffff';

                ctx.beginPath();

                ctx.moveTo(X - 11 * s, Y - 49 * s); ctx.lineTo(X, Y - 72 * s); ctx.lineTo(X + 11 * s, Y - 49 * s);

                ctx.lineTo(X + 4 * s, Y - 54 * s); ctx.lineTo(X, Y - 47 * s); ctx.lineTo(X - 5 * s, Y - 55 * s);

                ctx.closePath(); ctx.fill();

              },

            });

          }

          if (tile === '#') {

            objs.push({

              depth: y + 0.8,

              draw: () => {

                const X = sx(x); const Y = sy(y + 0.8); const s = TILE / 56;

                shadow(x + 0.5, y + 0.82, 24 * s);

                if (drawProp(2, 0, 1, sx(x + 0.5), sy(y + 0.9), TILE * 1.12)) return;

                ctx.fillStyle = '#a97c50';

                ctx.fillRect(X, Y - 26 * s, TILE, 6 * s);

                ctx.fillRect(X, Y - 14 * s, TILE, 6 * s);

                ctx.fillStyle = '#c99a5e';

                for (const ox of [6, 26, 46]) {

                  ctx.beginPath(); ctx.roundRect(X + ox * s - 4 * s, Y - 36 * s, 8 * s, 36 * s, 3 * s); ctx.fill();

                  ctx.fillStyle = '#8a6238'; ctx.fillRect(X + ox * s - 4 * s, Y - 36 * s, 8 * s, 4 * s);

                  ctx.fillStyle = '#c99a5e';

                }

              },

            });

          }

          if (tile === 'S') {

            objs.push({

              depth: y + 0.85,

              draw: () => {

                const X = sx(x + 0.5); const Y = sy(y + 0.85); const s = TILE / 56;

                shadow(x + 0.5, y + 0.87, 14 * s);

                if (drawProp(2, 1, 0, sx(x + 0.5), sy(y + 0.95), TILE * 1.05)) return;

                ctx.fillStyle = '#8a6238'; ctx.fillRect(X - 3 * s, Y - 30 * s, 6 * s, 30 * s);

                ctx.fillStyle = '#c99a5e';

                ctx.beginPath(); ctx.roundRect(X - 19 * s, Y - 52 * s, 38 * s, 24 * s, 4 * s); ctx.fill();

                ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 2.4 * s; ctx.stroke();

                ctx.fillStyle = '#6f4e28';

                ctx.fillRect(X - 13 * s, Y - 45 * s, 26 * s, 3.4 * s);

                ctx.fillRect(X - 13 * s, Y - 38 * s, 18 * s, 3.4 * s);

              },

            });

          }

        }

      }

      for (const b of BUILDINGS) {

        if (visible(b.x + b.w / 2, b.y + b.h / 2, 8)) objs.push({ depth: b.y + b.h, draw: () => drawBuilding(b) });

      }

      for (const [lx, ly] of LAMPS) {

        if (!visible(lx, ly)) continue;

        objs.push({

          depth: ly + 0.9,

          draw: () => {

            const X = sx(lx + 0.5); const Y = sy(ly + 0.9); const s = TILE / 56;

            shadow(lx + 0.5, ly + 0.92, 11 * s);

            if (drawProp(2, 0, 0, sx(lx + 0.5), sy(ly + 0.95), TILE * 1.35)) return;

            ctx.strokeStyle = '#2c3a44'; ctx.lineWidth = 4.5 * s; ctx.lineCap = 'round';

            ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X, Y - 52 * s); ctx.stroke();

            ctx.fillStyle = '#2c3a44';

            ctx.beginPath(); ctx.roundRect(X - 7 * s, Y - 4 * s, 14 * s, 5 * s, 2 * s); ctx.fill();

            const glow = ctx.createRadialGradient(X, Y - 58 * s, 2, X, Y - 58 * s, 22 * s);

            glow.addColorStop(0, 'rgba(255,224,130,.85)'); glow.addColorStop(1, 'rgba(255,224,130,0)');

            ctx.fillStyle = glow;

            ctx.beginPath(); ctx.arc(X, Y - 58 * s, 22 * s, 0, 7); ctx.fill();

            ctx.fillStyle = '#ffe082';

            ctx.beginPath(); ctx.arc(X, Y - 58 * s, 7 * s, 0, 7); ctx.fill();

            ctx.strokeStyle = '#2c3a44'; ctx.lineWidth = 2.4 * s; ctx.stroke();

            ctx.fillStyle = '#2c3a44';

            ctx.beginPath();

            ctx.moveTo(X - 9 * s, Y - 64 * s); ctx.lineTo(X, Y - 73 * s); ctx.lineTo(X + 9 * s, Y - 64 * s);

            ctx.closePath(); ctx.fill();

          },

        });

      }

      for (const [fx, fy] of FLOWERBEDS) {

        if (!visible(fx, fy)) continue;

        objs.push({

          depth: fy + 0.75,

          draw: () => {

            if (drawProp(3, 0, 1, sx(fx + 0.5), sy(fy + 0.85), TILE * 1.45)) return;

            const X = sx(fx + 0.5); const Y = sy(fy + 0.72); const s = TILE / 56;

            ctx.fillStyle = '#6f4e28';

            ctx.beginPath(); ctx.ellipse(X, Y, 30 * s, 11 * s, 0, 0, 7); ctx.fill();

            ctx.fillStyle = '#8a6238';

            ctx.beginPath(); ctx.ellipse(X, Y - 3 * s, 28 * s, 9.5 * s, 0, 0, 7); ctx.fill();

            const cols = ['#f29bb4', '#e4572e', '#f2b33d', '#ffffff', '#b388eb'];

            for (let i = 0; i < 9; i++) {

              const ox = -24 + i * 6 + pseudo(fx, fy, i) * 4;

              const oy = -6 - pseudo(fy, fx, i) * 7;

              ctx.strokeStyle = '#3d7a34'; ctx.lineWidth = 2 * s;

              ctx.beginPath(); ctx.moveTo(X + ox * s, Y - 2 * s); ctx.lineTo(X + ox * s, Y + oy * s); ctx.stroke();

              ctx.fillStyle = cols[i % cols.length];

              for (let p = 0; p < 4; p++) {

                ctx.beginPath();

                ctx.arc(X + ox * s + Math.cos(p * 1.57) * 3.4 * s, Y + oy * s + Math.sin(p * 1.57) * 3.4 * s, 3 * s, 0, 7);

                ctx.fill();

              }

              ctx.fillStyle = '#f2b33d';

              ctx.beginPath(); ctx.arc(X + ox * s, Y + oy * s, 2.1 * s, 0, 7); ctx.fill();

            }

          },

        });

      }

      /* fountain */

      if (visible(FOUNTAIN.x, FOUNTAIN.y)) objs.push({

        depth: FOUNTAIN.y + 0.55,

        draw: () => {

          const X = sx(FOUNTAIN.x); const Y = sy(FOUNTAIN.y + 0.3); const s = TILE / 56;

          shadow(FOUNTAIN.x, FOUNTAIN.y + 0.42, 34 * s);

          if (drawProp(2, 1, 1, sx(FOUNTAIN.x), sy(FOUNTAIN.y + 0.55), TILE * 2.6)) return;

          ctx.fillStyle = '#cfd8dc';

          ctx.beginPath(); ctx.ellipse(X, Y, 34 * s, 13 * s, 0, 0, 7); ctx.fill();

          ctx.fillStyle = '#90a4ae';

          ctx.beginPath(); ctx.ellipse(X, Y - 5 * s, 34 * s, 13 * s, 0, 0, 7); ctx.fill();

          ctx.fillStyle = '#4aa8d9';

          ctx.beginPath(); ctx.ellipse(X, Y - 6 * s, 29 * s, 10.5 * s, 0, 0, 7); ctx.fill();

          ctx.fillStyle = 'rgba(255,255,255,.55)';

          ctx.beginPath(); ctx.ellipse(X - 9 * s, Y - 8 * s, 11 * s, 3.4 * s, -0.2, 0, 7); ctx.fill();

          ctx.fillStyle = '#b0bec5';

          ctx.beginPath(); ctx.roundRect(X - 4.5 * s, Y - 34 * s, 9 * s, 28 * s, 3 * s); ctx.fill();

          ctx.beginPath(); ctx.ellipse(X, Y - 34 * s, 15 * s, 5.5 * s, 0, 0, 7); ctx.fill();

          ctx.fillStyle = '#4aa8d9';

          ctx.beginPath(); ctx.ellipse(X, Y - 35.5 * s, 12 * s, 4.2 * s, 0, 0, 7); ctx.fill();

          ctx.strokeStyle = 'rgba(190,235,255,.9)'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';

          for (const dirn of [-1, 1]) {

            const wob = Math.sin(t * 5 + dirn) * 2 * s;

            ctx.beginPath();

            ctx.moveTo(X, Y - 44 * s);

            ctx.quadraticCurveTo(X + dirn * 15 * s, Y - 46 * s + wob, X + dirn * 24 * s, Y - 12 * s);

            ctx.stroke();

          }

          ctx.fillStyle = '#e1f5fe';

          ctx.beginPath(); ctx.arc(X, Y - 46 * s, 4.4 * s, 0, 7); ctx.fill();

        },

      });

      /* legendary shrines: stone altar, pillars, glowing runes, particle aura */

      for (const shrine of [...SHRINES, { speciesId: 'portal', ...PORTAL_SHRINE }]) {

        if (!visible(shrine.x, shrine.y, 4)) continue;

        objs.push({

          depth: shrine.y + 0.45,

          draw: () => {

            const sealed = !!(shrine as any).dormant;

            const archonLocked = !!(shrine as any).requiresArchon && !stateRef.current.flags.archon_defeated;

            const dormant = sealed || archonLocked || !!stateRef.current.flags[`legend_caught_${shrine.speciesId}`];

            const discovered = !!stateRef.current.flags[`shrine_discovered_${shrine.speciesId}`];

            const X = sx(shrine.x); const Y = sy(shrine.y + 0.45); const s = TILE / 56;

            const glowColor = dormant ? '#8d949c' : shrine.color;

            shadow(shrine.x, shrine.y + 0.5, 52 * s);

            /* rune circle on the ground */

            ctx.save();

            ctx.translate(X, Y); ctx.scale(1, YS);

            ctx.strokeStyle = glowColor;

            ctx.globalAlpha = dormant ? 0.25 : 0.55 + Math.sin(t * 2.4 + shrine.x) * 0.25;

            ctx.lineWidth = 3 * s;

            ctx.beginPath(); ctx.arc(0, 0, 52 * s, 0, 7); ctx.stroke();

            ctx.lineWidth = 2 * s;

            ctx.beginPath(); ctx.arc(0, 0, 42 * s, t * 0.5, t * 0.5 + 4.2); ctx.stroke();

            for (let i = 0; i < 8; i++) {

              const ang = (i / 8) * Math.PI * 2 + t * 0.35;

              ctx.fillStyle = glowColor;

              ctx.beginPath();

              ctx.arc(Math.cos(ang) * 47 * s, Math.sin(ang) * 47 * s, 3.2 * s, 0, 7);

              ctx.fill();

            }

            ctx.restore();

            ctx.globalAlpha = 1;

            /* stepped platform */

            ctx.fillStyle = '#9a8a72';

            ctx.beginPath(); ctx.ellipse(X, Y, 46 * s, 15 * s, 0, 0, 7); ctx.fill();

            ctx.fillStyle = '#b8a888';

            ctx.beginPath(); ctx.ellipse(X, Y - 6 * s, 40 * s, 13 * s, 0, 0, 7); ctx.fill();

            ctx.fillStyle = '#d8c8a8';

            ctx.beginPath(); ctx.ellipse(X, Y - 11 * s, 33 * s, 10.5 * s, 0, 0, 7); ctx.fill();

            /* pillars */

            for (const side of [-1, 1]) {

              const pxp = X + side * 34 * s;

              const pyp = Y - 14 * s;

              ctx.fillStyle = '#a89a80';

              ctx.beginPath(); ctx.roundRect(pxp - 6 * s, pyp - 58 * s, 12 * s, 58 * s, 3 * s); ctx.fill();

              ctx.fillStyle = 'rgba(0,0,0,.18)';

              ctx.fillRect(pxp + 2 * s, pyp - 58 * s, 4 * s, 58 * s);

              ctx.fillStyle = '#c9b896';

              ctx.fillRect(pxp - 9 * s, pyp - 64 * s, 18 * s, 7 * s);

              ctx.fillRect(pxp - 9 * s, pyp - 5 * s, 18 * s, 6 * s);

              if (!dormant) {

                ctx.fillStyle = glowColor;

                ctx.globalAlpha = 0.75 + Math.sin(t * 3 + side) * 0.25;

                ctx.beginPath(); ctx.arc(pxp, pyp - 70 * s, 5 * s, 0, 7); ctx.fill();

                ctx.globalAlpha = 1;

              }

            }

            /* altar stone with glowing rune */

            ctx.fillStyle = '#8d7f68';

            ctx.beginPath();

            ctx.moveTo(X - 17 * s, Y - 10 * s); ctx.lineTo(X - 12 * s, Y - 42 * s);

            ctx.lineTo(X + 12 * s, Y - 42 * s); ctx.lineTo(X + 17 * s, Y - 10 * s);

            ctx.closePath(); ctx.fill();

            ctx.fillStyle = '#a89a80';

            ctx.beginPath(); ctx.ellipse(X, Y - 42 * s, 15 * s, 5 * s, 0, 0, 7); ctx.fill();

            ctx.strokeStyle = glowColor;

            ctx.globalAlpha = dormant ? 0.3 : 0.8 + Math.sin(t * 2.8 + shrine.y) * 0.2;

            ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';

            ctx.beginPath();

            ctx.moveTo(X, Y - 36 * s); ctx.lineTo(X + 6 * s, Y - 27 * s);

            ctx.lineTo(X, Y - 18 * s); ctx.lineTo(X - 6 * s, Y - 27 * s);

            ctx.closePath(); ctx.stroke();

            ctx.beginPath(); ctx.arc(X, Y - 27 * s, 2.4 * s, 0, 7); ctx.stroke();

            ctx.globalAlpha = 1;

            /* floating crystal + rising particles */

            if (!dormant) {

              const bobY = Math.sin(t * 1.8 + shrine.x) * 4 * s;

              const aura = ctx.createRadialGradient(X, Y - 62 * s + bobY, 2, X, Y - 62 * s + bobY, 30 * s);

              aura.addColorStop(0, glowColor + 'aa'); aura.addColorStop(1, 'rgba(255,255,255,0)');

              ctx.fillStyle = aura;

              ctx.beginPath(); ctx.arc(X, Y - 62 * s + bobY, 30 * s, 0, 7); ctx.fill();

              ctx.fillStyle = glowColor;

              ctx.beginPath();

              ctx.moveTo(X, Y - 78 * s + bobY); ctx.lineTo(X + 8 * s, Y - 62 * s + bobY);

              ctx.lineTo(X, Y - 46 * s + bobY); ctx.lineTo(X - 8 * s, Y - 62 * s + bobY);

              ctx.closePath(); ctx.fill();

              ctx.fillStyle = 'rgba(255,255,255,.85)';

              ctx.beginPath();

              ctx.moveTo(X, Y - 78 * s + bobY); ctx.lineTo(X + 4 * s, Y - 62 * s + bobY);

              ctx.lineTo(X, Y - 52 * s + bobY); ctx.lineTo(X - 4 * s, Y - 62 * s + bobY);

              ctx.closePath(); ctx.fill();

              ctx.fillStyle = glowColor;

              for (let i = 0; i < 7; i++) {

                const pu = (t * 0.22 + i / 7 + shrine.x * 0.13) % 1;

                const pxp = X + Math.sin(i * 2.4 + t * 1.3) * 30 * s;

                const pyp = Y - 12 * s - pu * 74 * s;

                ctx.globalAlpha = (1 - pu) * 0.9;

                ctx.beginPath(); ctx.arc(pxp, pyp, (3.4 - pu * 1.8) * s, 0, 7); ctx.fill();

              }

              ctx.globalAlpha = 1;

            }

            if (Math.hypot(shrine.x - pos.x, shrine.y - pos.y) < 7.5) {

              nameplate(shrine.x, shrine.y + 0.45, TILE * 1.85,

                sealed ? 'Sealed Ancient Shrine'

                  : archonLocked ? 'Citadarch Shrine · sealed'

                  : dormant ? `${(SPECIES[shrine.speciesId]?.name || 'Ancient')} Shrine · dormant`

                  : discovered ? `Shrine of ${(SPECIES[shrine.speciesId]?.name || 'Ancient')}` : 'Ancient Shrine',

                null, dormant ? '#b8c4cc' : '#ffd54d');

            }

          },

        });

      }

      /* NPCs, wanderers, player */

      NPCS.forEach((npc, i) => {

        if (!visible(npc.x, npc.y)) return;

        objs.push({

          depth: npc.y + 0.35,

          draw: () => {

            const h = drawPerson(npc.x, npc.y + 0.35, npc.color, npc.hair, 0, 1, false, false, i * 1.7);

            nameplate(npc.x, npc.y + 0.35, h + TILE * 0.18, npc.name, null, npc.kind === 'trainer' ? '#ff9d8a' : '#ffe082');

            if (npc.kind === 'trainer' && !stateRef.current.flags[`trainer_${npc.id}`]) {

              const X = sx(npc.x) + TILE * 0.42;

              const Y = sy(npc.y + 0.35) - h - TILE * 0.32 + Math.sin(t * 3.4) * 3;

              ctx.fillStyle = '#fff';

              ctx.beginPath(); ctx.arc(X, Y, 11, 0, 7); ctx.fill();

              ctx.strokeStyle = '#1d2a33'; ctx.lineWidth = 2; ctx.stroke();

              ctx.fillStyle = '#e63b2e';

              ctx.font = "800 16px 'Baloo 2', sans-serif";

              ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

              ctx.fillText('!', X, Y + 1);

            }

          },

        });

      });

      wanderersRef.current.forEach((w, i) => {

        if (!visible(w.x, w.y, 4)) return;

        if (w.companion) {

          objs.push({ depth: w.cy + 0.3, draw: () => drawCompanion(w.cx, w.cy + 0.3, w.companion!) });

        }

        objs.push({

          depth: w.y + 0.35,

          draw: () => {

            const h = drawPerson(w.x, w.y + 0.35, w.color, w.hair, w.faceX, w.faceY, w.moving, false, i * 2.3);

            nameplate(w.x, w.y + 0.35, h + TILE * 0.18, w.name, w.level, '#bfe6ff');

          },

        });

      });

      /* wild monsters roaming the tall grass: rare evolved/final roamers

         are only present on some visits; walking into any roamer battles

         it, then it hides for a while so it can't re-trigger at once */

      for (let i = 0; i < WILD_ROAMERS.length; i++) {

        const roamer = WILD_ROAMERS[i];

        if (!roamerPresenceRef.current.has(i)) continue;

        if (Date.now() < (roamerHiddenRef.current.get(i) || 0)) continue;

        const rx = roamer.x + Math.sin(t * 0.32 + roamer.phase) * roamer.r;

        const ry = roamer.y + Math.cos(t * 0.23 + roamer.phase * 1.7) * roamer.r * 0.45;

        if (isTownTile(rx, ry)) continue;

        if (moving && !frozen() && Math.hypot(rx - pos.x, ry - pos.y) < 0.75) {

          roamerHiddenRef.current.set(i, Date.now() + 90000);

          /* The roamer's shiny roll (from spawn) carries into battle. */

          startEncounter(roamer.speciesId, roamer.level, roamer.tier, zoneAt(rx, ry), !!roamer.shiny);

          return;

        }

        if (!visible(rx, ry, 3)) continue;

        const rare = roamer.tier !== 'base' || !!roamer.shiny;

        objs.push({

          depth: ry + 0.3,

          draw: () => {

            drawCompanion(rx, ry + 0.3, roamer.speciesId, rare ? 1.12 : 1.05, roamer.tier, !!roamer.shiny);

            /* rare/shiny spawns always show name/level so they can be spotted */

            if (rare || Math.hypot(rx - pos.x, ry - pos.y) < 6.5) {

              const plateH = TILE * 1.32 * ((SPECIES[roamer.speciesId]?.scale ?? 1) ?? 1);

              nameplate(rx, ry + 0.3, plateH,

                roamer.shiny ? `✨ ${(SPECIES[roamer.speciesId]?.name || roamer.speciesId)}` : (SPECIES[roamer.speciesId]?.name || roamer.speciesId), roamer.level,

                roamer.shiny || roamer.tier === 'final' ? '#ffd54d' : roamer.tier === 'stage2' ? '#a8ecff' : '#d8f5c8');

              if (roamer.tier === 'final') {

                const bx = sx(rx) + TILE * 0.55;

                const by = sy(ry + 0.3) - plateH - TILE * 0.14 + Math.sin(t * 3.4) * 3;

                ctx.fillStyle = '#ffd54d';

                ctx.beginPath(); ctx.arc(bx, by, 11, 0, 7); ctx.fill();

                ctx.strokeStyle = '#7c4a03'; ctx.lineWidth = 2; ctx.stroke();

                ctx.fillStyle = '#7c2d12';

                ctx.font = "800 16px 'Baloo 2', sans-serif";

                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

                ctx.fillText('!', bx, by + 1);

              }

            }

          },

        });

      }

      /* player's lead monster following */

      {

        const leadMon = stateRef.current.party.find((m) => m.hp > 0);

        if (leadMon) {

          const cp = { ...companionPosRef.current };

          objs.push({

            depth: cp.y + 0.3,

            draw: () => {

              drawCompanion(cp.x, cp.y + 0.3, leadMon.speciesId, speciesOf(leadMon).legendary ? 1.3 : 1.02, speciesOf(leadMon).legendary ? 'legendary' : undefined, !!leadMon.shiny);

              if (leadMon.shiny) {

                nameplate(cp.x, cp.y + 0.3, TILE * 1.32 * (speciesOf(leadMon).scale ?? 1),

                  `✨ ${speciesOf(leadMon).name}`, leadMon.level, '#ffd54d');

              }

            },

          });

        }

      }

      objs.push({

        depth: pos.y + 0.35,

        draw: () => {

          const f = faceRef.current;

          /* Cosmetic: equipped sparkle trail behind the player. */

          const trail = cosmeticById(stateRef.current.cosmeticsEquipped.trail);

          if (trail) {

            for (let i = 0; i < 7; i++) {

              const back = 0.25 + i * 0.16;

              const wob = Math.sin(t * 5 + i * 1.4) * 0.14;

              const txp = sx(pos.x - f.x * back + -f.y * wob);

              const typ = sy(pos.y + 0.3 - f.y * back + f.x * wob) - TILE * 0.12 - Math.abs(Math.sin(t * 4 + i)) * TILE * 0.14;

              const r = (7 - i * 0.7) * (TILE / 56) * (0.7 + 0.5 * Math.abs(Math.sin(t * 3.4 + i * 1.7)));

              ctx.fillStyle = trail.color;

              ctx.globalAlpha = 0.9 - i * 0.11;

              ctx.beginPath();

              ctx.moveTo(txp, typ - r); ctx.lineTo(txp + r * 0.32, typ - r * 0.32);

              ctx.lineTo(txp + r, typ); ctx.lineTo(txp + r * 0.32, typ + r * 0.32);

              ctx.lineTo(txp, typ + r); ctx.lineTo(txp - r * 0.32, typ + r * 0.32);

              ctx.lineTo(txp - r, typ); ctx.lineTo(txp - r * 0.32, typ - r * 0.32);

              ctx.closePath(); ctx.fill();

            }

            ctx.globalAlpha = 1;

          }

          const h = drawPerson(pos.x, pos.y + 0.35, '#e63b2e', '#3a2415', f.x, f.y, moving, true, 0);

          const lvl = stateRef.current.playerLevel || 1;

          /* Cosmetic: equipped trainer name colour. */

          const nameCosmetic = cosmeticById(stateRef.current.cosmeticsEquipped.nameColor);

          nameplate(pos.x, pos.y + 0.35, h + TILE * 0.18, stateRef.current.trainerName || 'You', lvl,

            nameCosmetic ? nameCosmetic.color : '#a5f29b');

        },

      });


      objs.sort((a, b) => a.depth - b.depth);

      for (const o of objs) o.draw();


      /* soft vignette + sun glow */

      const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);

      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,40,60,.20)');

      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);


      const marker2d = stateRef.current.mapMarker;

      if (marker2d) {

        const mdist = Math.hypot(marker2d.x - pos.x, marker2d.y - pos.y);

        const route = guidePath(pos, marker2d, lockedZoneSet(stateRef.current));

        const end = route[route.length - 1];

        const arrived = mdist <= 1.2 || (end && Math.hypot(end.x - pos.x, end.y - pos.y) <= 1.2);

        if (arrived) { if (setMapMarker) setMapMarker(null); guideCache = null; }

        else {

          guideDotsAt(pos, marker2d, 32, lockedZoneSet(stateRef.current)).forEach((d, i) => {

            const gx = sx(d.x); const gy = sy(d.y);

            const pulse = 0.7 + 0.3 * Math.sin(t * 6 - i * 1.2);

            ctx.fillStyle = 'rgba(255,213,77,.95)'; ctx.strokeStyle = 'rgba(90,60,0,.8)'; ctx.lineWidth = 1.5;

            ctx.beginPath(); ctx.ellipse(gx, gy, TILE * 0.16 * pulse, TILE * 0.09 * pulse, 0, 0, 7); ctx.fill(); ctx.stroke();

          });

          const bx = sx(marker2d.x); const by = sy(marker2d.y);

          if (bx > -40 && bx < W + 40 && by > -80 && by < H + 40) {

            const xr2 = TILE * 0.34; const xy2 = by - TILE * 0.45 + Math.sin(t * 4) * 4;

            ctx.lineCap = 'round';

            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7;

            ctx.beginPath(); ctx.moveTo(bx - xr2, xy2 - xr2); ctx.lineTo(bx + xr2, xy2 + xr2); ctx.moveTo(bx + xr2, xy2 - xr2); ctx.lineTo(bx - xr2, xy2 + xr2); ctx.stroke();

            ctx.strokeStyle = '#e63b2e'; ctx.lineWidth = 4.5;

            ctx.beginPath(); ctx.moveTo(bx - xr2, xy2 - xr2); ctx.lineTo(bx + xr2, xy2 + xr2); ctx.moveTo(bx + xr2, xy2 - xr2); ctx.lineTo(bx - xr2, xy2 + xr2); ctx.stroke();

          }

        }

      }

      drawMinimap(minimapRef.current, pos);

    };

    raf = requestAnimationFrame(frame);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); };

    // eslint-disable-next-line react-hooks/exhaustive-deps

  }, [started, battle, dialogue, panel, currentEvoKey, shrinePopup, storeOpen]);


  /* Whole-world minimap: terrain is pre-rendered once to an offscreen canvas,

     so each frame only blits it and draws the moving dots. */

  function minimapBase(): HTMLCanvasElement {

    /* Cache is keyed by region: a Vale base must never be served in

       the Astra Reach (or vice versa), however the player got there. */

    if (minimapBaseRef.current && (minimapBaseRef.current as any).__region === activeRegionId) return minimapBaseRef.current;

    const base = document.createElement('canvas');

    base.width = MAP_W * 4; base.height = MAP_H * 4;

    const ctx = base.getContext('2d');

    if (ctx) {

      ctx.fillStyle = '#69b455'; ctx.fillRect(0, 0, base.width, base.height);

      const colors: Record<string, string> = {

        '=': '#c9a86a', 'P': '#d9c9a3', ',': '#3d7a34', W: '#4aa8d9', T: '#2c6e35', f: '#579b44',

        r: '#c2a878', s: '#f0dcab', B: '#a97c50', R: '#8d949c', M: '#7c8794', '#': '#a97c50', F: '#f29bb4',

        n: '#e8f4fb', c: '#9fd8e8', l: '#e08a3c', '.': '#69b455',

      };

      for (let y = 0; y < MAP_H; y++) {

        for (let x = 0; x < MAP_W; x++) {

          const color = MAP[y][x] === ',' ? (activeRegionId === 'astra' ? '#3d7a5e' : x >= 145 && y < 45 ? '#cfe8f7' : x >= 140 && y >= 40 && y < 85 ? '#b79ce0' : x >= 110 && x < 162 && y >= 70 ? '#57b8a2' : x >= 75 && x < 125 && y >= 88 ? '#d9b45c' : x >= 115 && y < 48 ? '#8fa5b8' : x >= 112 && y >= 72 ? '#e08a3c' : '#3d7a34') : colors[MAP[y][x]];

          if (!color) continue;

          ctx.fillStyle = color;

          ctx.fillRect(x * 4, y * 4, 4.5, 4.5);

        }

      }

      for (const b of BUILDINGS) {

        ctx.fillStyle = b.roof;

        ctx.fillRect(b.x * 4, b.y * 4, b.w * 4, b.h * 4);

        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.4;

        ctx.strokeRect(b.x * 4, b.y * 4, b.w * 4, b.h * 4);

      }

    }

    (base as any).__region = activeRegionId;

    minimapBaseRef.current = base;

    return base;

  }

  function drawMinimap(canvas: HTMLCanvasElement | null, pos: { x: number; y: number }, labels = false) {

    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    const W = canvas.width; const H = canvas.height;

    const cw = W / MAP_W; const ch = H / MAP_H;

    ctx.drawImage(minimapBase(), 0, 0, W, H);

    ctx.fillStyle = '#ffd54d';

    for (const npc of NPCS) {

      ctx.beginPath(); ctx.arc(npc.x * cw, npc.y * ch, labels ? 3.4 : 2, 0, 7); ctx.fill();

    }

    /* legendary shrine star markers (gray once caught / dormant) */

    for (const shrine of [...SHRINES, { speciesId: 'portal', ...PORTAL_SHRINE }]) {

      const dormant = shrine.speciesId === 'portal' || !!(shrine as any).dormant || (!!(shrine as any).requiresArchon && !stateRef.current.flags.archon_defeated) || !!stateRef.current.flags[`legend_caught_${shrine.speciesId}`];

      const cxp = shrine.x * cw; const cyp = shrine.y * ch;

      const r = labels ? 8 : 5;

      ctx.fillStyle = dormant ? '#8d949c' : '#ffd54d';

      ctx.strokeStyle = 'rgba(90,60,0,.85)'; ctx.lineWidth = 1.2;

      ctx.beginPath();

      for (let i = 0; i < 10; i++) {

        const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2;

        const rad = i % 2 === 0 ? r : r * 0.45;

        const pxp = cxp + Math.cos(ang) * rad; const pyp = cyp + Math.sin(ang) * rad;

        if (i === 0) ctx.moveTo(pxp, pyp); else ctx.lineTo(pxp, pyp);

      }

      ctx.closePath(); ctx.fill(); ctx.stroke();

    }

    if (labels) {

      ctx.font = `900 ${Math.max(10, W / 52)}px Nunito, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      for (const b of BUILDINGS) {

        const glyph = b.kind === 'heal' ? '♥' : b.kind === 'shop' ? 'S' : b.kind.startsWith('gym') || b.kind === 'warden' ? 'G' : b.kind === 'citadel' ? '★' : '';

        if (!glyph) continue;

        const gx = (b.x + b.w / 2) * cw; const gy = (b.y + b.h / 2) * ch;

        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,30,20,.8)'; ctx.strokeText(glyph, gx, gy);

        ctx.fillStyle = b.kind === 'heal' ? '#ffb3ab' : b.kind === 'shop' ? '#a8dcf7' : '#dbe4ff'; ctx.fillText(glyph, gx, gy);

      }

    }

    if (labels) {

      /* town names only, centered on each town */

      const towns: [string, number, number][] = activeRegionId === 'astra'

        ? ASTRA_TOWNS.map((t) => [t.name, t.cx, t.cy + 14] as [string, number, number])

        : [

          ['Verdant Hollow', 28, 28], ['Mirrorport', 62, 58], ['Stormreach Town', 118, 24],

          ['Frostpeak Village', 188, 24], ['Pebblebrook Crossing', 130, 52], ['Crystalford', 168, 58],

          ['Bramblevale Town', 24, 98], ['Sunpetal Fields', 52, 90], ['Dunehaven', 80, 106],

          ['Coral Bay Town', 136, 104], ['Emberfall Basin', 190, 90],

        ];

      ctx.font = `800 ${Math.max(11, W / 42)}px 'Baloo 2', Nunito, sans-serif`;

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

      for (const [name, ax, ay] of towns) {

        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,30,20,.8)';

        ctx.strokeText(name, ax * cw, ay * ch);

        ctx.fillStyle = '#fff';

        ctx.fillText(name, ax * cw, ay * ch);

      }

    }

    const mm = stateRef.current.mapMarker;

    if (mm) {

      ctx.save();

      ctx.strokeStyle = '#ffd54d'; ctx.lineWidth = labels ? 3.5 : 2.2; ctx.setLineDash([labels ? 9 : 5, labels ? 7 : 4]);

      const route = guidePath(pos, mm, lockedZoneSet(stateRef.current));

      ctx.beginPath();

      if (route.length > 1) { ctx.moveTo(route[0].x * cw, route[0].y * ch); for (const pt of route) ctx.lineTo(pt.x * cw, pt.y * ch); }

      else { ctx.moveTo(pos.x * cw, pos.y * ch); ctx.lineTo(mm.x * cw, mm.y * ch); }

      ctx.stroke();

      ctx.restore();

      const xr = labels ? 10 : 6; const xx = mm.x * cw; const xy = mm.y * ch;

      ctx.lineCap = 'round';

      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = labels ? 7 : 4.5;

      ctx.beginPath(); ctx.moveTo(xx - xr, xy - xr); ctx.lineTo(xx + xr, xy + xr); ctx.moveTo(xx + xr, xy - xr); ctx.lineTo(xx - xr, xy + xr); ctx.stroke();

      ctx.strokeStyle = '#e63b2e'; ctx.lineWidth = labels ? 4.5 : 2.8;

      ctx.beginPath(); ctx.moveTo(xx - xr, xy - xr); ctx.lineTo(xx + xr, xy + xr); ctx.moveTo(xx + xr, xy - xr); ctx.lineTo(xx - xr, xy + xr); ctx.stroke();

    }

    /* Live location: mini version of the player's avatar design

       (outfit colours from equipped character cosmetic, girl hair). */

    const px = pos.x * cw; const py = pos.y * ch; const u = labels ? 2.1 : 1.35;

    const girl = !!(stateRef.current as any).avatarGirl;

    const outfit = cosmeticById(stateRef.current.cosmeticsEquipped?.character);

    const bodyC = outfit?.body || '#e4572e';

    const accentC = outfit?.accent || outfit?.color || (girl ? '#c9577b' : '#1668b8');

    ctx.save();

    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;

    ctx.fillStyle = '#ffffff';

    ctx.beginPath(); ctx.arc(px, py, 6.4 * u, 0, 7); ctx.fill();

    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

    ctx.beginPath(); ctx.arc(px, py, 5.6 * u, 0, 7); ctx.clip();

    ctx.fillStyle = '#bfe3f2'; ctx.fillRect(px - 6 * u, py - 6 * u, 12 * u, 12 * u);

    if (girl) { ctx.fillStyle = '#5a3a22'; ctx.fillRect(px - 3.4 * u, py - 4.6 * u, 6.8 * u, 8.6 * u); }

    ctx.fillStyle = accentC; ctx.fillRect(px - 2.6 * u, py + 2.2 * u, 5.2 * u, 3.8 * u);

    ctx.fillStyle = bodyC;

    ctx.beginPath(); ctx.moveTo(px - 3.2 * u, py + 6 * u); ctx.lineTo(px - 2.2 * u, py + 0.6 * u);

    ctx.lineTo(px + 2.2 * u, py + 0.6 * u); ctx.lineTo(px + 3.2 * u, py + 6 * u); ctx.closePath(); ctx.fill();

    ctx.fillStyle = '#f2c49b';

    ctx.beginPath(); ctx.arc(px, py - 2.2 * u, 2.7 * u, 0, 7); ctx.fill();

    ctx.fillStyle = '#3a2415';

    ctx.beginPath(); ctx.arc(px, py - 3.1 * u, 2.8 * u, Math.PI, 0); ctx.fill();

    if (girl) { ctx.beginPath(); ctx.arc(px + 2.9 * u, py - 3.4 * u, 1.1 * u, 0, 7); ctx.fill(); }

    ctx.fillStyle = '#241a12';

    ctx.beginPath(); ctx.arc(px - 1 * u, py - 2.1 * u, 0.34 * u, 0, 7); ctx.arc(px + 1 * u, py - 2.1 * u, 0.34 * u, 0, 7); ctx.fill();

    ctx.restore();

  }

  useEffect(() => {

    if (panel === 'map') drawMinimap(bigmapRef.current, posRef.current, true);

  }, [panel, stateRef.current.mapMarker, activeRegionId]);

}


