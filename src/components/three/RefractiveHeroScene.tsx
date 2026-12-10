"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import {
  FiArrowDown,
  FiArrowLeft,
  FiArrowRight,
  FiArrowUp,
  FiVolume2,
  FiVolumeX,
  FiX,
} from "react-icons/fi";
import { useTheme } from "@/components/theme/ThemeProvider";
import {
  CrtArcadeEngine,
  type InputAction,
} from "@/components/three/crtArcadeEngine";
import {
  DESK_LAYOUT,
  buildRetroDeskRig,
  computeZoomedCameraDistance,
} from "@/components/three/crtSceneLayout";

interface RefractiveHeroSceneProps {
  glbUrl?: string;
  className?: string;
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
          x="84"
          y="214"
          width="84"
          height="32"
          rx="16"
          fill="none"
          stroke="var(--ink-primary)"
          strokeWidth="1.5"
        />
        <rect
          x="192"
          y="214"
          width="84"
          height="32"
          rx="16"
          fill="none"
          stroke="var(--ink-primary)"
          strokeWidth="1.5"
        />
        <circle cx="150" cy="230" r="4" fill="var(--accent)" />
        <circle cx="258" cy="230" r="4" fill="var(--accent)" />
      </svg>
    </div>
  );
}

export function RefractiveHeroScene({
  glbUrl,
  className = "",
}: RefractiveHeroSceneProps) {
  const { theme } = useTheme();
  const idleMountRef = useRef<HTMLDivElement>(null);
  const theaterMountRef = useRef<HTMLDivElement>(null);
  const theaterDialogRef = useRef<HTMLDivElement>(null);
  const triggerBtnRef = useRef<HTMLButtonElement>(null);

  const themeRef = useRef(theme);
  const theaterOpenRef = useRef(false);
  const renderOnceRef = useRef<(() => void) | null>(null);
  const resizeSceneRef = useRef<((w: number, h: number) => void) | null>(null);
  const engineRef = useRef<CrtArcadeEngine | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  const [fallbackMode, setFallbackMode] = useState(false);
  const [theaterOpen, setTheaterOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [screenHovered, setScreenHovered] = useState(false);
  const [liveStatus, setLiveStatus] = useState(
    "CRT monitor ready. Activate to open 8-bit Snake.",
  );

  const openTheater = useCallback(() => {
    engineRef.current?.enterTheater();
    setTheaterOpen(true);
    setScreenHovered(false);
  }, []);

  const closeTheater = useCallback(() => {
    engineRef.current?.exitTheater();
    setTheaterOpen(false);
    setScreenHovered(false);
    window.requestAnimationFrame(() => {
      triggerBtnRef.current?.focus();
    });
  }, []);

  const toggleMute = useCallback(() => {
    const audio = engineRef.current?.getAudio();
    if (!audio) return;
    const nextMuted = !audio.isMuted();
    audio.setMuted(nextMuted);
    setMuted(nextMuted);
  }, []);

  const sendPadInput = useCallback(
    (action: InputAction, char?: string) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.handleInput(action, char);
      renderOnceRef.current?.();
    },
    [],
  );

  useEffect(() => {
    themeRef.current = theme;
    renderOnceRef.current?.();
  }, [theme]);

  useEffect(() => {
    if (fallbackMode) return;
    const idleEl = idleMountRef.current;
    if (!idleEl) return;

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

    rendererRef.current = renderer;
    const initW = idleEl.clientWidth || 460;
    const initH = idleEl.clientHeight || 350;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.className = "block h-full w-full touch-none";
    idleEl.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      DESK_LAYOUT.cameraFovDeg,
      initW / initH,
      0.1,
      100,
    );
    camera.position.set(...DESK_LAYOUT.cameraIdlePos);
    const lookAtCurrent = new THREE.Vector3(...DESK_LAYOUT.cameraIdleLookAt);
    camera.lookAt(lookAtCurrent);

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

    const materials: THREE.Material[] = [];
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

    const crtCanvas = document.createElement("canvas");
    const crtTexture = new THREE.CanvasTexture(crtCanvas);
    crtTexture.colorSpace = THREE.SRGBColorSpace;
    crtTexture.magFilter = THREE.NearestFilter;
    crtTexture.minFilter = THREE.LinearFilter;

    const crtMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: crtTexture,
      }),
    );

    const deskRig = buildRetroDeskRig({
      shellMat,
      panelDarkMat,
      keycapMat,
      accentMat,
      contrastBtnMat,
      wireMat,
      cableMat,
      crtMat,
    });
    rootGroup.add(deskRig.retroGroup);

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
              deskRig.retroGroup.visible = false;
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

    const baseRotX = 0.06;
    const baseRotY = -0.34;
    let targetRotX = baseRotX;
    let targetRotY = baseRotY;
    let dragActive = false;
    let lastX = 0;
    let lastY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let pointerDownPos: { x: number; y: number } | null = null;
    let touchSwipeStart: { x: number; y: number } | null = null;

    rootGroup.rotation.set(baseRotX, baseRotY, 0);

    const idleCamVec = new THREE.Vector3(...DESK_LAYOUT.cameraIdlePos);
    const idleLookVec = new THREE.Vector3(...DESK_LAYOUT.cameraIdleLookAt);
    const zoomCamVec = new THREE.Vector3(
      0,
      DESK_LAYOUT.screenWorldY,
      computeZoomedCameraDistance(initW / initH),
    );
    const zoomLookVec = new THREE.Vector3(
      0,
      DESK_LAYOUT.screenWorldY,
      DESK_LAYOUT.screenWorldZ,
    );

    const renderCurrentFrame = () => {
      syncThemeMaterials();
      crtTexture.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const renderStaticFrame = () => {
      if (theaterOpenRef.current) {
        rootGroup.rotation.set(0, 0, 0);
        deskRig.retroGroup.position.set(...DESK_LAYOUT.retroGroupOffset);
        camera.position.copy(zoomCamVec);
        lookAtCurrent.copy(zoomLookVec);
        camera.lookAt(lookAtCurrent);
      } else {
        rootGroup.rotation.y = targetRotY + dragOffsetY;
        rootGroup.rotation.x = THREE.MathUtils.clamp(
          targetRotX + dragOffsetX,
          -0.55,
          0.55,
        );
        deskRig.retroGroup.position.set(...DESK_LAYOUT.retroGroupOffset);
        camera.position.copy(idleCamVec);
        lookAtCurrent.copy(idleLookVec);
        camera.lookAt(lookAtCurrent);
      }
      renderCurrentFrame();
    };

    const arcadeEngine = new CrtArcadeEngine({
      canvas: crtCanvas,
      reducedMotion,
      onStateChange: () => {
        setLiveStatus(arcadeEngine.getAccessibleStatus());
        crtTexture.needsUpdate = true;
        if (reducedMotion) renderStaticFrame();
      },
    });
    engineRef.current = arcadeEngine;
    crtTexture.needsUpdate = true;

    renderOnceRef.current = () => {
      if (reducedMotion) renderStaticFrame();
      else renderCurrentFrame();
    };

    resizeSceneRef.current = (w: number, h: number) => {
      const safeW = Math.max(100, w);
      const safeH = Math.max(100, h);
      camera.aspect = safeW / safeH;
      camera.updateProjectionMatrix();
      zoomCamVec.set(
        0,
        DESK_LAYOUT.screenWorldY,
        computeZoomedCameraDistance(camera.aspect),
      );
      renderer.setSize(safeW, safeH);
      if (reducedMotion) renderStaticFrame();
    };

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const raycastScreen = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const targets = theaterOpenRef.current
        ? [deskRig.screenMesh]
        : [deskRig.screenMesh, deskRig.screenFrame];
      const hits = raycaster.intersectObjects(targets, false);
      return hits[0] ?? null;
    };

    const canvasEl = renderer.domElement;

    const onPointerMove = (e: PointerEvent) => {
      if (theaterOpenRef.current) return;

      if (dragActive) {
        dragOffsetY += (e.clientX - lastX) * 0.008;
        dragOffsetX += (e.clientY - lastY) * 0.008;
        lastX = e.clientX;
        lastY = e.clientY;
        if (reducedMotion) renderStaticFrame();
        return;
      }

      const hit = raycastScreen(e.clientX, e.clientY);
      const isOverScreen = Boolean(hit);
      arcadeEngine.setHovered(isOverScreen);
      setScreenHovered(isOverScreen);

      if (reducedMotion) {
        if (arcadeEngine.step(performance.now())) {
          renderStaticFrame();
        }
        return;
      }

      const rect = canvasEl.getBoundingClientRect();
      const nx =
        ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny =
        ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      targetRotY = baseRotY + nx * 0.32;
      targetRotX = baseRotX + ny * 0.18;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (theaterOpenRef.current) {
        touchSwipeStart = { x: e.clientX, y: e.clientY };
        return;
      }
      dragActive = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvasEl.setPointerCapture?.(e.pointerId);
    };

    const onPointerUp = (e: PointerEvent) => {
      const start = pointerDownPos;
      pointerDownPos = null;
      const dist = start
        ? Math.hypot(e.clientX - start.x, e.clientY - start.y)
        : 999;

      if (!theaterOpenRef.current) {
        dragActive = false;
        canvasEl.releasePointerCapture?.(e.pointerId);
        if (dist < 6 && raycastScreen(e.clientX, e.clientY)) {
          openTheater();
        }
        return;
      }

      if (dist < 6) {
        const hit = raycastScreen(e.clientX, e.clientY);
        if (hit && hit.uv) {
          arcadeEngine.handleUvClick(hit.uv.x, hit.uv.y);
          crtTexture.needsUpdate = true;
          if (reducedMotion) renderStaticFrame();
        }
      } else if (
        dist >= 20 &&
        touchSwipeStart &&
        arcadeEngine.getScreen() === "playing"
      ) {
        const dx = e.clientX - touchSwipeStart.x;
        const dy = e.clientY - touchSwipeStart.y;
        if (Math.abs(dx) > Math.abs(dy)) {
          arcadeEngine.handleInput(dx > 0 ? "RIGHT" : "LEFT");
        } else {
          arcadeEngine.handleInput(dy > 0 ? "DOWN" : "UP");
        }
      }
      touchSwipeStart = null;
    };

    const onPointerLeave = () => {
      dragActive = false;
      arcadeEngine.setHovered(false);
      setScreenHovered(false);
      if (!reducedMotion) {
        targetRotX = baseRotX;
        targetRotY = baseRotY;
      }
    };

    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointerleave", onPointerLeave);

    let inViewport = true;
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(idleEl);

    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const inTheater = theaterOpenRef.current;
      if (!inViewport && !inTheater) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      syncThemeMaterials();

      if (arcadeEngine.step(now)) {
        crtTexture.needsUpdate = true;
      }

      if (inTheater) {
        rootGroup.rotation.y += (0 - rootGroup.rotation.y) * 0.14;
        rootGroup.rotation.x += (0 - rootGroup.rotation.x) * 0.14;
        deskRig.retroGroup.position.y +=
          (DESK_LAYOUT.retroGroupOffset[1] - deskRig.retroGroup.position.y) *
          0.14;
        camera.position.lerp(zoomCamVec, 0.14);
        lookAtCurrent.lerp(zoomLookVec, 0.14);
        camera.lookAt(lookAtCurrent);

        // Drive live 3D P1 SNES D-pad & A/B/START animation
        const pad = arcadeEngine.getActivePadState(now);
        const dpadTargetX =
          pad.dir === "UP" ? -0.24 : pad.dir === "DOWN" ? 0.24 : 0;
        const dpadTargetY =
          pad.dir === "LEFT" ? -0.24 : pad.dir === "RIGHT" ? 0.24 : 0;
        deskRig.controllerP1.dpadPivot.rotation.x +=
          (dpadTargetX - deskRig.controllerP1.dpadPivot.rotation.x) * 0.35;
        deskRig.controllerP1.dpadPivot.rotation.y +=
          (dpadTargetY - deskRig.controllerP1.dpadPivot.rotation.y) * 0.35;

        const restZ = deskRig.controllerP1.restingButtonZ;
        const restStartZ = deskRig.controllerP1.restingStartZ;
        deskRig.controllerP1.buttonA.position.z +=
          ((pad.aPressed ? restZ - 0.012 : restZ) -
            deskRig.controllerP1.buttonA.position.z) *
          0.4;
        deskRig.controllerP1.buttonB.position.z +=
          ((pad.bPressed ? restZ - 0.012 : restZ) -
            deskRig.controllerP1.buttonB.position.z) *
          0.4;
        deskRig.controllerP1.buttonStart.position.z +=
          ((pad.startPressed ? restStartZ - 0.01 : restStartZ) -
            deskRig.controllerP1.buttonStart.position.z) *
          0.4;
      } else {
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
        deskRig.retroGroup.position.y +=
          (DESK_LAYOUT.retroGroupOffset[1] +
            floatY -
            deskRig.retroGroup.position.y) *
          0.12;
        camera.position.lerp(idleCamVec, 0.12);
        lookAtCurrent.lerp(idleLookVec, 0.12);
        camera.lookAt(lookAtCurrent);
      }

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
      resizeSceneRef.current = null;
      engineRef.current = null;
      rendererRef.current = null;
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      canvasEl.removeEventListener("pointermove", onPointerMove);
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      canvasEl.removeEventListener("pointerup", onPointerUp);
      canvasEl.removeEventListener("pointerleave", onPointerLeave);
      canvasEl.removeEventListener("webglcontextlost", onContextLost);
      arcadeEngine.dispose();
      deskRig.geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      crtTexture.dispose();
      renderer.dispose();
      canvasEl.parentNode?.removeChild(canvasEl);
    };
  }, [fallbackMode, glbUrl, openTheater]);

  // Reparent the live WebGL canvas seamlessly between hero stage and body portal
  useEffect(() => {
    if (fallbackMode) return;
    theaterOpenRef.current = theaterOpen;
    const renderer = rendererRef.current;
    const host = theaterOpen ? theaterMountRef.current : idleMountRef.current;
    if (!renderer || !host) return;

    if (renderer.domElement.parentNode !== host) {
      host.appendChild(renderer.domElement);
    }

    const syncSize = () => {
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      resizeSceneRef.current?.(w, h);
    };
    syncSize();
    renderOnceRef.current?.();

    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    if (theaterOpen) {
      document.body.style.overflow = "hidden";
      window.requestAnimationFrame(() => {
        theaterDialogRef.current?.focus();
      });
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      ro.disconnect();
      if (theaterOpen) {
        document.body.style.overflow = "";
      }
    };
  }, [theaterOpen, fallbackMode]);

  // Keyboard routing while theater mode is active
  useEffect(() => {
    if (!theaterOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeTheater();
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target?.closest("[data-theater-toolbar]") &&
        (e.key === "Enter" || e.key === " ")
      ) {
        return;
      }

      const screen = engine.getScreen();

      if (screen === "name_entry") {
        if (e.key === "ArrowUp") {
          e.preventDefault();
          sendPadInput("UP");
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          sendPadInput("DOWN");
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          sendPadInput("LEFT");
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          sendPadInput("RIGHT");
        } else if (e.key === "Backspace") {
          e.preventDefault();
          sendPadInput("BACKSPACE");
        } else if (e.key === "Enter") {
          e.preventDefault();
          sendPadInput("A");
        } else if (
          e.key.length === 1 &&
          !e.ctrlKey &&
          !e.metaKey &&
          !e.altKey &&
          /^[a-zA-Z0-9 _.-]$/.test(e.key)
        ) {
          e.preventDefault();
          sendPadInput("CHAR", e.key);
        }
        return;
      }

      if ((e.key === "m" || e.key === "M") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        toggleMute();
        return;
      }

      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        sendPadInput("UP");
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        e.preventDefault();
        sendPadInput("DOWN");
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        sendPadInput("LEFT");
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        sendPadInput("RIGHT");
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        sendPadInput("START");
      } else if (e.key === " ") {
        e.preventDefault();
        sendPadInput(screen === "playing" || screen === "paused" ? "START" : "A");
      } else if (e.key === "Enter") {
        e.preventDefault();
        sendPadInput("A");
      } else if (e.key === "Backspace" || e.key === "b" || e.key === "B") {
        e.preventDefault();
        sendPadInput("B");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [theaterOpen, closeTheater, toggleMute, sendPadInput]);

  if (fallbackMode) {
    return (
      <div className={className}>
        <StaticArchitecturalFallback />
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <div
        ref={idleMountRef}
        aria-label="Interactive 3D retro desk with CRT monitor, mechanical keyboard, and two SNES controllers. Drag to rotate or click the monitor screen to play."
        role="img"
        className={`h-full w-full select-none ${
          screenHovered ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
        }`}
      />

      <button
        ref={triggerBtnRef}
        type="button"
        onClick={openTheater}
        aria-label="Open interactive 8-bit Snake inside 3D CRT monitor"
        className="sr-only focus:not-sr-only focus:absolute focus:bottom-2 focus:left-1/2 focus:-translate-x-1/2 focus:z-30 focus:bg-[#08090c] focus:border focus:border-[#ff1e38] focus:px-3.5 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
      >
        Open CRT arcade
      </button>

      <p className="sr-only" aria-live="polite">
        {liveStatus}
      </p>

      {theaterOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={theaterDialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="8-bit NES Snake CRT Arcade"
            className="fixed inset-0 z-[100] flex flex-col overscroll-contain bg-[#08090c]/92 backdrop-blur-sm focus:outline-none"
          >
            {/* Full-viewport 3D canvas stage */}
            <div ref={theaterMountRef} className="relative flex-1 min-h-0 w-full" />

            {/* Top-right minimal theater controls */}
            <div
              data-theater-toolbar
              className="fixed right-4 top-4 sm:right-6 sm:top-6 z-[110] flex items-center gap-2.5"
            >
              <button
                type="button"
                onClick={(e) => {
                  toggleMute();
                  if (e.detail > 0) {
                    theaterDialogRef.current?.focus();
                  }
                }}
                aria-label={muted ? "Unmute arcade sound" : "Mute arcade sound"}
                aria-pressed={muted}
                className="inline-flex min-h-11 items-center gap-2 border border-[#212327] bg-[#12141a]/95 px-3.5 py-2 text-xs font-medium text-white transition-[background-color,color,border-color] duration-150 ease-out hover:border-[#ff1e38] hover:text-[#ff1e38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
              >
                {muted ? (
                  <FiVolumeX size={15} aria-hidden="true" />
                ) : (
                  <FiVolume2 size={15} aria-hidden="true" />
                )}
                <span>[M] {muted ? "Muted" : "Sound"}</span>
              </button>

              <button
                type="button"
                onClick={closeTheater}
                aria-label="Exit CRT arcade"
                className="inline-flex min-h-11 items-center gap-2 border border-[#212327] bg-[#12141a]/95 px-3.5 py-2 text-xs font-medium text-white transition-[background-color,color,border-color] duration-150 ease-out hover:border-[#ff1e38] hover:bg-[#ff1e38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
              >
                <FiX size={15} aria-hidden="true" />
                <span>Exit (Esc)</span>
              </button>
            </div>

            {/* Compact mobile / touch NES pad */}
            <div
              data-theater-toolbar
              className="z-[110] flex md:hidden [@media(pointer:coarse)]:flex items-center justify-between gap-4 border-t border-[#212327] bg-[#08090c]/95 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              {/* D-pad */}
              <div className="grid grid-cols-3 grid-rows-3 gap-1">
                <span aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => sendPadInput("UP")}
                  aria-label="Up"
                  className="flex h-11 w-11 items-center justify-center border border-[#34373e] bg-[#12141a] text-white touch-manipulation transition-[border-color,background-color] duration-150 active:border-[#ff1e38] active:bg-[#ff1e38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                >
                  <FiArrowUp size={18} aria-hidden="true" />
                </button>
                <span aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => sendPadInput("LEFT")}
                  aria-label="Left"
                  className="flex h-11 w-11 items-center justify-center border border-[#34373e] bg-[#12141a] text-white touch-manipulation transition-[border-color,background-color] duration-150 active:border-[#ff1e38] active:bg-[#ff1e38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                >
                  <FiArrowLeft size={18} aria-hidden="true" />
                </button>
                <span aria-hidden="true" className="h-11 w-11 bg-[#12141a]/40" />
                <button
                  type="button"
                  onClick={() => sendPadInput("RIGHT")}
                  aria-label="Right"
                  className="flex h-11 w-11 items-center justify-center border border-[#34373e] bg-[#12141a] text-white touch-manipulation transition-[border-color,background-color] duration-150 active:border-[#ff1e38] active:bg-[#ff1e38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                >
                  <FiArrowRight size={18} aria-hidden="true" />
                </button>
                <span aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => sendPadInput("DOWN")}
                  aria-label="Down"
                  className="flex h-11 w-11 items-center justify-center border border-[#34373e] bg-[#12141a] text-white touch-manipulation transition-[border-color,background-color] duration-150 active:border-[#ff1e38] active:bg-[#ff1e38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                >
                  <FiArrowDown size={18} aria-hidden="true" />
                </button>
                <span aria-hidden="true" />
              </div>

              {/* START, B, A buttons */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => sendPadInput("START")}
                  aria-label="Start or Pause"
                  className="flex min-h-11 min-w-14 items-center justify-center border border-[#34373e] bg-[#12141a] px-3 text-xs font-semibold text-[#dadbdf] touch-manipulation transition-[border-color,background-color] duration-150 active:border-[#ff1e38] active:bg-[#ff1e38] active:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                >
                  START
                </button>
                <button
                  type="button"
                  onClick={() => sendPadInput("B")}
                  aria-label="B Button"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#34373e] bg-[#12141a] text-sm font-bold text-white touch-manipulation transition-[border-color,background-color] duration-150 active:border-[#ff1e38] active:bg-[#ff1e38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() => sendPadInput("A")}
                  aria-label="A Button"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-[#ff1e38] bg-[#ff1e38] text-sm font-bold text-white touch-manipulation transition-[opacity,transform] duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
                >
                  A
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
