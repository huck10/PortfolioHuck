import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RotateCcw } from 'lucide-react';
import { createAfterDraw, detectSoftwareWebGL, prefersReducedMotion } from '../lib/webgl';

type Shade = 'lit' | 'clay' | 'wireframe';
type LabTime = 'am' | 'pm';

function createChalkboardTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#254239';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 476, 220);
    ctx.fillStyle = '#F2F5F1';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FILIPINO SIGN LANGUAGE', 256, 76);
    ctx.font = '24px monospace';
    ctx.fillStyle = '#A8E6CF';
    ctx.fillText('A  B  C  D  E  F  G', 256, 134);
    ctx.fillStyle = '#FFE599';
    ctx.fillText('“MAGANDANG UMAGA!”', 256, 188);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function SignPalDiorama3D({ onToast }: { onToast?: (msg: string) => void }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [shade, setShade] = useState<Shade>('lit');
  const [labTime, setLabTime] = useState<LabTime>('am');
  const [webglFailed, setWebglFailed] = useState(false);

  const applyShadeRef = useRef<((s: Shade) => void) | null>(null);
  const applyTimeRef = useRef<((t: LabTime) => void) | null>(null);
  const waveRef = useRef<(() => void) | null>(null);
  const resetCamRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    applyShadeRef.current?.(shade);
  }, [shade]);

  useEffect(() => {
    applyTimeRef.current?.(labTime);
  }, [labTime]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0xf4ead8, 1);

    const canvas = renderer.domElement;
    canvas.className = 'w-full h-full block cursor-grab active:cursor-grabbing';
    canvas.setAttribute('aria-label', 'Interactive 3D My SignPal robot lab diorama');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf4ead8);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(7.6, 5.2, 8.8);

    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 4.5;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 1.5, 0);
    controls.update();

    resetCamRef.current = () => {
      camera.position.set(7.6, 5.2, 8.8);
      controls.target.set(0, 1.5, 0);
      controls.update();
    };

    const hemi = new THREE.HemisphereLight(0xfffaf0, 0xbca78e, 1.05);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.9);
    sun.position.set(6, 10, 7);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const geos: THREE.BufferGeometry[] = [];
    const mats: { mat: THREE.MeshStandardMaterial; lit: number }[] = [];
    const trackG = <T extends THREE.BufferGeometry>(g: T): T => {
      geos.push(g);
      return g;
    };
    const mkMat = (color: number, roughness = 0.8, metalness = 0.05) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      mats.push({ mat: m, lit: color });
      return m;
    };

    const floorWood = mkMat(0xc59a6c, 0.82);
    const wallCream = mkMat(0xf0e6d5, 0.9);
    const deskBrown = mkMat(0x7d5838, 0.8);
    const frameWood = mkMat(0x5b3f26, 0.84);
    const botBlue = mkMat(0x3b82f6, 0.34, 0.42);
    const botLight = mkMat(0xe2edf8, 0.38, 0.25);
    const jointDark = mkMat(0x283244, 0.45, 0.6);
    const visorGlow = mkMat(0x0f172a, 0.2, 0.5);
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const boardTex = createChalkboardTexture();
    const boardMat = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.88 });

    // Room plinth
    const floor = new THREE.Mesh(trackG(new THREE.BoxGeometry(8.6, 0.28, 7.2)), floorWood);
    floor.position.y = -0.14;
    floor.receiveShadow = true;
    scene.add(floor);

    const backWall = new THREE.Mesh(trackG(new THREE.BoxGeometry(8.6, 4.4, 0.26)), wallCream);
    backWall.position.set(0, 2.2, -3.47);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const sideWall = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.26, 4.4, 7.2)), wallCream);
    sideWall.position.set(-4.17, 2.2, 0);
    sideWall.receiveShadow = true;
    scene.add(sideWall);

    // Chalkboard on back wall
    const boardFrame = new THREE.Mesh(trackG(new THREE.BoxGeometry(4.4, 2.3, 0.14)), frameWood);
    boardFrame.position.set(0.3, 2.55, -3.28);
    scene.add(boardFrame);

    const boardFace = new THREE.Mesh(trackG(new THREE.PlaneGeometry(4.1, 2.0)), boardMat);
    boardFace.position.set(0.3, 2.55, -3.2);
    scene.add(boardFace);

    // Lab workbench on right
    const deskTop = new THREE.Mesh(trackG(new THREE.BoxGeometry(2.1, 0.12, 1.2)), deskBrown);
    deskTop.position.set(2.85, 1.0, -2.55);
    deskTop.castShadow = true;
    scene.add(deskTop);
    for (const dx of [1.95, 3.75]) {
      const leg = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.12, 1.0, 1.05)), frameWood);
      leg.position.set(dx, 0.5, -2.55);
      scene.add(leg);
    }

    // 3D SignPal Robot Companion (articulated wave arms!)
    const robot = new THREE.Group();
    robot.position.set(-0.2, 0, 0.45);

    for (const lx of [-0.34, 0.34]) {
      const leg = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.16, 0.19, 0.72, 10)), jointDark);
      leg.position.set(lx, 0.36, 0);
      leg.castShadow = true;
      robot.add(leg);
      const foot = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.38, 0.16, 0.52)), botBlue);
      foot.position.set(lx, 0.08, 0.08);
      robot.add(foot);
    }

    const torso = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.18, 1.12, 0.78)), botLight);
    torso.position.y = 1.28;
    torso.castShadow = true;
    robot.add(torso);

    const chestBadge = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.7, 0.44, 0.08)), botBlue);
    chestBadge.position.set(0, 1.32, 0.4);
    robot.add(chestBadge);

    const head = new THREE.Mesh(trackG(new THREE.BoxGeometry(1.04, 0.84, 0.8)), botBlue);
    head.position.y = 2.34;
    head.castShadow = true;
    robot.add(head);

    const visor = new THREE.Mesh(trackG(new THREE.BoxGeometry(0.84, 0.46, 0.06)), visorGlow);
    visor.position.set(0, 2.34, 0.41);
    robot.add(visor);

    for (const ex of [-0.2, 0.2]) {
      const eye = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.085, 10, 8)), eyeMat);
      eye.position.set(ex, 2.36, 0.45);
      robot.add(eye);
    }

    const ant = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.03, 0.04, 0.36, 6)), jointDark);
    ant.position.set(0, 2.94, 0);
    robot.add(ant);
    const antBulb = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.09, 10, 8)), eyeMat);
    antBulb.position.set(0, 3.16, 0);
    robot.add(antBulb);

    // Articulated right & left arms
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.76, 1.66, 0);
    const rUpper = new THREE.Mesh(trackG(new THREE.CylinderGeometry(0.14, 0.12, 0.78, 8)), botBlue);
    rUpper.position.y = -0.34;
    rUpper.castShadow = true;
    rightArmPivot.add(rUpper);
    const rHand = new THREE.Mesh(trackG(new THREE.SphereGeometry(0.18, 10, 8)), botLight);
    rHand.position.y = -0.78;
    rightArmPivot.add(rHand);
    robot.add(rightArmPivot);

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.76, 1.66, 0);
    const lUpper = rUpper.clone();
    leftArmPivot.add(lUpper);
    const lHand = rHand.clone();
    leftArmPivot.add(lHand);
    robot.add(leftArmPivot);

    scene.add(robot);

    let waveTimer = 0;
    waveRef.current = () => {
      waveTimer = 2.0;
      onToast?.('SignPal waved hello! (“Kumusta!”)');
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onPointerUp = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / Math.max(r.height, 1)) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.intersectObjects([torso, head], false).length > 0) {
        waveRef.current?.();
      }
    };
    canvas.addEventListener('pointerup', onPointerUp, { passive: true });

    applyTimeRef.current = (t: LabTime) => {
      if (t === 'am') {
        scene.background = new THREE.Color(0xf4ead8);
        renderer.setClearColor(0xf4ead8, 1);
        hemi.color.setHex(0xfffaf0);
        hemi.intensity = 1.05;
        sun.color.setHex(0xfff1d6);
        sun.intensity = 1.9;
      } else {
        scene.background = new THREE.Color(0x282d3d);
        renderer.setClearColor(0x282d3d, 1);
        hemi.color.setHex(0x6b81b5);
        hemi.intensity = 0.72;
        sun.color.setHex(0xffb478);
        sun.intensity = 1.5;
      }
    };

    applyShadeRef.current = (s: Shade) => {
      const isWire = s === 'wireframe';
      const isClay = s === 'clay';
      for (const e of mats) {
        e.mat.wireframe = isWire;
        e.mat.color.setHex(isClay ? 0xc8c6c2 : e.lit);
      }
      eyeMat.wireframe = isWire;
      boardMat.wireframe = isWire;
      boardMat.map = isClay ? null : boardTex;
      boardMat.color.setHex(isClay ? 0xb4b2ad : 0xffffff);
      boardMat.needsUpdate = true;
    };

    const updateSize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });

    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let tAccum = 0;
    let last = performance.now();
    const afterDraw = createAfterDraw(renderer.getContext(), (id) => {
      timerId = id;
    });

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduced) tAccum += dt;

      robot.position.y = Math.sin(tAccum * 2.0) * 0.05;
      head.rotation.y = Math.sin(tAccum * 0.9) * 0.14;
      if (waveTimer > 0) {
        waveTimer = Math.max(0, waveTimer - dt);
        rightArmPivot.rotation.z = 2.4 + Math.sin(tAccum * 12) * 0.35;
        leftArmPivot.rotation.z = -0.25;
      } else {
        rightArmPivot.rotation.z = THREE.MathUtils.damp(
          rightArmPivot.rotation.z,
          0.18 + Math.sin(tAccum * 1.8) * 0.08,
          6,
          dt
        );
        leftArmPivot.rotation.z = -0.18 - Math.sin(tAccum * 1.8) * 0.08;
      }

      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('resize', updateSize);
      canvas.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      boardTex.dispose();
      boardMat.dispose();
      eyeMat.dispose();
      envTex.dispose();
      for (const m of mats) m.mat.dispose();
      for (const g of geos) g.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
    };
  }, [onToast]);

  return (
    <div className="bento-card overflow-hidden">
      <div className="relative h-[460px] sm:h-[520px] lg:h-[590px] w-full bg-[#F4EAD8] overflow-hidden">
        <div ref={mountRef} className="w-full h-full" />
        <div className="absolute top-3 left-3 px-3 py-1.5 rounded-[12px] bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--navy)] font-medium pointer-events-none">
          Click the SignPal robot to wave · Toggle AM / PM scene lighting
        </div>
        {webglFailed && (
          <div className="absolute inset-0 grid place-items-center bg-[var(--paper)] text-[var(--muted)] text-sm">
            WebGL unavailable in this browser.
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[var(--paper)] border-t border-[var(--line)]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)] mr-1">
              Shade
            </span>
            {(['lit', 'clay', 'wireframe'] as Shade[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setShade(m)}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium capitalize border cursor-pointer transition-colors ${
                  shade === m
                    ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--navy)]'
                    : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)] mr-1">
              Scene
            </span>
            {(['am', 'pm'] as LabTime[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setLabTime(t)}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium uppercase border cursor-pointer transition-colors ${
                  labTime === t
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                    : 'bg-[var(--cream)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--navy)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => waveRef.current?.()}
            className="min-h-[34px] px-3.5 py-1 rounded-full text-xs font-semibold bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] cursor-pointer"
          >
            Wave Robot
          </button>
          <button
            type="button"
            onClick={() => resetCamRef.current?.()}
            aria-label="Reset camera"
            className="min-h-[34px] w-[34px] rounded-full grid place-items-center bg-[var(--cream)] border border-[var(--line)] text-[var(--navy)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
