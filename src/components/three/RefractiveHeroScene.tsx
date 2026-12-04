"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "@/components/theme/ThemeProvider";

interface RefractiveHeroSceneProps {
  glbUrl?: string;
  className?: string;
}

function StaticArchitecturalFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <svg
        viewBox="0 0 320 320"
        className="h-64 w-64 sm:h-80 sm:w-80"
        aria-hidden="true"
      >
        <polygon
          points="160,24 278,92 278,228 160,296 42,228 42,92"
          fill="none"
          stroke="var(--ink-muted)"
          strokeWidth="1.5"
        />
        <polygon
          points="160,58 248,110 248,210 160,262 72,210 72,110"
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth="1.75"
        />
        <line
          x1="160"
          y1="24"
          x2="160"
          y2="296"
          stroke="var(--hairline)"
          strokeWidth="1"
        />
        <line
          x1="42"
          y1="92"
          x2="278"
          y2="228"
          stroke="var(--hairline)"
          strokeWidth="1"
        />
        <line
          x1="278"
          y1="92"
          x2="42"
          y2="228"
          stroke="var(--hairline)"
          strokeWidth="1"
        />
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
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.4);

    // Lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(3.5, 4.2, 4.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff1e38, 2.2);
    rimLight.position.set(-4.2, -1.8, -2.6);
    scene.add(rimLight);

    const topSpot = new THREE.PointLight(0xffffff, 2.0, 14);
    topSpot.position.set(0, 3.6, 2.5);
    scene.add(topSpot);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Procedural Refractive Monolith + Signal Vermilion Inner Core
    const shellGeo = new THREE.IcosahedronGeometry(1.38, 0);
    const shellEdgesGeo = new THREE.EdgesGeometry(shellGeo);
    const coreGeo = new THREE.OctahedronGeometry(0.76, 1);
    const coreEdgesGeo = new THREE.EdgesGeometry(coreGeo);
    const ringGeo1 = new THREE.TorusGeometry(1.95, 0.008, 12, 96);
    const ringGeo2 = new THREE.TorusGeometry(2.18, 0.006, 12, 96);

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: themeRef.current === "light" ? 0xf2f3f5 : 0x262830,
      metalness: 0.1,
      roughness: 0.1,
      transmission: themeRef.current === "light" ? 0.72 : 0.52,
      thickness: 1.4,
      ior: 1.52,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: themeRef.current === "light" ? 0.9 : 0.36,
    });

    const shellEdgeMat = new THREE.LineBasicMaterial({
      color: themeRef.current === "light" ? 0x0a0a0a : 0xffffff,
      transparent: true,
      opacity: themeRef.current === "light" ? 0.3 : 0.58,
    });

    const coreSolidMat = new THREE.MeshStandardMaterial({
      color: themeRef.current === "light" ? 0xd90429 : 0xff1e38,
      emissive: themeRef.current === "light" ? 0x5c0010 : 0xb50c22,
      emissiveIntensity: themeRef.current === "light" ? 0.9 : 1.35,
      roughness: 0.25,
      metalness: 0.35,
    });

    const coreEdgeMat = new THREE.LineBasicMaterial({
      color: themeRef.current === "light" ? 0x0a0a0a : 0xff5268,
      transparent: true,
      opacity: 0.9,
    });

    const ringMat = new THREE.MeshBasicMaterial({
      color: themeRef.current === "light" ? 0xc9cdd4 : 0x626773,
      transparent: true,
      opacity: 0.8,
    });

    const shellMesh = new THREE.Mesh(shellGeo, shellMat);
    const shellEdges = new THREE.LineSegments(shellEdgesGeo, shellEdgeMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreSolidMat);
    const coreEdges = new THREE.LineSegments(coreEdgesGeo, coreEdgeMat);
    const ring1 = new THREE.Mesh(ringGeo1, ringMat);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat);

    ring1.rotation.set(Math.PI / 3, 0.4, 0);
    ring2.rotation.set(-Math.PI / 2.6, -0.5, 0.2);

    const proceduralGroup = new THREE.Group();
    proceduralGroup.add(shellMesh, shellEdges, coreMesh, coreEdges, ring1, ring2);
    rootGroup.add(proceduralGroup);

    // Optional Blender .glb slot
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
              const scale = 2.5 / maxDim;
              customModel.scale.setScalar(scale);
              customModel.position.sub(center.multiplyScalar(scale));
              proceduralGroup.visible = false;
              rootGroup.add(customModel);
            },
            undefined,
            () => {
              // Keep procedural monolith if .glb fails to load
            },
          );
        })
        .catch(() => {});
    }

    const syncThemeMaterials = () => {
      const isLight = themeRef.current === "light";
      shellMat.color.setHex(isLight ? 0xf2f3f5 : 0x262830);
      shellMat.opacity = isLight ? 0.9 : 0.36;
      shellEdgeMat.color.setHex(isLight ? 0x0a0a0a : 0xffffff);
      shellEdgeMat.opacity = isLight ? 0.3 : 0.58;
      coreSolidMat.color.setHex(isLight ? 0xd90429 : 0xff1e38);
      coreSolidMat.emissive.setHex(isLight ? 0x5c0010 : 0xb50c22);
      coreSolidMat.emissiveIntensity = isLight ? 0.9 : 1.35;
      coreEdgeMat.color.setHex(isLight ? 0x0a0a0a : 0xff5268);
      ringMat.color.setHex(isLight ? 0xc9cdd4 : 0x626773);
    };

    const renderStaticFrame = () => {
      syncThemeMaterials();
      rootGroup.rotation.y = targetRotY + dragOffsetY;
      rootGroup.rotation.x = targetRotX + dragOffsetX;
      renderer.render(scene, camera);
    };
    renderOnceRef.current = renderStaticFrame;

    // Pointer interaction
    let targetRotX = 0.15;
    let targetRotY = 0;
    let dragActive = false;
    let lastX = 0;
    let lastY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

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
      targetRotY = nx * 0.45;
      targetRotX = 0.15 + ny * 0.35;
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

    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointerleave", () => {
      dragActive = false;
    });

    // ResizeObserver for crisp responsiveness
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

    // Pause animation loop when offscreen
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

      const desiredY = elapsed * 0.28 + targetRotY + dragOffsetY;
      const desiredX = targetRotX + dragOffsetX;

      rootGroup.rotation.y += (desiredY - rootGroup.rotation.y) * 0.08;
      rootGroup.rotation.x += (desiredX - rootGroup.rotation.x) * 0.08;

      coreMesh.rotation.y = -elapsed * 0.45;
      coreEdges.rotation.y = -elapsed * 0.45;
      ring1.rotation.z += dt * 0.18;
      ring2.rotation.z -= dt * 0.14;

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
      shellGeo.dispose();
      shellEdgesGeo.dispose();
      coreGeo.dispose();
      coreEdgesGeo.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      shellMat.dispose();
      shellEdgeMat.dispose();
      coreSolidMat.dispose();
      coreEdgeMat.dispose();
      ringMat.dispose();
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
      aria-label="Interactive 3D architectural glass sculpture. Drag to rotate."
      role="img"
      className={`relative cursor-grab active:cursor-grabbing select-none ${className}`}
    />
  );
}
