import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createAfterDraw, detectSoftwareWebGL, prefersReducedMotion } from '../lib/webgl';

const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _spinAxis = new THREE.Vector3(0.4, 1, 0.2).normalize();

export function HeroBackdrop3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0a0a0b, 0);

    const canvas = renderer.domElement;
    canvas.className = 'w-full h-full block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0b, 0.048);

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 4.6, 13.5);
    camera.lookAt(0, 0.15, -2);

    // Subtle undulating 3D wireframe terrain representing a spatial game-world viewport
    const gridW = 36;
    const gridD = 24;
    const segX = 42;
    const segZ = 28;
    const planeGeo = new THREE.PlaneGeometry(gridW, gridD, segX, segZ);
    planeGeo.rotateX(-Math.PI / 2);

    const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
    const baseY = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i += 1) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      // Slight gentle bowl rising subtly toward the sides/horizon
      const ridge =
        Math.sin(x * 0.24) * Math.cos(z * 0.26) * 0.55 +
        Math.min(Math.abs(x) * 0.055, 1.1) * Math.sin(z * 0.15 + 1.2);
      baseY[i] = ridge;
      posAttr.setY(i, ridge);
    }
    posAttr.needsUpdate = true;

    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xe5a93c,
      wireframe: true,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
    });
    const terrain = new THREE.Mesh(planeGeo, wireMat);
    terrain.position.set(0, -2.55, -2.5);
    scene.add(terrain);

    // Secondary muted structural cross-grid slightly below for depth layering
    const deepWireMat = new THREE.MeshBasicMaterial({
      color: 0xf3f1ed,
      wireframe: true,
      transparent: true,
      opacity: 0.032,
      depthWrite: false,
    });
    const deepTerrain = new THREE.Mesh(planeGeo, deepWireMat);
    deepTerrain.position.set(0, -3.25, -2.5);
    scene.add(deepTerrain);

    // Instanced floating amber & warm-ivory vertex beacons hovering above the terrain
    const nodeCount = 56;
    const nodeGeo = new THREE.OctahedronGeometry(0.085, 0);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    nodes.frustumCulled = false;

    const nodeSeeds = new Float32Array(nodeCount * 5);
    const amberColor = new THREE.Color(0xe5a93c);
    const ivoryColor = new THREE.Color(0xf3f1ed);
    for (let i = 0; i < nodeCount; i += 1) {
      const rx = (Math.random() - 0.5) * 26;
      const ry = Math.random() * 6.5 - 1.2;
      const rz = -Math.random() * 14 + 3.5;
      const speed = 0.25 + Math.random() * 0.55;
      const phase = Math.random() * Math.PI * 2;
      nodeSeeds[i * 5 + 0] = rx;
      nodeSeeds[i * 5 + 1] = ry;
      nodeSeeds[i * 5 + 2] = rz;
      nodeSeeds[i * 5 + 3] = speed;
      nodeSeeds[i * 5 + 4] = phase;

      const s = 0.65 + Math.random() * 0.9;
      _pos.set(rx, ry, rz);
      _scale.setScalar(s);
      _quat.identity();
      _mat4.compose(_pos, _quat, _scale);
      nodes.setMatrixAt(i, _mat4);

      _color.copy(i % 3 === 0 ? ivoryColor : amberColor);
      nodes.setColorAt(i, _color);
    }
    nodes.instanceMatrix.needsUpdate = true;
    if (nodes.instanceColor) nodes.instanceColor.needsUpdate = true;
    nodes.computeBoundingSphere();
    scene.add(nodes);

    // Subtle inclined spatial ring framing the upper-right horizon
    const orbitGeo = new THREE.TorusGeometry(6.8, 0.018, 8, 96);
    const orbitMat = new THREE.MeshBasicMaterial({
      color: 0xe5a93c,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
    orbitRing.position.set(5.4, 1.35, -7.5);
    orbitRing.rotation.set(Math.PI * 0.36, -0.32, 0.15);
    scene.add(orbitRing);

    const orbitGeo2 = new THREE.TorusGeometry(5.1, 0.012, 8, 80);
    const orbitMat2 = new THREE.MeshBasicMaterial({
      color: 0xf3f1ed,
      transparent: true,
      opacity: 0.075,
      depthWrite: false,
    });
    const orbitRing2 = new THREE.Mesh(orbitGeo2, orbitMat2);
    orbitRing2.position.copy(orbitRing.position);
    orbitRing2.rotation.set(-Math.PI * 0.25, 0.45, -0.2);
    scene.add(orbitRing2);

    const updateSize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    // Pointer + scroll tracking (non-blocking — reads window events)
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let scrollFactor = 0;

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerTarget.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerTarget.y = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };

    const handleScroll = () => {
      scrollFactor = THREE.MathUtils.clamp(window.scrollY / Math.max(window.innerHeight, 1), 0, 1.5);
    };

    let contextLost = false;
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
      if (!disposed) scheduleNext();
    };

    window.addEventListener('resize', updateSize, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let isVisible = true;
    let lastTime = performance.now();
    let elapsed = 0;

    const afterDraw = createAfterDraw(renderer.getContext(), (id) => {
      timerId = id;
    });

    const renderFrame = (dt: number) => {
      elapsed += dt;

      // Smooth pointer damping
      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 3.2, dt);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 3.2, dt);

      // Gentle camera parallax driven by pointer + scroll
      camera.position.x = pointerCurrent.x * 1.15;
      camera.position.y = 4.6 - pointerCurrent.y * 0.55 - scrollFactor * 0.9;
      camera.position.z = 13.5 - scrollFactor * 1.6;
      camera.lookAt(pointerCurrent.x * 0.4, 0.15 - pointerCurrent.y * 0.25, -2.5);

      // Terrain wave ripple
      for (let i = 0; i < posAttr.count; i += 1) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const wave =
          Math.sin(x * 0.35 + elapsed * 0.65) * 0.16 +
          Math.cos(z * 0.42 + elapsed * 0.48) * 0.14;
        posAttr.setY(i, baseY[i] + wave);
      }
      posAttr.needsUpdate = true;

      // Gently orbit rings
      orbitRing.rotation.z = 0.15 + elapsed * 0.08 + pointerCurrent.x * 0.08;
      orbitRing2.rotation.z = -0.2 - elapsed * 0.11 - pointerCurrent.y * 0.08;

      // Drift instanced vertex nodes
      for (let i = 0; i < nodeCount; i += 1) {
        const bx = nodeSeeds[i * 5 + 0];
        const by = nodeSeeds[i * 5 + 1];
        const bz = nodeSeeds[i * 5 + 2];
        const speed = nodeSeeds[i * 5 + 3];
        const phase = nodeSeeds[i * 5 + 4];
        _pos.set(
          bx + Math.sin(elapsed * speed * 0.45 + phase) * 0.35,
          by + Math.sin(elapsed * speed + phase) * 0.42,
          bz
        );
        _quat.setFromAxisAngle(_spinAxis, elapsed * speed + phase);
        const s = 0.65 + (Math.sin(elapsed * speed * 1.4 + phase) * 0.5 + 0.5) * 0.65;
        _scale.setScalar(s);
        _mat4.compose(_pos, _quat, _scale);
        nodes.setMatrixAt(i, _mat4);
      }
      nodes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    const scheduleNext = () => {
      if (disposed || contextLost || reduced || !isVisible) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed || contextLost || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      renderFrame(dt);
      scheduleNext();
    };

    // Pause animation when Hero scrolls out of view
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !isVisible) {
          isVisible = true;
          lastTime = performance.now();
          scheduleNext();
        } else {
          isVisible = visible;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    // Initial render
    renderFrame(0.016);
    if (!reduced) {
      scheduleNext();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      observer.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      planeGeo.dispose();
      wireMat.dispose();
      deepWireMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      orbitGeo.dispose();
      orbitMat.dispose();
      orbitGeo2.dispose();
      orbitMat2.dispose();
      renderer.dispose();

      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (fallback) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/70 to-transparent" />
      <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[#0A0A0B]/85 to-transparent" />
    </div>
  );
}
