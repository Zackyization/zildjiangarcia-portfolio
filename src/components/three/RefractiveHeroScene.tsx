"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "@/components/theme/ThemeProvider";

interface RefractiveHeroSceneProps {
  glbUrl?: string;
  className?: string;
}

function createCrtScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#08090c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle architectural coordinate grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 32; x < canvas.width; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 32; y < canvas.height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Header rule + signal dot
    ctx.fillStyle = "#ff1e38";
    ctx.fillRect(36, 36, 12, 12);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px monospace";
    ctx.fillText("SYS.1994 // READY", 60, 49);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.beginPath();
    ctx.moveTo(36, 68);
    ctx.lineTo(476, 68);
    ctx.stroke();

    // Minimal retro snake / wireframe graphic inside CRT
    ctx.strokeStyle = "rgba(255, 30, 56, 0.9)";
    ctx.lineWidth = 8;
    ctx.lineCap = "square";
    ctx.beginPath();
    ctx.moveTo(84, 210);
    ctx.lineTo(188, 210);
    ctx.lineTo(188, 138);
    ctx.lineTo(296, 138);
    ctx.lineTo(296, 186);
    ctx.lineTo(356, 186);
    ctx.stroke();

    // Pixel target snack
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(408, 174, 24, 24);

    // Bottom status bar
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.font = "16px monospace";
    ctx.fillText("DESIGN  CODE  PLAY", 36, 312);
    ctx.fillStyle = "#ff1e38";
    ctx.fillRect(420, 298, 56, 14);

    // Subtle CRT scanlines
    ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
    for (let y = 0; y < canvas.height; y += 4) {
      ctx.fillRect(0, y, canvas.width, 1.5);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function StaticArchitecturalFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 360 280"
        className="h-56 w-72 sm:h-64 sm:w-80"
        aria-hidden="true"
      >
        <rect
          x="74"
          y="24"
          width="212"
          height="136"
          fill="none"
          stroke="var(--ink-muted)"
          strokeWidth="1.5"
        />
        <rect
          x="92"
          y="40"
          width="176"
          height="100"
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth="1.5"
        />
        <rect
          x="56"
          y="164"
          width="248"
          height="32"
          fill="none"
          stroke="var(--ink-muted)"
          strokeWidth="1.5"
        />
        <rect
          x="104"
          y="212"
          width="152"
          height="42"
          rx="21"
          fill="none"
          stroke="var(--ink-primary)"
          strokeWidth="1.5"
        />
        <circle cx="222" cy="233" r="6" fill="var(--accent)" />
      </svg>
    </div>
  );
}

export function RefractiveHeroScene({
  glbUrl,
  className = "",
}: RefractiveHeroSceneProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef(theme);
  const renderOnceRef = useRef<(() => void) | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
    renderOnceRef.current?.();
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setFallbackMode(true));
      return;
    }

    const width = container.clientWidth || 460;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.72, 6.1);
    camera.lookAt(0, -0.08, 0.15);

    // Three-point architectural lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, 1.05);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4.0, 5.2, 4.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd8dde8, 0.9);
    fillLight.position.set(-4.5, 2.5, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xff1e38, 1.45);
    rimLight.position.set(-3.5, 1.2, -4.0);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const retroGroup = new THREE.Group();
    retroGroup.position.set(0, -0.1, -0.1);
    rootGroup.add(retroGroup);

    // Track geometries and materials for clean unmount disposal
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const shellMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e2027,
        roughness: 0.42,
        metalness: 0.16,
      }),
    );
    const panelDarkMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x111216,
        roughness: 0.5,
        metalness: 0.2,
      }),
    );
    const keycapMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x2b2e37,
        roughness: 0.38,
        metalness: 0.12,
      }),
    );
    const accentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff1e38,
        emissive: 0xb50c22,
        emissiveIntensity: 0.95,
        roughness: 0.28,
        metalness: 0.2,
      }),
    );
    const contrastBtnMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6e8ed,
        roughness: 0.35,
        metalness: 0.15,
      }),
    );
    const wireMat = trackMat(
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3,
      }),
    );
    const cableMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x23262e,
        roughness: 0.55,
        metalness: 0.1,
      }),
    );

    const crtTexture = createCrtScreenTexture();
    const crtMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: crtTexture,
      }),
    );

    const addBoxWithWire = (
      parent: THREE.Object3D,
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
      pos: [number, number, number],
      rot?: [number, number, number],
    ) => {
      const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      if (rot) mesh.rotation.set(rot[0], rot[1], rot[2]);
      const edges = new THREE.LineSegments(
        trackGeo(new THREE.EdgesGeometry(geo)),
        wireMat,
      );
      mesh.add(edges);
      parent.add(mesh);
      return mesh;
    };

    // 1. Desktop Base Unit
    addBoxWithWire(retroGroup, 2.15, 0.36, 1.48, shellMat, [0, -0.44, -0.25]);
    // Floppy drive bay & eject notch
    addBoxWithWire(
      retroGroup,
      0.56,
      0.06,
      0.04,
      panelDarkMat,
      [0.52, -0.42, 0.49],
    );
    // Air vent grooves
    for (let i = 0; i < 4; i++) {
      const vent = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.11, 0.18, 0.03)),
        panelDarkMat,
      );
      vent.position.set(-0.78 + i * 0.16, -0.44, 0.49);
      retroGroup.add(vent);
    }
    // Red power LED
    const powerLed = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.06, 0.035, 0.04)),
      accentMat,
    );
    powerLed.position.set(0.88, -0.42, 0.49);
    retroGroup.add(powerLed);

    // 2. CRT Monitor + Neck + Rear Hump + Glowing Screen
    const neck = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 0.14, 24)),
      panelDarkMat,
    );
    neck.position.set(0, -0.2, -0.24);
    retroGroup.add(neck);

    addBoxWithWire(retroGroup, 1.84, 1.4, 0.9, shellMat, [0, 0.56, -0.18]);
    // Classic CRT tapered back housing
    addBoxWithWire(retroGroup, 1.24, 0.94, 0.5, shellMat, [0, 0.54, -0.86]);
    // Recessed screen frame
    addBoxWithWire(
      retroGroup,
      1.52,
      1.08,
      0.08,
      panelDarkMat,
      [0, 0.58, 0.25],
    );

    const screenMesh = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.38, 0.95)),
      crtMat,
    );
    screenMesh.position.set(0, 0.58, 0.3);
    retroGroup.add(screenMesh);

    // Tiny CRT chin power button
    const crtBtn = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.09, 0.04, 0.04)),
      accentMat,
    );
    crtBtn.position.set(0.68, -0.04, 0.28);
    retroGroup.add(crtBtn);

    // 3. Mechanical Keyboard (left-center front)
    const keyboardGroup = new THREE.Group();
    keyboardGroup.position.set(-0.26, -0.58, 0.95);
    keyboardGroup.rotation.set(0.14, 0.12, 0);
    retroGroup.add(keyboardGroup);

    addBoxWithWire(keyboardGroup, 1.86, 0.1, 0.68, shellMat, [0, 0, 0]);
    const keyGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.045, 0.1));
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 12; col++) {
        // Leave bottom center clear for the wide spacebar
        if (row === 3 && col >= 3 && col <= 7) continue;
        const isEsc = row === 0 && col === 0;
        const isEnter = row === 2 && col === 11;
        const cap = new THREE.Mesh(
          keyGeo,
          isEsc || isEnter ? accentMat : keycapMat,
        );
        cap.position.set(-0.77 + col * 0.14, 0.065, -0.2 + row * 0.13);
        keyboardGroup.add(cap);
      }
    }
    // Spacebar
    const spacebar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.66, 0.045, 0.1)),
      keycapMat,
    );
    spacebar.position.set(-0.07, 0.065, -0.2 + 3 * 0.13);
    keyboardGroup.add(spacebar);

    // Keyboard cable curving back to desktop unit
    const kbCableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.28, -0.56, 0.62),
      new THREE.Vector3(-0.32, -0.52, 0.42),
      new THREE.Vector3(-0.2, -0.46, 0.22),
    ]);
    const kbCable = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(kbCableCurve, 16, 0.022, 8, false)),
      cableMat,
    );
    retroGroup.add(kbCable);

    // 4. SNES-Inspired Gamepad (foreground right, angled toward viewer)
    const padGroup = new THREE.Group();
    padGroup.position.set(1.06, -0.45, 1.25);
    padGroup.rotation.set(-0.46, -0.34, 0.06);
    retroGroup.add(padGroup);

    const bodyDepth = 0.14;
    // Center bridge
    addBoxWithWire(
      padGroup,
      0.86,
      0.44,
      bodyDepth,
      shellMat,
      [0, 0, 0],
    );
    // Left and right rounded handle discs (classic SNES dog-bone silhouette)
    const podGeo = trackGeo(
      new THREE.CylinderGeometry(0.28, 0.28, bodyDepth, 28),
    );
    const podEdgeGeo = trackGeo(new THREE.EdgesGeometry(podGeo));
    [-0.43, 0.43].forEach((xPos) => {
      const pod = new THREE.Mesh(podGeo, shellMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(xPos, -0.02, 0);
      pod.add(new THREE.LineSegments(podEdgeGeo, wireMat));
      padGroup.add(pod);
    });

    // Top shoulder bumpers (L / R)
    [-0.4, 0.4].forEach((xPos) => {
      addBoxWithWire(
        padGroup,
        0.26,
        0.04,
        0.1,
        panelDarkMat,
        [xPos, 0.25, -0.01],
      );
    });

    // Left dark circular D-pad recess + Cross D-pad
    const padWellGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.02, 24));
    const leftWell = new THREE.Mesh(padWellGeo, panelDarkMat);
    leftWell.rotation.x = Math.PI / 2;
    leftWell.position.set(-0.43, -0.01, bodyDepth / 2 + 0.005);
    padGroup.add(leftWell);

    const dpadH = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.22, 0.075, 0.045)),
      contrastBtnMat,
    );
    dpadH.position.set(-0.43, -0.01, bodyDepth / 2 + 0.028);
    const dpadV = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.075, 0.22, 0.045)),
      contrastBtnMat,
    );
    dpadV.position.set(-0.43, -0.01, bodyDepth / 2 + 0.028);
    padGroup.add(dpadH, dpadV);

    // Center angled SELECT & START pills
    const pillBtnGeo = trackGeo(new THREE.BoxGeometry(0.11, 0.036, 0.03));
    [-0.085, 0.085].forEach((xPos) => {
      const btn = new THREE.Mesh(pillBtnGeo, panelDarkMat);
      btn.position.set(xPos, -0.05, bodyDepth / 2 + 0.012);
      btn.rotation.z = 0.45;
      padGroup.add(btn);
    });

    // Right circular button well + 4 diamond ABXY face buttons
    const rightWell = new THREE.Mesh(padWellGeo, panelDarkMat);
    rightWell.rotation.x = Math.PI / 2;
    rightWell.position.set(0.43, -0.01, bodyDepth / 2 + 0.005);
    padGroup.add(rightWell);

    const faceBtnGeo = trackGeo(
      new THREE.CylinderGeometry(0.048, 0.048, 0.04, 18),
    );
    const buttonLayout: Array<[number, number, THREE.Material]> = [
      [0.43, 0.085, contrastBtnMat], // X (top)
      [0.335, -0.01, contrastBtnMat], // Y (left)
      [0.525, -0.01, accentMat], // A (right - vivid red)
      [0.43, -0.105, accentMat], // B (bottom - vivid red)
    ];
    buttonLayout.forEach(([bx, by, bMat]) => {
      const btn = new THREE.Mesh(faceBtnGeo, bMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(bx, by, bodyDepth / 2 + 0.022);
      padGroup.add(btn);
    });

    // Controller cord curving back to the desktop tower
    const padCableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.98, -0.34, 1.12),
      new THREE.Vector3(1.12, -0.48, 0.72),
      new THREE.Vector3(0.86, -0.44, 0.32),
    ]);
    const padCable = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(padCableCurve, 20, 0.02, 8, false)),
      cableMat,
    );
    retroGroup.add(padCable);

    // Optional Blender .glb slot preserved
    let customModel: THREE.Object3D | null = null;
    let disposed = false;
    if (glbUrl) {
      import("three/examples/jsm/loaders/GLTFLoader.js")
        .then(({ GLTFLoader }) => {
          if (disposed) return;
          const loader = new GLTFLoader();
          loader.load(
            glbUrl,
            (gltf) => {
              if (disposed) return;
              customModel = gltf.scene;
              const box = new THREE.Box3().setFromObject(customModel);
              const size = box.getSize(new THREE.Vector3());
              const center = box.getCenter(new THREE.Vector3());
              const maxDim = Math.max(size.x, size.y, size.z) || 1;
              const scale = 2.6 / maxDim;
              customModel.scale.setScalar(scale);
              customModel.position.sub(center.multiplyScalar(scale));
              retroGroup.visible = false;
              rootGroup.add(customModel);
            },
            undefined,
            () => {},
          );
        })
        .catch(() => {});
    }

    const syncThemeMaterials = () => {
      const isLight = themeRef.current === "light";
      shellMat.color.setHex(isLight ? 0xe7e9ee : 0x1e2027);
      panelDarkMat.color.setHex(isLight ? 0x202229 : 0x0f1014);
      keycapMat.color.setHex(isLight ? 0x343844 : 0x2d303a);
      accentMat.color.setHex(isLight ? 0xd90429 : 0xff1e38);
      accentMat.emissive.setHex(isLight ? 0x6e0014 : 0xb50c22);
      accentMat.emissiveIntensity = isLight ? 0.55 : 1.05;
      contrastBtnMat.color.setHex(isLight ? 0x14161b : 0xf1f3f5);
      wireMat.color.setHex(isLight ? 0x0a0a0a : 0xffffff);
      wireMat.opacity = isLight ? 0.26 : 0.28;
      cableMat.color.setHex(isLight ? 0x2a2d36 : 0x262932);
    };

    // Pointer interaction (base 3/4 sculptural angle + drag orbit)
    const baseRotX = 0.06;
    const baseRotY = -0.34;
    let targetRotX = baseRotX;
    let targetRotY = baseRotY;
    let dragActive = false;
    let lastX = 0;
    let lastY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    rootGroup.rotation.set(baseRotX, baseRotY, 0);

    const renderStaticFrame = () => {
      syncThemeMaterials();
      rootGroup.rotation.y = targetRotY + dragOffsetY;
      rootGroup.rotation.x = THREE.MathUtils.clamp(
        targetRotX + dragOffsetX,
        -0.55,
        0.55,
      );
      renderer.render(scene, camera);
    };
    renderOnceRef.current = renderStaticFrame;

    const onPointerMove = (e: PointerEvent) => {
      if (dragActive) {
        dragOffsetY += (e.clientX - lastX) * 0.008;
        dragOffsetX += (e.clientY - lastY) * 0.008;
        lastX = e.clientX;
        lastY = e.clientY;
        if (reducedMotion) renderStaticFrame();
        return;
      }
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      targetRotY = baseRotY + nx * 0.32;
      targetRotX = baseRotX + ny * 0.18;
    };

    const onPointerDown = (e: PointerEvent) => {
      dragActive = true;
      lastX = e.clientX;
      lastY = e.clientY;
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerUp = (e: PointerEvent) => {
      dragActive = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    const onPointerLeave = () => {
      dragActive = false;
      if (!reducedMotion) {
        targetRotX = baseRotX;
        targetRotY = baseRotY;
      }
    };

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointerleave", onPointerLeave);

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(100, entry.contentRect.width);
      const h = Math.max(100, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (reducedMotion) renderStaticFrame();
    });
    ro.observe(container);

    let inViewport = true;
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!inViewport) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      syncThemeMaterials();

      // Gentle rhythmic rock instead of full 360 spin so CRT + SNES remain front-facing
      const swayY = Math.sin(elapsed * 0.7) * 0.14;
      const floatY = Math.sin(elapsed * 1.15) * 0.04;

      const desiredY = targetRotY + swayY + dragOffsetY;
      const desiredX = THREE.MathUtils.clamp(
        targetRotX + dragOffsetX,
        -0.55,
        0.55,
      );

      rootGroup.rotation.y += (desiredY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (desiredX - rootGroup.rotation.x) * 0.08;
      retroGroup.position.y = -0.1 + floatY;

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderStaticFrame();
    } else {
      rafId = window.requestAnimationFrame(animate);
    }

    return () => {
      disposed = true;
      renderOnceRef.current = null;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointerleave", onPointerLeave);
      renderer.domElement.removeEventListener(
        "webglcontextlost",
        onContextLost,
      );
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      crtTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [glbUrl]);

  if (fallbackMode) {
    return (
      <div className={className}>
        <StaticArchitecturalFallback />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Interactive 3D retro computer, mechanical keyboard, and SNES controller. Drag to rotate."
      role="img"
      className={`relative cursor-grab active:cursor-grabbing select-none ${className}`}
    />
  );
}
