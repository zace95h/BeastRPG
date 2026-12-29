import { useEffect } from 'react';
import { BUILDINGS, FLOWERBEDS, FOUNTAIN, LAMPS, MAP_H, MAP_W, NPCS, tileAt, zoneAt } from './game-world';
import { cosmeticById } from './game-systems';

/* ---------- 3D world renderer hook (Three.js overlay; 2D loop still runs logic) ---------- */
export function use3DRenderer(ctx: Record<string, any>) {
  const { started, glRef, canvasRef, avatarRef, badge, camHeightRef, camYawRef, clockMinRef, companionPosRef, cosmeticsEquipped, faceRef, posRef, stateRef, viewRef, wanderersRef } = ctx;
  useEffect(() => {
    if (!started) return;
    const glCanvas = glRef.current;
    if (!glCanvas) return;
    let raf = 0; let disposed = false; let renderer: any = null;
    const threeUrl = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
    (async () => {
      let THREE: any;
      try { THREE = await import(/* @vite-ignore */ threeUrl); } catch { return; }
      if (disposed) return;
      renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true });
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#87ceeb');
      scene.fog = new THREE.Fog('#a8dcf7', 26, 58);
      const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 220);
      const hemi = new THREE.HemisphereLight('#cfeaff', '#5d8a4a', 0.95); scene.add(hemi);
      const sun = new THREE.DirectionalLight('#fff2cc', 1.9);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1536, 1536);
      sun.shadow.camera.left = -22; sun.shadow.camera.right = 22;
      sun.shadow.camera.top = 22; sun.shadow.camera.bottom = -22;
      sun.shadow.camera.far = 80; sun.shadow.bias = -0.0006;
      scene.add(sun); scene.add(sun.target);
      const mat = (c: string, rough = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
      const makeTex = (draw: (c: any, w: number, h: number) => void) => {
        const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
        draw(cv.getContext('2d'), 128, 128);
        const tx = new THREE.CanvasTexture(cv);
        tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace;
        return tx;
      };
      const roofTex = makeTex((c, w, h) => {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 16) {
          c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, y + 13, w, 3);
          c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, y, w, 3);
          for (let x = ((y / 16) % 2) * 16; x < w; x += 32) { c.fillStyle = 'rgba(0,0,0,.20)'; c.fillRect(x, y, 2, 16); }
        }
      });
      roofTex.repeat.set(3, 2);
      const wallTex = makeTex((c, w, h) => {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
        c.strokeStyle = 'rgba(120,90,60,.35)'; c.lineWidth = 3;
        for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
        c.fillStyle = 'rgba(0,0,0,.10)'; c.fillRect(0, h - 14, w, 14);
      });
      const groundTex = makeTex((c, w, h) => {
        c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          c.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.07)';
          c.fillRect(Math.random() * w, Math.random() * h, 2, 3);
        }
      });
      const pseudo3 = (x: number, y: number, n: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return v - Math.floor(v); };

      /* ground: one instanced box per tile, coloured by tile + biome */
      const tileColor = (tile: string, x: number, y: number) => {
        const zone = zoneAt(x, y); const v = pseudo3(x, y, 4) * 0.035 - 0.017;
        const base =
          tile === 'W' ? '#1f6fb8' : tile === '=' ? '#c9a86a' : tile === 'P' ? '#d9c9a3'
          : tile === 'B' ? '#9a6b40' : tile === 's' || tile === 'd' ? '#eed9a4'
          : tile === 'n' ? '#eef6fd' : tile === 'c' ? '#cfc3ec' : tile === 'l' ? '#453a40'
          : tile === 'R' || tile === 'M' ? '#b3a284' : tile === ',' ? '#5da84a'
          : tile === 'f' || tile === 'F' ? '#79c25c'
          : zone === 'Dunehaven' ? '#ecd29a' : zone === 'Frostpeak Village' ? '#e6f1fa'
          : zone === 'Crystalford' ? '#b9e2c8' : zone === 'Coral Bay Town' || zone === 'Mirrorport' ? '#f0dcab'
          : zone === 'Cinder Hills' || zone === 'Emberfall Basin' ? '#a8b06a'
          : (x + y) % 2 === 0 ? '#7ac158' : '#78bd56';
        return new THREE.Color(base).offsetHSL(0, 0, v);
      };
      const ground = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.22, 1.02),
        new THREE.MeshStandardMaterial({ roughness: 1, map: groundTex }), MAP_W * MAP_H);
      ground.receiveShadow = true;
      const dummy = new THREE.Object3D(); let gi = 0;
      const trees: [number, number][] = []; const rocks: [number, number, boolean][] = []; const grassTufts: [number, number][] = [];
      const fences: [number, number][] = []; const signs: [number, number][] = []; const flowerTiles: [number, number][] = []; const waterTiles: [number, number][] = []; const bridgeTiles: [number, number][] = [];
      for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
        const tile = tileAt(x, y);
        dummy.position.set(x + 0.5, tile === 'W' ? -0.16 : -0.11, y + 0.5);
        dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        ground.setMatrixAt(gi, dummy.matrix); ground.setColorAt(gi, tileColor(tile, x, y)); gi++;
        if (tile === 'T') trees.push([x, y]);
        else if (tile === 'R' || tile === 'M') rocks.push([x, y, tile === 'M']);
        else if (tile === ',') grassTufts.push([x, y]);
        if (tile === '#') fences.push([x, y]);
        else if (tile === 'S') signs.push([x, y]);
        else if (tile === 'f' || tile === 'F') flowerTiles.push([x, y]);
        else if (tile === 'W') waterTiles.push([x, y]);
        else if (tile === 'B') bridgeTiles.push([x, y]);
      }
      scene.add(ground);

      /* trees: instanced trunks + canopies, biome coloured */
      const trunkIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.14, 0.9, 6), mat('#7a5230'), trees.length);
      const canopyIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.68, 1),
        new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), trees.length);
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
          : zone === 'Dunehaven' ? '#3f9e4d' : zone === 'Sunpetal Town' && pseudo3(x, y, 9) > 0.5 ? '#f2a7c3'
          : zone === 'Cinder Hills' ? '#d97b2e' : pine ? '#3d8a47' : '#46a855';
        canopyIM.setColorAt(i, new THREE.Color(col).offsetHSL(0, 0, pseudo3(x, y, 5) * 0.06 - 0.03));
      });
      scene.add(trunkIM); scene.add(canopyIM);
      const canopyTopIM = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 1),
        new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), trees.length);
      canopyTopIM.castShadow = true;
      trees.forEach(([x, y], i) => {
        const zone = zoneAt(x, y); const sc = 0.9 + pseudo3(x, y, 3) * 0.55;
        dummy.position.set(x + 0.5 + (pseudo3(x, y, 11) - 0.5) * 0.4, 1.95 * sc, y + 0.5 + (pseudo3(y, x, 11) - 0.5) * 0.4);
        dummy.rotation.set(0, pseudo3(x, y, 12) * 3, 0); dummy.scale.set(sc, sc * 0.85, sc);
        dummy.updateMatrix(); canopyTopIM.setMatrixAt(i, dummy.matrix);
        const col = zone === 'Frostpeak Village' ? '#eef7fb' : zone === 'Crystalford' ? '#b388eb'
          : zone === 'Sunpetal Town' && pseudo3(x, y, 9) > 0.5 ? '#f7c3d8'
          : zone === 'Cinder Hills' ? '#e8943e' : '#57b96a';
        canopyTopIM.setColorAt(i, new THREE.Color(col));
      });
      scene.add(canopyTopIM);

      const rockIM = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.5, 0),
        new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), Math.max(1, rocks.length));
      rockIM.castShadow = true;
      rocks.forEach(([x, y, big], i) => {
        const sc = big ? 1.7 : 0.85 + pseudo3(x, y, 2) * 0.4;
        dummy.position.set(x + 0.5, 0.32 * sc, y + 0.5); dummy.rotation.set(0, pseudo3(x, y, 7) * 3, 0);
        dummy.scale.set(sc, sc * 0.85, sc); dummy.updateMatrix(); rockIM.setMatrixAt(i, dummy.matrix);
        rockIM.setColorAt(i, new THREE.Color(zoneAt(x, y) === 'Crystalford' ? '#a678e0' : '#8d9299'));
      });
      scene.add(rockIM);

      const tuftIM = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.6, 6), new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), Math.max(1, grassTufts.length * 3));
      grassTufts.forEach(([x, y], i) => {
        for (let j = 0; j < 3; j++) {
          dummy.position.set(x + 0.22 + pseudo3(x, y, j + 1) * 0.56, 0.26, y + 0.22 + pseudo3(y, x, j + 1) * 0.56);
          dummy.rotation.set((pseudo3(x, y, j + 5) - 0.5) * 0.35, pseudo3(x, y, j) * 3, (pseudo3(y, x, j + 5) - 0.5) * 0.35);
          const sc = 0.75 + pseudo3(x, y, j + 2) * 0.65; dummy.scale.set(sc, sc * (0.9 + pseudo3(y, x, j) * 0.5), sc);
          dummy.updateMatrix(); tuftIM.setMatrixAt(i * 3 + j, dummy.matrix);
          tuftIM.setColorAt(i * 3 + j, new THREE.Color(['#3f9e4d', '#4caf5c', '#358544', '#57b96a'][(i + j) % 4]));
        }
      });
      scene.add(tuftIM);

      /* buildings: 3D walls, gable roofs, doors, glowing windows */
      const buildingGroups: any[] = [];
      for (const b of BUILDINGS) {
        const g = new THREE.Group();
        const walls = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.92, 2.5, b.h * 0.92), new THREE.MeshStandardMaterial({ color: b.wall, roughness: 0.9, map: wallTex }));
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
        const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.8, side: THREE.DoubleSide, flatShading: true, map: roofTex }));
        roof.position.y = 2.5; roof.castShadow = true; g.add(roof);
        const ridge = new THREE.Mesh(new THREE.BoxGeometry(b.w * 1.14, 0.14, 0.22), mat(b.roof, 0.7));
        ridge.position.y = 2.5 + rh; g.add(ridge);
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.42), mat('#9a6b5a'));
        chimney.position.set(b.w * 0.3, 2.5 + rh * 0.72, 0); chimney.castShadow = true; g.add(chimney);
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, 0.1), mat('#7a4a26'));
        door.position.set(0, 0.75, b.h * 0.46 + 0.03); g.add(door);
        const winMat = new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffca55', emissiveIntensity: 0.7 });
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
          new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.85, map: roofTex }));
        awning.position.set(0, 2.18, b.h * 0.46 + 0.34); awning.rotation.x = 0.42; awning.castShadow = true; g.add(awning);
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.1), mat(b.roof, 0.7));
        signBoard.position.set(0, 2.38, b.h * 0.46 + 0.3); g.add(signBoard);
        /* floating name label so every building is identifiable at a glance */
        {
          const icon = b.kind === 'heal' ? '✚' : b.kind === 'shop' ? '🛒' : b.kind === 'lab' ? '🔬'
            : b.kind.startsWith('gym') ? '🏆' : '🏠';
          const text = `${icon} ${b.label}`;
          const cv = document.createElement('canvas'); cv.width = 512; cv.height = 112;
          const c = cv.getContext('2d')!;
          const pill = (x: number, y: number, w: number, h: number, r: number) => {
            c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
            c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
            c.arcTo(x, y, x + w, y, r); c.closePath();
          };
          pill(6, 6, 500, 100, 50);
          c.fillStyle = b.kind === 'house' ? 'rgba(20,32,44,.72)' : 'rgba(13,26,38,.92)'; c.fill();
          c.lineWidth = 7; c.strokeStyle = b.kind === 'heal' ? '#ff5a4d' : b.kind === 'shop' ? '#4db2e8'
            : b.kind.startsWith('gym') ? '#ffd54d' : b.kind === 'lab' ? '#b388eb' : 'rgba(255,255,255,.45)';
          c.stroke();
          c.font = '800 52px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillStyle = '#ffffff'; c.fillText(text, 256, 60, 470);
          const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
          const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false }));
          const lw = b.kind === 'house' ? 2.5 : 3.4;
          label.scale.set(lw, lw * 112 / 512, 1);
          label.position.set(0, 4.35, 0); label.renderOrder = 20; label.userData.noFade = true; g.userData.label = label;
          g.add(label);
        }
        g.position.set(b.x + b.w / 2, 0, b.y + b.h / 2);
        g.traverse((o: any) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; } });
        scene.add(g); buildingGroups.push({ g, b });
      }


      /* fences, signs, flowers, animated water surface */
      const fencePostIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), mat('#a97c50'), Math.max(1, fences.length * 3));
      const fenceRailIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 0.1, 0.07), mat('#c99a5e'), Math.max(1, fences.length * 2));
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
        new THREE.MeshStandardMaterial({ roughness: 0.7 }), Math.max(1, flowerTiles.length * 5));
      flowerTiles.forEach(([x, y], i) => {
        for (let j = 0; j < 5; j++) {
          dummy.position.set(x + 0.2 + pseudo3(x, y, j) * 0.6, 0.16, y + 0.2 + pseudo3(y, x, j) * 0.6);
          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 0.8, 1); dummy.updateMatrix();
          flowerIM.setMatrixAt(i * 5 + j, dummy.matrix);
          flowerIM.setColorAt(i * 5 + j, new THREE.Color(['#f29bb4', '#f2b33d', '#ffffff', '#e4572e', '#b388eb'][(i + j) % 5]));
        }
      });
      scene.add(flowerIM);
      const waterIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.04, 1.04),
        new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.82, roughness: 0.12, metalness: 0.15 }),
        Math.max(1, waterTiles.length));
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
        new THREE.MeshStandardMaterial({ roughness: 0.9 }), Math.max(1, bridgeTiles.length));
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
      const makePerson = (body: string, cap: string, variant = 1, girl = false) => {
        const g = new THREE.Group();
        const skin = variant === 0 ? '#f2c79b' : SKINS[variant % SKINS.length];
        const hair = girl ? '#5c3a26' : variant === 0 ? '#2e2118' : HAIRS[variant % HAIRS.length];
        const pants = variant === 0 ? '#2b3a5c' : PANTS[variant % PANTS.length];
        const add = (geo: any, color: string, x: number, y: number, z: number, rough = 0.75) => {
          const m = new THREE.Mesh(geo, mat(color, rough)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;
        };
        /* legs with shoes, pivoted at hip for walk swing */
        const legs: any[] = [];
        for (const lx of [-0.13, 0.13]) {
          const hip = new THREE.Group(); hip.position.set(lx, 0.48, 0); g.add(hip);
          const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.3, 4, 12), mat(pants, 0.85));
          leg.position.y = -0.21; leg.castShadow = true; hip.add(leg);
          const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 10), mat('#ffffff', 0.8));
          cuff.position.y = -0.4; hip.add(cuff);
          const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.16, 4, 12), mat(variant === 0 ? '#e4572e' : '#3a3238', 0.55));
          shoe.position.set(0, -0.44, 0.05); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1, 1, 0.78); shoe.castShadow = true; hip.add(shoe);
          const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.17, 4, 12), mat('#ffffff', 0.7));
          sole.position.set(0, -0.49, 0.05); sole.rotation.x = Math.PI / 2; sole.scale.set(1.02, 1, 0.42); hip.add(sole);
          const toe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), mat('#ffffff', 0.6));
          toe.position.set(0, -0.45, 0.17); toe.scale.set(1, 0.75, 0.8); hip.add(toe);
          for (const lz of [0.02, 0.09]) {
            const lace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.03), mat('#ffffff', 0.7));
            lace.position.set(0, -0.375, lz); lace.rotation.x = -0.35; hip.add(lace);
          }
          legs.push(hip);
        }
        /* torso: jacket with collar, zip, belt and chest stripe */
        const torso = add(new THREE.CylinderGeometry(0.24, 0.3, 0.58, 14), body, 0, 0.78, 0);
        torso.scale.z = 0.82;
        add(new THREE.CylinderGeometry(0.305, 0.315, 0.09, 14), '#2e2a33', 0, 0.52, 0).scale.z = 0.82;
        add(new THREE.BoxGeometry(0.035, 0.5, 0.03), '#ffffff', 0, 0.8, 0.235, 0.6);
        add(new THREE.BoxGeometry(0.13, 0.05, 0.03), '#ffffff', -0.13, 0.92, 0.225, 0.6);
        const collar = add(new THREE.TorusGeometry(0.15, 0.055, 8, 16), cap, 0, 1.08, 0);
        collar.rotation.x = Math.PI / 2;
        for (const sx of [-0.26, 0.26]) add(new THREE.SphereGeometry(0.13, 14, 12), body, sx, 1.0, 0).scale.set(1, 0.85, 0.9);
        add(new THREE.TorusGeometry(0.295, 0.035, 8, 20), cap, 0, 0.56, 0).rotation.x = Math.PI / 2;
        for (const px of [-0.16, 0.16]) {
          add(new THREE.BoxGeometry(0.13, 0.11, 0.035), cap, px, 0.66, 0.215, 0.8).rotation.x = -0.12;
          add(new THREE.BoxGeometry(0.13, 0.035, 0.04), '#ffffff', px, 0.725, 0.22, 0.7).rotation.x = -0.12;
        }
        add(new THREE.BoxGeometry(0.045, 0.09, 0.03), '#ffd54d', 0, 0.98, 0.25, 0.4);
        if (variant % 3 === 2) { const scarf = add(new THREE.TorusGeometry(0.17, 0.07, 10, 20), '#e8b13d', 0, 1.1, 0, 0.95); scarf.rotation.x = Math.PI / 2; scarf.scale.z = 0.9;
          add(new THREE.BoxGeometry(0.13, 0.3, 0.045), '#e8b13d', 0.14, 0.92, 0.24, 0.95).rotation.z = 0.12; }
        /* arms: sleeve, cuff, hand; pivoted at shoulder */
        const arms: any[] = [];
        for (const ax of [-0.31, 0.31]) {
          const sh = new THREE.Group(); sh.position.set(ax, 0.98, 0); sh.rotation.z = ax < 0 ? 0.14 : -0.14; g.add(sh);
          const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.22, 4, 12), mat(body, 0.75));
          sleeve.position.y = -0.16; sleeve.castShadow = true; sh.add(sleeve);
          const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 12), mat(cap, 0.75));
          stripe.position.y = -0.26; sh.add(stripe);
          const elbow = new THREE.Group(); elbow.position.y = -0.32; sh.add(elbow);
          const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.14, 4, 12), mat(body, 0.75));
          fore.position.y = -0.09; fore.castShadow = true; elbow.add(fore);
          const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.098, 0.08, 12), mat('#ffffff', 0.8));
          cuff.position.y = -0.19; elbow.add(cuff);
          const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat(skin, 0.7));
          hand.position.y = -0.29; hand.scale.set(0.9, 1.1, 0.95); hand.castShadow = true; elbow.add(hand);
          const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat(skin, 0.7));
          thumb.position.set(ax < 0 ? 0.07 : -0.07, -0.27, 0.04); elbow.add(thumb);
          sh.userData.elbow = elbow;
          arms.push(sh);
        }
        /* backpack with flap, pocket and straps */
        const pack = new THREE.Group(); pack.position.set(0, 0.8, -0.32); g.add(pack); g.userData.pack = pack;
        const packAdd = (geo: any, color: string, x: number, y: number, z: number, rough = 0.85) => {
          const m = new THREE.Mesh(geo, mat(color, rough)); m.position.set(x, y, z); m.castShadow = true; pack.add(m); return m;
        };
        packAdd(new THREE.SphereGeometry(0.3, 18, 14), cap, 0, 0, 0).scale.set(0.78, 0.95, 0.46);
        packAdd(new THREE.SphereGeometry(0.3, 18, 12), body, 0, 0.2, -0.01).scale.set(0.8, 0.42, 0.48);
        packAdd(new THREE.SphereGeometry(0.2, 16, 12), '#ffffff', 0, -0.1, -0.12, 0.8).scale.set(0.85, 0.75, 0.35);
        packAdd(new THREE.BoxGeometry(0.05, 0.16, 0.03), '#ffd54d', 0, 0.08, -0.16, 0.5);
        const roll = packAdd(new THREE.CapsuleGeometry(0.09, 0.3, 4, 12), '#2e8b7a', 0, 0.36, 0, 0.9);
        roll.rotation.z = Math.PI / 2;
        for (const rx of [-0.14, 0.14]) packAdd(new THREE.TorusGeometry(0.092, 0.018, 6, 14), '#5c3a26', rx, 0.36, 0, 0.85).rotation.y = Math.PI / 2;
        packAdd(new THREE.CapsuleGeometry(0.055, 0.12, 4, 10), '#4db2e8', 0.26, -0.08, -0.02, 0.4);
        packAdd(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 10), '#ffffff', 0.26, 0.05, -0.02, 0.5);
        for (const sx of [-0.17, 0.17]) add(new THREE.BoxGeometry(0.07, 0.44, 0.03), cap, sx, 0.84, 0.23, 0.85);
        /* head: ears, face, hair */
        add(new THREE.CylinderGeometry(0.09, 0.1, 0.12, 10), skin, 0, 1.12, 0, 0.7);
        const head = add(new THREE.SphereGeometry(0.28, 20, 16), skin, 0, 1.38, 0, 0.65);
        head.scale.set(0.94, 1, 0.96);
        for (const ex of [-0.26, 0.26]) add(new THREE.SphereGeometry(0.07, 10, 8), skin, ex, 1.38, 0, 0.7).scale.set(0.5, 1, 0.8);
        for (const ex of [-0.105, 0.105]) {
          add(new THREE.SphereGeometry(0.052, 10, 8), '#ffffff', ex, 1.42, 0.245, 0.35).scale.set(0.85, 1.15, 0.5);
          add(new THREE.SphereGeometry(0.032, 10, 8), ['#3a2a1e', '#2e5a8a', '#2e7a4a', '#5c3a6a'][variant % 4], ex, 1.42, 0.27, 0.3).scale.set(0.85, 1.2, 0.5);
          add(new THREE.SphereGeometry(0.017, 8, 8), '#16121a', ex, 1.42, 0.288, 0.25).scale.set(0.85, 1.2, 0.5);
          add(new THREE.SphereGeometry(0.011, 6, 6), '#ffffff', ex + 0.012, 1.45, 0.29, 0.2);
          if (girl) { const lash = add(new THREE.BoxGeometry(0.07, 0.016, 0.015), '#26221f', ex * 1.18, 1.475, 0.265, 0.6); lash.rotation.z = ex < 0 ? -0.5 : 0.5; }
          const brow = add(new THREE.BoxGeometry(0.09, 0.022, 0.02), hair, ex, 1.52, 0.26, 0.8);
          brow.rotation.z = ex < 0 ? 0.12 : -0.12;
          add(new THREE.SphereGeometry(0.045, 8, 8), '#f2a08c', ex * 1.75, 1.32, 0.225, 0.8).scale.set(1, 0.65, 0.4);
        }
        add(new THREE.SphereGeometry(0.032, 8, 8), skin, 0, 1.36, 0.275, 0.7);
        const mouth = add(new THREE.TorusGeometry(0.055, 0.014, 6, 12, Math.PI), '#9a4a3a', 0, 1.3, 0.255, 0.6);
        mouth.rotation.z = Math.PI;
        add(new THREE.SphereGeometry(0.032, 10, 8), '#e88a7a', 0, 1.262, 0.245, 0.7).scale.set(1.3, 0.45, 0.5);
        if (variant % 3 === 1) for (const fx of [-0.16, -0.11, 0.11, 0.16])
          add(new THREE.SphereGeometry(0.011, 6, 6), '#b5764a', fx, 1.345, 0.245, 0.8).scale.z = 0.4;
        if (variant % 7 === 3 && !girl) {
          add(new THREE.SphereGeometry(0.21, 16, 12), hair, 0, 1.22, 0.1, 0.95).scale.set(1, 0.95, 0.85);
          add(new THREE.SphereGeometry(0.13, 14, 10), skin, 0, 1.32, 0.17, 0.7).scale.set(1.05, 0.8, 0.8);
        }
        /* fringe scallops peeking under the hat */
        for (const fx of [-0.16, -0.08, 0, 0.08, 0.16])
          add(new THREE.SphereGeometry(0.062, 10, 8), hair, fx, 1.545 - Math.abs(fx) * 0.25, 0.225, 0.9).scale.set(1, 0.8, 0.6);
        /* hair at sides and back, under the cap */
        add(new THREE.SphereGeometry(0.285, 16, 12, Math.PI, Math.PI, Math.PI * 0.4, Math.PI * 0.42), hair, 0, 1.4, -0.015, 0.9);
        if (variant % 4 === 3) add(new THREE.SphereGeometry(0.13, 12, 10), hair, 0, 1.62, -0.24, 0.9);
        /* cap: dome, button, curved brim, front badge */
        if (variant % 5 === 1 && !girl) {
          add(new THREE.SphereGeometry(0.3, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), cap, 0, 1.44, 0, 0.95).scale.set(0.97, 0.9, 0.99);
          add(new THREE.CylinderGeometry(0.29, 0.3, 0.11, 18), body, 0, 1.5, 0, 0.95).scale.z = 0.96;
          add(new THREE.SphereGeometry(0.085, 12, 10), '#ffffff', 0, 1.73, 0, 0.95);
        } else if (variant % 5 === 2 && !girl) {
          add(new THREE.SphereGeometry(0.295, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, 0, 1.42, -0.01, 0.9);
          const band = add(new THREE.TorusGeometry(0.275, 0.045, 8, 22), cap, 0, 1.52, 0, 0.85);
          band.rotation.x = Math.PI / 2 - 0.18; band.scale.set(0.96, 1, 1);
          add(new THREE.SphereGeometry(0.045, 10, 8), '#ffd54d', 0.24, 1.56, 0.12, 0.5);
        } else if (variant % 5 !== 4) {
          const dome = add(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), cap, 0, 1.46, 0, 0.65);
          dome.scale.set(0.96, 0.82, 0.98);
          add(new THREE.SphereGeometry(0.05, 10, 8), '#ffffff', 0, 1.7, 0, 0.6);
          const brim = add(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 18, 1, false, -0.75, 1.5), cap, 0, 1.47, 0.1, 0.65);
          brim.scale.set(1, 1, 1.25); brim.rotation.x = 0.1;
          add(new THREE.CylinderGeometry(0.065, 0.065, 0.025, 14), '#ffffff', 0, 1.56, 0.27, 0.5).rotation.x = Math.PI / 2 - 0.35;
        } else {
          add(new THREE.SphereGeometry(0.295, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, 0, 1.42, -0.01, 0.9);
        }
        if (variant % 6 === 5) for (const ex of [-0.105, 0.105]) {
          const ring = add(new THREE.TorusGeometry(0.075, 0.012, 6, 18), '#2e2a33', ex, 1.42, 0.27, 0.4);
        }
        if (girl) {
          /* long hair down the back, ponytail with bow, skirt over the legs */
          add(new THREE.SphereGeometry(0.27, 16, 12), hair, 0, 1.16, -0.17, 0.9).scale.set(0.92, 1.35, 0.62);
          const pony = add(new THREE.CapsuleGeometry(0.1, 0.42, 4, 10), hair, 0, 1.28, -0.34, 0.9);
          pony.rotation.x = 0.28;
          for (const bx of [-0.09, 0.09]) add(new THREE.SphereGeometry(0.075, 10, 8), '#ffd54d', bx, 1.58, -0.26, 0.6).scale.set(1.25, 0.7, 0.6);
          for (const lx of [-0.27, 0.27]) {
            const lock = add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), hair, lx, 1.12, 0.1, 0.9);
            lock.rotation.z = lx < 0 ? 0.1 : -0.1;
            add(new THREE.SphereGeometry(0.045, 10, 8), '#ffd54d', lx, 1.42, 0.14, 0.5);
          }
          g.userData.pony = pony;
          add(new THREE.CylinderGeometry(0.27, 0.44, 0.36, 16, 1, true), cap, 0, 0.56, 0, 0.8).scale.z = 0.85;
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2;
            add(new THREE.SphereGeometry(0.055, 10, 8), '#ffffff', Math.sin(a) * 0.43, 0.385, Math.cos(a) * 0.365, 0.75).scale.y = 0.7;
            const pleat = add(new THREE.BoxGeometry(0.03, 0.3, 0.02), '#a8436a', Math.sin(a) * 0.36, 0.56, Math.cos(a) * 0.305, 0.85);
            pleat.rotation.y = a; pleat.rotation.x = Math.cos(a) * 0.35; pleat.rotation.z = -Math.sin(a) * 0.35;
          }
          add(new THREE.TorusGeometry(0.28, 0.035, 8, 20), '#ffffff', 0, 0.72, 0, 0.7).rotation.x = Math.PI / 2;
        }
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
        if (g.userData.pack) { g.userData.pack.rotation.z = Math.sin(phase) * amount * 0.14; g.userData.pack.position.y = 0.8 + Math.abs(Math.cos(phase)) * Math.abs(amount) * 0.045; }
        if (g.userData.pony) g.userData.pony.rotation.z = Math.sin(phase - 0.7) * amount * 0.35;
      };
      let shownGirl = avatarRef.current.girl;
      let player = makePerson('#e4572e', shownGirl ? '#c9577b' : '#1668b8', 0, shownGirl);
      player.scale.setScalar(1.16); scene.add(player);

      /* companion monster: one builder per starter */
      const makeCompanion = (petId: string) => {
      const comp = new THREE.Group();
      const pAdd = (geo: any, color: string, x: number, y: number, z: number, rough = 0.8) => {
        const m = new THREE.Mesh(geo, mat(color, rough)); m.position.set(x, y, z); m.castShadow = true; comp.add(m); return m;
      };
      const pLegs = (color: string, paw: string, spread = 0.17, fz = 0.2, bz = -0.24) => {
        const legs: any[] = [];
        for (const [lx, lz] of [[-spread, fz], [spread, fz], [-spread, bz], [spread, bz]]) {
          const hip = new THREE.Group(); hip.position.set(lx, 0.3, lz); comp.add(hip);
          const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), mat(color, 0.8));
          thigh.position.y = -0.04; thigh.scale.set(0.9, 1.1, 1); thigh.castShadow = true; hip.add(thigh);
          const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.16, 4, 12), mat(color, 0.8));
          leg.position.y = -0.17; leg.castShadow = true; hip.add(leg);
          const foot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mat(paw, 0.8));
          foot.position.set(0, -0.3, 0.03); foot.scale.set(1, 0.65, 1.25); hip.add(foot);
          for (const tx of [-0.05, 0, 0.05]) {
            const toe = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), mat(paw, 0.75));
            toe.position.set(tx, -0.315, 0.13); toe.scale.set(1, 0.7, 1.2); hip.add(toe);
          }
          legs.push(hip);
        }
        comp.userData.legs = legs;
      };
      const pEyes = (y: number, z: number, spread = 0.12, iris = '#2e4a1e') => {
        for (const ex of [-spread, spread]) {
          pAdd(new THREE.SphereGeometry(0.058, 12, 10), '#ffffff', ex, y, z, 0.3).scale.set(0.85, 1.15, 0.5);
          pAdd(new THREE.SphereGeometry(0.036, 12, 10), iris, ex, y, z + 0.03, 0.25).scale.set(0.85, 1.2, 0.5);
          pAdd(new THREE.SphereGeometry(0.02, 10, 8), '#26221f', ex, y, z + 0.05, 0.2).scale.set(0.85, 1.2, 0.5);
          pAdd(new THREE.SphereGeometry(0.012, 6, 6), '#ffffff', ex + 0.014, y + 0.035, z + 0.065, 0.15);
          pAdd(new THREE.SphereGeometry(0.04, 8, 8), '#f2a08c', ex * 1.8, y - 0.12, z - 0.045, 0.8).scale.set(1, 0.65, 0.4);
          const lid = pAdd(new THREE.TorusGeometry(0.052, 0.011, 6, 14, Math.PI), '#2e2a26', ex, y + 0.012, z + 0.038, 0.6);
          lid.scale.set(0.9, 1.15, 1);
        }
      };
      if (petId === 'sproutodon') {
        /* sprout dinosaur */
        pAdd(new THREE.SphereGeometry(0.36, 20, 16), '#6db856', 0, 0.44, -0.04).scale.set(0.95, 0.92, 1.2);
        pAdd(new THREE.SphereGeometry(0.27, 16, 12), '#eef7cf', 0, 0.36, 0.14).scale.set(0.8, 0.85, 1);
        pLegs('#5da84a', '#eef7cf');
        pAdd(new THREE.SphereGeometry(0.27, 20, 16), '#7cc464', 0, 0.78, 0.34).scale.set(0.95, 0.92, 0.95);
        pAdd(new THREE.SphereGeometry(0.17, 14, 12), '#a8dc8f', 0, 0.68, 0.56).scale.set(1, 0.75, 0.9);
        for (const nx of [-0.06, 0.06]) pAdd(new THREE.SphereGeometry(0.022, 8, 8), '#2f5a2e', nx, 0.74, 0.7, 0.5);
        const sm = pAdd(new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI), '#2f5a2e', 0, 0.64, 0.7, 0.6);
        sm.rotation.z = Math.PI;
        pEyes(0.86, 0.55, 0.12, '#2e4a1e');
        for (const [sx, sy, sz, sr] of [[-0.3, 0.55, -0.15, 0.09], [0.3, 0.5, -0.28, 0.075], [-0.28, 0.38, 0.12, 0.065], [0.31, 0.62, 0.02, 0.06]] as any)
          pAdd(new THREE.SphereGeometry(sr, 12, 10), '#4c9440', sx, sy, sz, 0.8).scale.set(0.45, 1, 1);
        for (const by of [0.3, 0.42]) {
          const band = pAdd(new THREE.TorusGeometry(0.2, 0.016, 6, 20, Math.PI), '#cfe8a8', 0, by, 0.3, 0.85);
          band.rotation.z = Math.PI; band.rotation.x = 0.5; band.scale.set(1, 0.8, 1);
        }
        for (const cx of [-0.27, 0.27]) {
          const cheekLeaf = pAdd(new THREE.SphereGeometry(0.11, 12, 10), '#2f7a3d', cx, 0.8, 0.3, 0.7);
          cheekLeaf.scale.set(0.2, 1, 0.55); cheekLeaf.rotation.z = cx < 0 ? 0.7 : -0.7;
        }
        pAdd(new THREE.ConeGeometry(0.025, 0.07, 8), '#ffffff', 0.055, 0.6, 0.68, 0.4).rotation.x = Math.PI;
        /* leaf crest: three leaves fanning from the head */
        [[0, 1.14, 0.3, 0], [-0.14, 1.08, 0.26, 0.55], [0.14, 1.08, 0.26, -0.55]].forEach(([lx, ly, lz, rz]: any) => {
          const leaf = pAdd(new THREE.SphereGeometry(0.14, 12, 10), '#2f7a3d', lx, ly, lz, 0.7);
          leaf.scale.set(0.55, 1.35, 0.18); leaf.rotation.z = rz; leaf.rotation.x = -0.25;
          const vein = pAdd(new THREE.BoxGeometry(0.016, 0.3, 0.012), '#a8dc8f', lx, ly, lz + 0.028, 0.7);
          vein.rotation.z = rz; vein.rotation.x = -0.25;
        });
        pAdd(new THREE.CylinderGeometry(0.025, 0.035, 0.16, 8), '#2f7a3d', 0, 1.0, 0.3, 0.8);
        /* back plates and tapered tail with leaf tip */
        [0.12, -0.08, -0.28].forEach((pz, i) => {
          const plate = pAdd(new THREE.ConeGeometry(0.11 - i * 0.02, 0.24 - i * 0.03, 8), '#2f7a3d', 0, 0.82 - i * 0.05, pz, 0.75);
          plate.scale.z = 0.45; plate.rotation.x = -0.3;
        });
        const tailG = new THREE.Group(); tailG.position.set(0, 0.42, -0.42); comp.add(tailG);
        [[0.16, 0, 0], [0.12, 0.04, -0.2], [0.08, 0.1, -0.38]].forEach(([r, ty, tz]: any) => {
          const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat('#5da84a', 0.8));
          seg.position.set(0, ty, tz); seg.castShadow = true; tailG.add(seg);
        });
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat('#2f7a3d', 0.7));
        tip.position.set(0, 0.22, -0.5); tip.scale.set(0.55, 1.3, 0.18); tip.rotation.x = -0.6; tailG.add(tip);
        comp.userData.tail = tailG;
        comp.scale.setScalar(1.25); return comp;
      }
      if (petId === 'shellume') {
        /* bubble turtle */
        pAdd(new THREE.SphereGeometry(0.34, 20, 16), '#5fb8d9', 0, 0.36, 0).scale.set(0.95, 0.8, 1.15);
        pAdd(new THREE.SphereGeometry(0.27, 16, 12), '#e3f6fd', 0, 0.28, 0.14).scale.set(0.8, 0.7, 1);
        pLegs('#4aa8cc', '#e3f6fd', 0.2, 0.24, -0.26);
        /* domed shell with rim and spots */
        const shell = pAdd(new THREE.SphereGeometry(0.38, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#2e86c9', 0, 0.42, -0.06, 0.55);
        shell.scale.set(1, 0.95, 1.15);
        const rim = pAdd(new THREE.TorusGeometry(0.38, 0.05, 10, 24), '#e3f6fd', 0, 0.43, -0.06, 0.6);
        rim.rotation.x = Math.PI / 2; rim.scale.set(1, 1.15, 1);
        [[0, 0.79, -0.06], [-0.18, 0.68, 0.1], [0.18, 0.68, 0.1], [-0.16, 0.66, -0.26], [0.16, 0.66, -0.26]].forEach(([sx, sy, sz]: any) => {
          pAdd(new THREE.SphereGeometry(0.075, 12, 10), '#a8dcf7', sx, sy, sz, 0.4).scale.set(1, 0.45, 1);
        });
        [[0, 0.8, -0.06, 0.16], [-0.2, 0.68, 0.12, 0.12], [0.2, 0.68, 0.12, 0.12], [-0.19, 0.66, -0.27, 0.115], [0.19, 0.66, -0.27, 0.115], [0, 0.72, -0.34, 0.11]].forEach(([hx, hy, hz, hr]: any) => {
          const plate = pAdd(new THREE.CylinderGeometry(hr, hr * 1.08, 0.045, 6), '#3d97d4', hx, hy, hz, 0.45);
          plate.rotation.x = (hz + 0.06) * 0.9; plate.rotation.z = -hx * 1.4;
          const dot = pAdd(new THREE.SphereGeometry(hr * 0.38, 10, 8), '#cfeeff', hx, hy + 0.028, hz, 0.35);
          dot.scale.y = 0.4;
        });
        const neckRing = pAdd(new THREE.TorusGeometry(0.17, 0.04, 8, 18), '#e3f6fd', 0, 0.52, 0.36, 0.7);
        neckRing.rotation.x = Math.PI / 2 - 0.5;
        pAdd(new THREE.SphereGeometry(0.24, 20, 16), '#7cc8e8', 0, 0.62, 0.42).scale.set(0.95, 0.92, 0.95);
        for (const fx of [-0.23, 0.23]) {
          const fin = pAdd(new THREE.SphereGeometry(0.11, 12, 10), '#4aa8cc', fx, 0.72, 0.38, 0.7);
          fin.scale.set(0.25, 0.8, 0.6); fin.rotation.z = fx < 0 ? 0.6 : -0.6;
        }
        pAdd(new THREE.SphereGeometry(0.13, 14, 12), '#e3f6fd', 0, 0.54, 0.6).scale.set(0.95, 0.75, 0.9);
        pAdd(new THREE.SphereGeometry(0.035, 10, 8), '#1e5a7a', 0, 0.6, 0.71, 0.35).scale.set(1.15, 0.8, 0.7);
        const tm = pAdd(new THREE.TorusGeometry(0.045, 0.011, 6, 12, Math.PI), '#1e5a7a', 0, 0.52, 0.7, 0.6);
        tm.rotation.z = Math.PI;
        pEyes(0.7, 0.62, 0.11, '#1e4a6a');
        /* bubble crown */
        const bubbleMat = new THREE.MeshStandardMaterial({ color: '#8fd4f7', transparent: true, opacity: 0.78, roughness: 0.1, emissive: '#3a9ad4', emissiveIntensity: 0.25 });
        const bubbles: any[] = [];
        [[0, 0.98, 0.42, 0.14], [-0.17, 0.88, 0.4, 0.095], [0.17, 0.88, 0.4, 0.095], [-0.08, 1.08, 0.36, 0.075], [0.09, 1.06, 0.48, 0.07]].forEach(([bx, by, bz, br]: any) => {
          const bub = new THREE.Mesh(new THREE.SphereGeometry(br, 14, 12), bubbleMat);
          bub.position.set(bx, by, bz); bub.userData.base = 1; comp.add(bub); bubbles.push(bub);
          const shine = new THREE.Mesh(new THREE.SphereGeometry(br * 0.3, 8, 8), mat('#ffffff', 0.2));
          shine.position.set(bx - br * 0.35, by + br * 0.4, bz + br * 0.75); comp.add(shine);
        });
        comp.userData.tailSegs = bubbles;
        const tailT = pAdd(new THREE.ConeGeometry(0.09, 0.3, 10), '#4aa8cc', 0, 0.34, -0.48);
        tailT.rotation.x = Math.PI / 2 + 0.3;
        comp.scale.setScalar(1.25); return comp;
      }
      /* Cindervix, the flame fox */
      const cAdd = (geo: any, color: string, x: number, y: number, z: number, rough = 0.8) => {
        const m = new THREE.Mesh(geo, mat(color, rough)); m.position.set(x, y, z); m.castShadow = true; comp.add(m); return m;
      };
      const cBody = cAdd(new THREE.SphereGeometry(0.34, 20, 16), '#f2762e', 0, 0.42, -0.02);
      cBody.scale.set(0.92, 0.88, 1.18);
      cAdd(new THREE.SphereGeometry(0.26, 16, 12), '#ffe3c2', 0, 0.34, 0.16).scale.set(0.78, 0.8, 1);
      const backStripe = cAdd(new THREE.SphereGeometry(0.3, 16, 12), '#d95d1e', 0, 0.56, -0.08);
      backStripe.scale.set(0.55, 0.5, 1.15);
      const compLegs: any[] = [];
      for (const [lx, lz] of [[-0.17, 0.22], [0.17, 0.22], [-0.17, -0.26], [0.17, -0.26]]) {
        const hip = new THREE.Group(); hip.position.set(lx, 0.3, lz); comp.add(hip);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.3, 10), mat('#e86a24', 0.8));
        leg.position.y = -0.15; leg.castShadow = true; hip.add(leg);
        const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat('#e86a24', 0.8));
        thigh.position.y = -0.04; thigh.scale.set(0.9, 1.1, 1); thigh.castShadow = true; hip.add(thigh);
        const paw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), mat('#ffe3c2', 0.8));
        paw.position.set(0, -0.3, 0.03); paw.scale.set(1, 0.65, 1.25); hip.add(paw);
        for (const tx of [-0.045, 0, 0.045]) {
          const toe = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), mat('#ffe3c2', 0.75));
          toe.position.set(tx, -0.315, 0.12); toe.scale.set(1, 0.7, 1.2); hip.add(toe);
        }
        compLegs.push(hip);
      }
      comp.userData.legs = compLegs;
      const cHead = cAdd(new THREE.SphereGeometry(0.28, 20, 16), '#f78c3c', 0, 0.72, 0.32);
      cHead.scale.set(0.95, 0.92, 0.95);
      for (const ex of [-0.16, 0.16]) {
        const ear = cAdd(new THREE.ConeGeometry(0.11, 0.4, 8), '#d95d1e', ex, 1.06, 0.26);
        ear.rotation.z = ex < 0 ? 0.18 : -0.18;
        const inner = cAdd(new THREE.ConeGeometry(0.055, 0.24, 8), '#ffb8a8', ex * 0.96, 1.04, 0.32);
        inner.rotation.z = ex < 0 ? 0.18 : -0.18;
        const cheek = cAdd(new THREE.ConeGeometry(0.1, 0.3, 8), '#ffe3c2', ex * 1.65, 0.62, 0.34);
        cheek.rotation.z = ex < 0 ? 1.25 : -1.25;
      }
      for (const ex of [-0.16, 0.16]) {
        const tip = cAdd(new THREE.ConeGeometry(0.05, 0.16, 8), '#5c2e14', ex * 1.13, 1.22, 0.26);
        tip.rotation.z = ex < 0 ? 0.18 : -0.18;
      }
      const mark = cAdd(new THREE.ConeGeometry(0.05, 0.14, 8), '#ffd54d', 0, 0.95, 0.52, 0.5);
      mark.rotation.x = Math.PI;
      for (const [fx, fy] of [[0, 0.48], [-0.1, 0.4], [0.1, 0.4], [0, 0.34]] as any) {
        const fluff = cAdd(new THREE.ConeGeometry(0.085, 0.2, 8), '#ffe3c2', fx, fy, 0.3, 0.9);
        fluff.rotation.x = Math.PI - 0.35;
      }
      const tuft = cAdd(new THREE.ConeGeometry(0.09, 0.26, 8), '#ffb03a', 0, 1.02, 0.38);
      tuft.rotation.x = 0.35;
      cAdd(new THREE.SphereGeometry(0.16, 14, 12), '#ffe3c2', 0, 0.62, 0.56).scale.set(0.95, 0.75, 0.9);
      cAdd(new THREE.SphereGeometry(0.045, 10, 8), '#3a2620', 0, 0.68, 0.7, 0.35).scale.set(1.15, 0.8, 0.7);
      const cMouth = cAdd(new THREE.TorusGeometry(0.045, 0.011, 6, 12, Math.PI), '#9a4a3a', 0, 0.6, 0.69, 0.6);
      cMouth.rotation.z = Math.PI;
      for (const ex of [-0.12, 0.12]) {
        cAdd(new THREE.SphereGeometry(0.058, 12, 10), '#ffffff', ex, 0.8, 0.545, 0.3).scale.set(0.85, 1.15, 0.5);
        cAdd(new THREE.SphereGeometry(0.036, 12, 10), '#7a3410', ex, 0.8, 0.575, 0.25).scale.set(0.85, 1.2, 0.5);
        cAdd(new THREE.SphereGeometry(0.02, 10, 8), '#26221f', ex, 0.8, 0.595, 0.2).scale.set(0.85, 1.2, 0.5);
        cAdd(new THREE.SphereGeometry(0.012, 6, 6), '#ffffff', ex + 0.014, 0.835, 0.61, 0.15);
        cAdd(new THREE.SphereGeometry(0.04, 8, 8), '#f2a08c', ex * 1.8, 0.68, 0.5, 0.8).scale.set(1, 0.65, 0.4);
      }
      /* big curved flame tail, three tapering segments */
      const tailGroup = new THREE.Group(); tailGroup.position.set(0, 0.5, -0.38); comp.add(tailGroup);
      const tailSegs: any[] = [];
      [[0.2, 0, 0, '#e86a24', 0], [0.17, 0.22, -0.14, '#f78c3c', 0], [0.13, 0.46, -0.2, '#ffb03a', 0.5], [0.09, 0.68, -0.18, '#ffd54d', 0.9]].forEach(([r, y, z, col, glow]: any) => {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12),
          glow ? new THREE.MeshStandardMaterial({ color: col, emissive: '#ff9d00', emissiveIntensity: glow }) : mat(col, 0.8));
        seg.position.set(0, y, z); seg.scale.set(0.9, 1.25, 0.9); seg.castShadow = true;
        tailGroup.add(seg); tailSegs.push(seg);
      });
      comp.userData.tail = tailGroup; comp.userData.tailSegs = tailSegs;
      comp.scale.setScalar(1.25); return comp;
      };
      let shownPet = avatarRef.current.pet;
      let comp = makeCompanion(shownPet); scene.add(comp);
      const trailMat = new THREE.MeshStandardMaterial({ color: '#ffd54d', emissive: '#ffd54d', emissiveIntensity: 1.4, transparent: true, opacity: 0.95 });
      const trailSparks = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.13), trailMat); m.visible = false; scene.add(m); return m; });

      const npcMeshes = NPCS.map((n: any, i: number) => {
        const m = makePerson(['#7a5fa8', '#2e8b7a', '#c9577b', '#1668b8'][i % 4], ['#3a3238', '#e8b13d', '#2e8b7a', '#c9577b'][i % 4], i + 1);
        const marker = new THREE.Group();
        const markMat = new THREE.MeshStandardMaterial({ color: '#ffd54d', emissive: '#ff9d00', emissiveIntensity: 0.65 });
        const markBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24, 4, 8), markMat);
        markBar.position.y = 0.18; marker.add(markBar);
        const markDot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), markMat);
        markDot.position.y = -0.14; marker.add(markDot);
        marker.position.y = 2.15; m.add(marker); m.userData.marker = marker;
        m.position.set(n.x, 0, n.y); scene.add(m); return m;
      });
      const wanderMeshes = wanderersRef.current.map((w: any, i: number) => {
        const m = makePerson(['#2f7a3d', '#b5651d', '#5b7fb8'][i % 3], ['#6f4e28', '#33415c', '#7a2e3a'][i % 3], i + 7);
        scene.add(m); return m;
      });

      const resize = () => {
        const r = glCanvas.getBoundingClientRect();
        renderer.setSize(Math.max(300, r.width), Math.max(300, r.height), false);
        camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize); ro.observe(glCanvas);
      const camPos = new THREE.Vector3(posRef.current.x, 9.5, posRef.current.y + 13.5);
      let last = performance.now(); let shown = false;
      let prevPX = posRef.current.x; let prevPY = posRef.current.y; let walkPhase = 0;
      const daySky = new THREE.Color('#87ceeb'); const nightSky = new THREE.Color('#16233f'); const duskSky = new THREE.Color('#f2a56b');
      const frame3d = (now: number) => {
        if (disposed) return;
        raf = requestAnimationFrame(frame3d);
        const dt = Math.min(0.05, (now - last) / 1000); last = now;
        const p = posRef.current; const f = faceRef.current;
        if (avatarRef.current.girl !== shownGirl) {
          shownGirl = avatarRef.current.girl;
          scene.remove(player);
          player = makePerson('#e4572e', shownGirl ? '#c9577b' : '#1668b8', 0, shownGirl);
          player.scale.setScalar(1.16); scene.add(player);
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
        wanderersRef.current.forEach((w: any, i: number) => {
          const m = wanderMeshes[i]; if (!m) return;
          m.position.set(w.x, w.moving ? Math.abs(Math.sin(now / 140 + i)) * 0.04 : 0, w.y);
          m.rotation.y = Math.atan2(w.faceX, w.faceY);
          swingPerson(m, now / 130 + i * 2, w.moving ? 0.55 : Math.sin(now / 1000 + i) * 0.04);
        });
        npcMeshes.forEach((m: any, i: number) => { swingPerson(m, now / 1100 + i * 1.7, 0.06); m.rotation.y = Math.sin(now / 2400 + i * 1.7) * 0.5; if (m.userData.marker) m.userData.marker.position.y = 2.15 + Math.sin(now / 320 + i) * 0.09; });
        waterIM.position.y = Math.sin(now / 900) * 0.02; sparkIM.material.opacity = 0.4 + Math.sin(now / 500) * 0.2;
        camYawRef.current += viewRef.current.x * dt * 2.4;
        camHeightRef.current = Math.max(5, Math.min(15, camHeightRef.current - viewRef.current.y * dt * 7));
        const yaw = camYawRef.current; const camH = camHeightRef.current;
        const camDist = 17.5 - camH * 0.42;
        const target = new THREE.Vector3(p.x + Math.sin(yaw) * camDist, camH, p.y + Math.cos(yaw) * camDist);
        camPos.lerp(target, Math.min(1, dt * 6));
        camera.position.copy(camPos);
        camera.lookAt(p.x - Math.sin(yaw) * 2.8, 0.9, p.y - Math.cos(yaw) * 2.8);
        const mins = clockMinRef.current; const hour = mins / 60;
        const dayF = Math.max(0, Math.min(1, Math.sin(((hour - 6) / 12) * Math.PI)));
        const duskF = Math.max(0, 1 - Math.abs(hour - 18.5) / 1.6) + Math.max(0, 1 - Math.abs(hour - 6.5) / 1.6);
        const sky = nightSky.clone().lerp(daySky, dayF).lerp(duskSky, Math.min(0.55, duskF * 0.55));
        scene.background = sky; (scene.fog as any).color.copy(sky);
        sun.intensity = 0.25 + dayF * 1.75; hemi.intensity = 0.35 + dayF * 0.65;
        sun.position.set(p.x + 14, 20, p.y + 8); sun.target.position.set(p.x, 0, p.y);
        for (const { g, b } of buildingGroups) {
          const cx = b.x + b.w / 2; const cz = b.y + b.h / 2;
          const bx = cx - p.x; const bz = cz - p.y;
          const along = bx * Math.sin(yaw) + bz * Math.cos(yaw);
          const across = bx * Math.cos(yaw) - bz * Math.sin(yaw);
          const blocking = along > 0.5 && along < 11 && Math.abs(across) < b.w / 2 + 2.2;
          const targetO = blocking ? 0.16 : 1;
          g.traverse((o: any) => {
            if (!o.userData.noFade && o.material && typeof o.material.opacity === 'number') {
              o.material.opacity += (targetO - o.material.opacity) * Math.min(1, dt * 7);
              o.castShadow = o.material.opacity > 0.5;
            }
          });
          /* labels fade out when the camera is right on top of them (they'd fill the screen)
             and when far away in the fog */
          const label = g.userData.label;
          if (label) {
            const camD = Math.hypot(cx - camPos.x, 4.35 - camPos.y, cz - camPos.z);
            const near = Math.max(0, Math.min(1, (camD - 5) / 4));
            const far = Math.max(0, Math.min(1, (46 - camD) / 10));
            label.material.opacity = near * far;
            label.visible = label.material.opacity > 0.02;
          }
        }
        waterIM.position.y = Math.sin(now / 650) * 0.035;
        for (const cg of clouds) { cg.position.x += dt * 0.55; if (cg.position.x > MAP_W + 8) cg.position.x = -8; }
        renderer.render(scene, camera);
        if (!shown) {
          shown = true; glCanvas.style.opacity = '1';
          if (canvasRef.current) canvasRef.current.style.opacity = '0';
        }
      };
      raf = requestAnimationFrame(frame3d);
      (glCanvas as any).__cleanup3d = () => { ro.disconnect(); };
    })();
    return () => {
      disposed = true; cancelAnimationFrame(raf);
      if ((glCanvas as any).__cleanup3d) (glCanvas as any).__cleanup3d();
      if (renderer) renderer.dispose();
      glCanvas.style.opacity = '0';
      if (canvasRef.current) canvasRef.current.style.opacity = '1';
    };
  }, [started]);
}
