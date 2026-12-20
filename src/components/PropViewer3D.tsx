import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createAfterDraw, detectSoftwareWebGL, prefersReducedMotion } from '../lib/webgl';

type PropId = 'chair' | 'table' | 'trash-bag' | 'one-way-sign' | 'kalesa';
type PropShade = 'lit' | 'clay' | 'wireframe';

interface PropSpec {
  id: PropId;
  name: string;
  role: string;
  description: string;
  parts: string;
}

const PROPS: PropSpec[] = [
  {
    id: 'chair',
    name: 'Vintage Chair',
    role: 'Disguiseable Prop · Hider',
    description: 'An old wooden chair, worn smooth by years of family use.',
    parts: '9-part wooden slat frame + curved armrests',
  },
  {
    id: 'table',
    name: 'Table',
    role: 'Disguiseable Prop · Hider',
    description: 'A well-worn table that has seen many meals and conversations.',
    parts: '7-part tabletop, apron, and braced legs',
  },
  {
    id: 'trash-bag',
    name: 'Trash Bag',
    role: 'Disguiseable Prop · Hider',
    description: 'A tied plastic bag of household waste, left out for collection.',
    parts: '6-part sculpted sack + gathered knot & ties',
  },
  {
    id: 'one-way-sign',
    name: 'One-Way Signage',
    role: 'Disguiseable Prop · Hider',
    description: 'A street sign that directs the flow of traffic along Barlin Street.',
    parts: '5-part weighted concrete base, pole & decal board',
  },
  {
    id: 'kalesa',
    name: 'Kalesa',
    role: 'Landmark Prop · Street',
    description: 'Traditional Filipino horse-drawn carriage parked along the Barlin curb.',
    parts: 'Spoked wheels, cab body, canopy arch & shafts',
  },
];

function createSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#E6D66E';
    ctx.fillRect(0, 0, 256, 192);
    ctx.strokeStyle = '#2B2B2E';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 236, 172);
    ctx.fillStyle = '#1E1E22';
    ctx.fillRect(46, 80, 118, 32);
    ctx.beginPath();
    ctx.moveTo(156, 50);
    ctx.lineTo(214, 96);
    ctx.lineTo(156, 142);
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ONE WAY', 128, 44);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function PropViewer3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<PropId>('chair');
  const [shade, setShade] = useState<PropShade>('lit');
  const [webglFailed, setWebglFailed] = useState(false);

  const selectPropRef = useRef<((id: PropId) => void) | null>(null);
  const applyShadeRef = useRef<((s: PropShade) => void) | null>(null);

  useEffect(() => {
    selectPropRef.current?.(activeId);
  }, [activeId]);

  useEffect(() => {
    applyShadeRef.current?.(shade);
  }, [shade]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x1f2229, 1);

    const canvas = renderer.domElement;
    canvas.className = 'w-full h-full block cursor-grab active:cursor-grabbing';
    canvas.setAttribute('aria-label', 'Interactive 3D prop inspector for D.A.L.D.A.L');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1f2229);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(2.4, 1.85, 2.8);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.minDistance = 1.8;
    controls.maxDistance = 5.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 0.55, 0);
    controls.autoRotate = !reduced && !isSoftwareGl;
    controls.autoRotateSpeed = 1.8;
    controls.update();

    const hemi = new THREE.HemisphereLight(0xf6f4ee, 0x2f333f, 1.1);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff1d8, 2.1);
    key.position.set(3, 5, 4);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.left = -2;
    key.shadow.camera.right = 2;
    key.shadow.camera.top = 2;
    key.shadow.camera.bottom = -2;
    key.shadow.bias = -0.0005;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fa6ff, 0.75);
    rim.position.set(-3, 2.5, -3);
    scene.add(rim);

    const geos: THREE.BufferGeometry[] = [];
    const mats: { mat: THREE.MeshStandardMaterial; lit: number }[] = [];
    const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
      geos.push(g);
      return g;
    };
    const mkMat = (color: number, roughness = 0.78, metalness = 0.05) => {
      const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      mats.push({ mat, lit: color });
      return mat;
    };

    // Turntable pedestal
    const stageMat = new THREE.MeshStandardMaterial({ color: 0x2c313c, roughness: 0.9, metalness: 0.08 });
    const stageRingMat = new THREE.MeshStandardMaterial({ color: 0x3b6bff, roughness: 0.4, metalness: 0.4 });
    const stage = new THREE.Mesh(trackG(new THREE.CylinderGeometry(1.15, 1.25, 0.08, 32)), stageMat);
    stage.position.y = -0.04;
    stage.receiveShadow = true;
    scene.add(stage);

    const ring = new THREE.Mesh(trackG(new THREE.TorusGeometry(1.14, 0.015, 8, 48)), stageRingMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    // Materials for props
    const woodWarm = mkMat(0xa57c4b, 0.78, 0.02);
    const woodDark = mkMat(0x5c4226, 0.84, 0.02);
    const plasticDark = mkMat(0x3a3d42, 0.46, 0.08);
    const metalDark = mkMat(0x2d3036, 0.42, 0.72);
    const brass = mkMat(0xb89146, 0.35, 0.78);
    const concrete = mkMat(0xcac5bc, 0.9, 0.02);
    const signYellow = mkMat(0xd9c75a, 0.65, 0.12);
    const kalesaCanopy = mkMat(0x4a3d33, 0.85, 0.04);

    const signTex = createSignTexture();
    const signFaceMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6, metalness: 0.08 });

    const propGroups = new Map<PropId, THREE.Group>();

    // 1. Vintage Chair
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.56, 0.06, 0.52)), woodWarm);
    seat.position.y = 0.46;
    seat.castShadow = true;
    chair.add(seat);
    for (const [lx, lz] of [[-0.23, -0.21], [0.23, -0.21], [-0.23, 0.21], [0.23, 0.21]]) {
      const leg = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.055, 0.46, 0.055)), woodDark);
      leg.position.set(lx, 0.23, lz);
      leg.castShadow = true;
      chair.add(leg);
    }
    const backL = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.055, 0.58, 0.055)), woodDark);
    backL.position.set(-0.23, 0.75, -0.21);
    backL.rotation.x = -0.08;
    backL.castShadow = true;
    chair.add(backL);
    const backR = backL.clone();
    backR.position.x = 0.23;
    chair.add(backR);
    const backPanel = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.46, 0.44, 0.04)), woodWarm);
    backPanel.position.set(0, 0.8, -0.22);
    backPanel.rotation.x = -0.08;
    backPanel.castShadow = true;
    chair.add(backPanel);
    for (const ax of [-0.25, 0.25]) {
      const arm = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.05, 0.04, 0.44)), woodDark);
      arm.position.set(ax, 0.68, 0);
      arm.castShadow = true;
      chair.add(arm);
      const armPost = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.045, 0.22, 0.045)), woodDark);
      armPost.position.set(ax, 0.57, 0.19);
      chair.add(armPost);
    }
    propGroups.set('chair', chair);
    scene.add(chair);

    // 2. Table
    const table = new THREE.Group();
    const top = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.18, 0.07, 0.72)), woodWarm);
    top.position.y = 0.72;
    top.castShadow = true;
    table.add(top);
    const apron = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.04, 0.08, 0.58)), woodDark);
    apron.position.y = 0.65;
    table.add(apron);
    for (const [lx, lz] of [[-0.48, -0.25], [0.48, -0.25], [-0.48, 0.25], [0.48, 0.25]]) {
      const leg = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.06, 0.7, 0.06)), woodDark);
      leg.position.set(lx, 0.35, lz);
      leg.castShadow = true;
      table.add(leg);
    }
    propGroups.set('table', table);
    scene.add(table);

    // 3. Trash Bag
    const bag = new THREE.Group();
    const bagBase = new THREE.Mesh(trackG(new THREE.DodecahedronGeometry(0.36, 1)), plasticDark);
    bagBase.scale.set(1.05, 0.88, 0.98);
    bagBase.position.y = 0.3;
    bagBase.castShadow = true;
    bag.add(bagBase);
    const lump1 = new THREE.Mesh(trackG(new THREE.DodecahedronGeometry(0.24, 1)), plasticDark);
    lump1.position.set(0.14, 0.24, 0.1);
    bag.add(lump1);
    const lump2 = new THREE.Mesh(trackG(new THREE.DodecahedronGeometry(0.22, 1)), plasticDark);
    lump2.position.set(-0.14, 0.26, -0.08);
    bag.add(lump2);
    const neck = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.075, 0.16, 0.18, 10)), plasticDark);
    neck.position.y = 0.62;
    bag.add(neck);
    const earL = new THREE.Mesh(trackG(new THREE.ConeGeometry(0.08, 0.2, 6)), plasticDark);
    earL.position.set(-0.07, 0.75, 0);
    earL.rotation.z = 0.52;
    bag.add(earL);
    const earR = earL.clone();
    earR.position.x = 0.07;
    earR.rotation.z = -0.52;
    bag.add(earR);
    propGroups.set('trash-bag', bag);
    scene.add(bag);

    // 4. One-Way Signage
    const sign = new THREE.Group();
    const base = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.26, 0.31, 0.14, 12)), concrete);
    base.position.y = 0.07;
    base.castShadow = true;
    sign.add(base);
    const pole = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.032, 0.038, 1.38, 10)), signYellow);
    pole.position.y = 0.8;
    pole.castShadow = true;
    sign.add(pole);
    const board = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.68, 0.5, 0.045)), signYellow);
    board.position.set(0, 1.24, 0);
    board.castShadow = true;
    sign.add(board);
    const face = new THREE.Mesh(trackG(new THREE.PlaneGeometry(0.64, 0.46)), signFaceMat);
    face.position.set(0, 1.24, 0.025);
    sign.add(face);
    const faceB = face.clone();
    faceB.rotation.y = Math.PI;
    faceB.position.z = -0.025;
    sign.add(faceB);
    propGroups.set('one-way-sign', sign);
    scene.add(sign);

    // 5. Kalesa carriage
    const kalesa = new THREE.Group();
    kalesa.scale.setScalar(0.86);
    const wheelRimGeo = trackG(new THREE.TorusGeometry(0.38, 0.028, 8, 24));
    const spokeGeo = trackG(new THREE.CylinderGeometry(0.012, 0.012, 0.74, 5));
    for (const wx of [-0.46, 0.46]) {
      const wg = new THREE.Group();
      wg.position.set(wx, 0.4, -0.04);
      wg.rotation.y = Math.PI / 2;
      const rimMesh = new THREE.Mesh(wheelRimGeo, woodDark);
      rimMesh.castShadow = true;
      wg.add(rimMesh);
      const hub = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 10)), brass);
      hub.rotation.x = Math.PI / 2;
      wg.add(hub);
      for (let i = 0; i < 4; i += 1) {
        const sp = new THREE.Mesh(spokeGeo, metalDark);
        sp.rotation.z = (i * Math.PI) / 4;
        wg.add(sp);
      }
      kalesa.add(wg);
    }
    const axle = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.028, 0.028, 0.96, 8)), metalDark);
    axle.rotation.z = Math.PI / 2;
    axle.position.set(0, 0.4, -0.04);
    kalesa.add(axle);
    const floor = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.76, 0.08, 0.92)), woodDark);
    floor.position.set(0, 0.49, -0.04);
    floor.castShadow = true;
    kalesa.add(floor);
    const cabBack = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.76, 0.56, 0.1)), woodWarm);
    cabBack.position.set(0, 0.78, -0.45);
    cabBack.castShadow = true;
    kalesa.add(cabBack);
    for (const sx of [-0.36, 0.36]) {
      const side = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.06, 0.36, 0.62)), woodWarm);
      side.position.set(sx, 0.68, -0.18);
      kalesa.add(side);
      const postF = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.018, 0.018, 0.92, 6)), metalDark);
      postF.position.set(sx, 0.98, 0.25);
      kalesa.add(postF);
      const postB = postF.clone();
      postB.position.z = -0.42;
      kalesa.add(postB);
      const shaft = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.024, 0.026, 1.05, 6)), woodDark);
      shaft.rotation.x = Math.PI / 2 + 0.08;
      shaft.position.set(sx * 0.88, 0.54, 0.74);
      kalesa.add(shaft);
    }
    const canopy = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.84, 0.12, 0.88)), kalesaCanopy);
    canopy.position.set(0, 1.46, -0.08);
    canopy.castShadow = true;
    kalesa.add(canopy);
    const canopyArch = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.42, 0.42, 0.88, 12, 1, false, 0, Math.PI)), kalesaCanopy);
    canopyArch.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    canopyArch.scale.set(1, 1, 0.26);
    canopyArch.position.set(0, 1.5, -0.08);
    kalesa.add(canopyArch);
    propGroups.set('kalesa', kalesa);
    scene.add(kalesa);

    const setActive = (id: PropId) => {
      for (const [keyId, group] of propGroups.entries()) {
        group.visible = keyId === id;
      }
      if (id === 'one-way-sign') {
        controls.target.set(0, 0.76, 0);
      } else if (id === 'kalesa') {
        controls.target.set(0, 0.68, 0);
      } else {
        controls.target.set(0, 0.46, 0);
      }
    };
    selectPropRef.current = setActive;
    setActive('chair');

    const applyShade = (s: PropShade) => {
      const isWire = s === 'wireframe';
      const isClay = s === 'clay';
      for (const entry of mats) {
        entry.mat.wireframe = isWire;
        entry.mat.color.setHex(isClay ? 0xc8c6c2 : entry.lit);
      }
      signFaceMat.wireframe = isWire;
      signFaceMat.map = isClay ? null : signTex;
      signFaceMat.color.setHex(isClay ? 0xbcbab5 : 0xffffff);
      signFaceMat.needsUpdate = true;
    };
    applyShadeRef.current = applyShade;

    const updateSize = () => {
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });

    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    const afterDraw = createAfterDraw(renderer.getContext(), (id) => {
      timerId = id;
    });

    const scheduleNext = () => {
      if (disposed) return;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };
    const tick = () => {
      if (disposed) return;
      controls.update();
      renderer.render(scene, camera);
      scheduleNext();
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('resize', updateSize);
      controls.dispose();
      signTex.dispose();
      signFaceMat.dispose();
      stageMat.dispose();
      stageRingMat.dispose();
      envTex.dispose();
      for (const m of mats) m.mat.dispose();
      for (const g of geos) g.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
    };
  }, []);

  const current = PROPS.find((p) => p.id === activeId) ?? PROPS[0];

  return (
    <div className="rounded-[18px] border border-[var(--line)] overflow-hidden bg-[var(--cream)]">
      <div className="grid grid-cols-1 md:grid-cols-12">
        <div className="md:col-span-7 relative h-[260px] sm:h-[300px] bg-[#1f2229]">
          <div ref={mountRef} className="w-full h-full" />
          <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
            {(['lit', 'clay', 'wireframe'] as PropShade[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setShade(mode)}
                aria-pressed={shade === mode}
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-mono capitalize cursor-pointer border transition-colors ${
                  shade === mode
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[#14161c]/85 text-white/80 border-white/15 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          {webglFailed && (
            <div className="absolute inset-0 grid place-items-center bg-[#1f2229] text-white/80 text-xs p-4 text-center">
              WebGL is disabled in this browser.
            </div>
          )}
        </div>

        <div className="md:col-span-5 p-4 flex flex-col justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-ink)]">
              {current.role}
            </p>
            <h4 className="text-base font-bold text-[var(--navy)]">{current.name}</h4>
            <p className="text-xs leading-relaxed text-[var(--muted)]">{current.description}</p>
            <p className="text-[11px] font-mono text-[var(--navy)]/75 pt-1">{current.parts}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PROPS.map((prop) => (
              <button
                key={prop.id}
                type="button"
                onClick={() => setActiveId(prop.id)}
                aria-pressed={activeId === prop.id}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                  activeId === prop.id
                    ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                    : 'bg-[var(--white)] text-[var(--muted)] border-[var(--line)] hover:border-[var(--line-strong)] hover:text-[var(--navy)]'
                }`}
              >
                {prop.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
