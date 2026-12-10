import * as THREE from "three";

export type DeskObjectKey =
  | "monitor"
  | "desktopBase"
  | "keyboard"
  | "controllerP1"
  | "controllerP2";

export const DESK_LAYOUT = {
  deskSurfaceY: -0.62,
  retroGroupOffset: [0, -0.1, -0.1] as const,
  cameraIdlePos: [0, 0.72, 6.1] as const,
  cameraIdleLookAt: [0, -0.08, 0.15] as const,
  cameraFovDeg: 34,
  screenWorldY: 0.49,
  screenWorldZ: 0.195,
  desktopBase: {
    pos: [0, -0.44, -0.34] as const,
    size: [2.16, 0.36, 1.44] as const,
    port1Pos: [-0.65, -0.5, 0.39] as const,
    port2Pos: [0.65, -0.5, 0.39] as const,
  },
  monitor: {
    housingPos: [0, 0.57, -0.24] as const,
    housingSize: [1.84, 1.42, 0.9] as const,
    rearHumpPos: [0, 0.55, -0.89] as const,
    rearHumpSize: [1.24, 0.94, 0.4] as const,
    neckPos: [0, -0.2, -0.24] as const,
    bezelPos: [0, 0.59, 0.25] as const,
    bezelSize: [1.56, 1.18, 0.08] as const,
    screenPos: [0, 0.59, 0.295] as const,
    screenSize: [1.4, 1.05] as const, // Exact 4:3
  },
  keyboard: {
    pos: [0, -0.57, 0.8] as const,
    size: [1.56, 0.09, 0.56] as const,
  },
  controllerP1: {
    pos: [-0.88, -0.515, 1.38] as const,
    rot: [-1.22, 0.24, 0] as const,
    size: [0.83, 0.35, 0.11] as const,
    cableWaypoints: [
      [-1.02, -0.57, 0.82],
      [-0.86, -0.54, 0.52],
      [-0.65, -0.5, 0.39],
    ] as const,
  },
  controllerP2: {
    pos: [0.88, -0.515, 1.38] as const,
    rot: [-1.22, -0.24, 0] as const,
    size: [0.83, 0.35, 0.11] as const,
    cableWaypoints: [
      [1.02, -0.57, 0.82],
      [0.86, -0.54, 0.52],
      [0.65, -0.5, 0.39],
    ] as const,
  },
} as const;

export interface DeskMaterialPalette {
  shellMat: THREE.Material;
  panelDarkMat: THREE.Material;
  keycapMat: THREE.Material;
  accentMat: THREE.Material;
  contrastBtnMat: THREE.Material;
  wireMat: THREE.Material;
  cableMat: THREE.Material;
  crtMat: THREE.Material;
}

export interface SnesControllerRig {
  group: THREE.Group;
  dpadPivot: THREE.Group;
  buttonA: THREE.Mesh;
  buttonB: THREE.Mesh;
  buttonStart: THREE.Mesh;
  restingButtonZ: number;
  restingStartZ: number;
}

export interface RetroDeskRig {
  retroGroup: THREE.Group;
  screenMesh: THREE.Mesh;
  screenFrame: THREE.Mesh;
  controllerP1: SnesControllerRig;
  controllerP2: SnesControllerRig;
  boundsTargets: Record<DeskObjectKey, THREE.Object3D>;
  geometries: THREE.BufferGeometry[];
}

export interface DeskCollisionReport {
  ok: boolean;
  collisions: Array<{ a: DeskObjectKey; b: DeskObjectKey }>;
  boxes: Record<
    DeskObjectKey,
    { min: [number, number, number]; max: [number, number, number] }
  >;
}

export function computeZoomedCameraDistance(aspect: number): number {
  const halfTan = Math.tan(
    THREE.MathUtils.degToRad(DESK_LAYOUT.cameraFovDeg / 2),
  );
  const safeAspect = Math.max(0.35, Number.isFinite(aspect) ? aspect : 1);
  // Frame the 1.84 x 1.42 CRT housing cleanly on both desktop and narrow mobile viewports
  const distV = 1.68 / 2 / halfTan;
  const distH = 2.04 / 2 / (halfTan * safeAspect);
  return DESK_LAYOUT.screenWorldZ + Math.max(distV, distH);
}

function addBoxWithWire(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  wireMat: THREE.Material,
  pos: readonly [number, number, number],
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
): THREE.Mesh {
  const geo = trackGeo(new THREE.BoxGeometry(w, h, d));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(pos[0], pos[1], pos[2]);
  const edges = new THREE.LineSegments(
    trackGeo(new THREE.EdgesGeometry(geo)),
    wireMat,
  );
  mesh.add(edges);
  parent.add(mesh);
  return mesh;
}

export function buildSnesControllerGroup(
  palette: Pick<
    DeskMaterialPalette,
    "shellMat" | "panelDarkMat" | "accentMat" | "contrastBtnMat" | "wireMat"
  >,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
): SnesControllerRig {
  const group = new THREE.Group();
  group.rotation.order = "YXZ";

  // Total outer width: 2 * (0.245 + 0.17) = 0.83
  const bodyDepth = 0.088;
  addBoxWithWire(
    group,
    0.49,
    0.26,
    bodyDepth,
    palette.shellMat,
    palette.wireMat,
    [0, 0, 0],
    trackGeo,
  );

  const podGeo = trackGeo(new THREE.CylinderGeometry(0.17, 0.17, bodyDepth, 24));
  const podEdges = trackGeo(new THREE.EdgesGeometry(podGeo));
  for (const xPos of [-0.245, 0.245]) {
    const pod = new THREE.Mesh(podGeo, palette.shellMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(xPos, -0.012, 0);
    pod.add(new THREE.LineSegments(podEdges, palette.wireMat));
    group.add(pod);
  }

  // L / R shoulder bumpers
  for (const xPos of [-0.24, 0.24]) {
    addBoxWithWire(
      group,
      0.16,
      0.026,
      0.064,
      palette.panelDarkMat,
      palette.wireMat,
      [xPos, 0.145, -0.005],
      trackGeo,
    );
  }

  const wellGeo = trackGeo(new THREE.CylinderGeometry(0.105, 0.105, 0.012, 22));
  const leftWell = new THREE.Mesh(wellGeo, palette.panelDarkMat);
  leftWell.rotation.x = Math.PI / 2;
  leftWell.position.set(-0.245, -0.006, bodyDepth / 2 + 0.003);
  group.add(leftWell);

  // Pivotable D-pad cross
  const dpadPivot = new THREE.Group();
  dpadPivot.position.set(-0.245, -0.006, bodyDepth / 2 + 0.016);
  const dpadH = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.132, 0.044, 0.026)),
    palette.contrastBtnMat,
  );
  const dpadV = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.044, 0.132, 0.026)),
    palette.contrastBtnMat,
  );
  dpadPivot.add(dpadH, dpadV);
  group.add(dpadPivot);

  // Center angled SELECT & START pills
  const pillGeo = trackGeo(new THREE.BoxGeometry(0.066, 0.022, 0.018));
  const restingStartZ = bodyDepth / 2 + 0.008;
  const buttonSelect = new THREE.Mesh(pillGeo, palette.panelDarkMat);
  buttonSelect.position.set(-0.052, -0.032, restingStartZ);
  buttonSelect.rotation.z = 0.45;
  const buttonStart = new THREE.Mesh(pillGeo, palette.panelDarkMat);
  buttonStart.position.set(0.052, -0.032, restingStartZ);
  buttonStart.rotation.z = 0.45;
  group.add(buttonSelect, buttonStart);

  const rightWell = new THREE.Mesh(wellGeo, palette.panelDarkMat);
  rightWell.rotation.x = Math.PI / 2;
  rightWell.position.set(0.245, -0.006, bodyDepth / 2 + 0.003);
  group.add(rightWell);

  const faceBtnGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 16));
  const restingButtonZ = bodyDepth / 2 + 0.014;

  const buttonX = new THREE.Mesh(faceBtnGeo, palette.contrastBtnMat);
  buttonX.rotation.x = Math.PI / 2;
  buttonX.position.set(0.245, 0.05, restingButtonZ);

  const buttonY = new THREE.Mesh(faceBtnGeo, palette.contrastBtnMat);
  buttonY.rotation.x = Math.PI / 2;
  buttonY.position.set(0.188, -0.006, restingButtonZ);

  const buttonA = new THREE.Mesh(faceBtnGeo, palette.accentMat);
  buttonA.rotation.x = Math.PI / 2;
  buttonA.position.set(0.302, -0.006, restingButtonZ);

  const buttonB = new THREE.Mesh(faceBtnGeo, palette.accentMat);
  buttonB.rotation.x = Math.PI / 2;
  buttonB.position.set(0.245, -0.062, restingButtonZ);

  group.add(buttonX, buttonY, buttonA, buttonB);

  return {
    group,
    dpadPivot,
    buttonA,
    buttonB,
    buttonStart,
    restingButtonZ,
    restingStartZ,
  };
}

export function buildRetroDeskRig(palette: DeskMaterialPalette): RetroDeskRig {
  const geometries: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };

  const retroGroup = new THREE.Group();
  const [rx, ry, rz] = DESK_LAYOUT.retroGroupOffset;
  retroGroup.position.set(rx, ry, rz);

  // 1. Desktop Base Unit
  const desktopBaseGroup = new THREE.Group();
  retroGroup.add(desktopBaseGroup);
  addBoxWithWire(
    desktopBaseGroup,
    ...DESK_LAYOUT.desktopBase.size,
    palette.shellMat,
    palette.wireMat,
    DESK_LAYOUT.desktopBase.pos,
    trackGeo,
  );
  // Floppy bay
  addBoxWithWire(
    desktopBaseGroup,
    0.56,
    0.06,
    0.04,
    palette.panelDarkMat,
    palette.wireMat,
    [0.52, -0.4, 0.39],
    trackGeo,
  );
  // Air vents
  for (let i = 0; i < 4; i++) {
    const vent = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.1, 0.16, 0.03)),
      palette.panelDarkMat,
    );
    vent.position.set(-0.32 + i * 0.14, -0.44, 0.39);
    desktopBaseGroup.add(vent);
  }
  // Power LED
  const powerLed = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 0.032, 0.035)),
    palette.accentMat,
  );
  powerLed.position.set(0.92, -0.4, 0.39);
  desktopBaseGroup.add(powerLed);

  // Front controller sockets (P1 left, P2 right)
  for (const portPos of [
    DESK_LAYOUT.desktopBase.port1Pos,
    DESK_LAYOUT.desktopBase.port2Pos,
  ]) {
    addBoxWithWire(
      desktopBaseGroup,
      0.16,
      0.075,
      0.04,
      palette.panelDarkMat,
      palette.wireMat,
      portPos,
      trackGeo,
    );
  }

  // Stand pedestal neck connecting base and monitor
  const neck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.32, 0.42, 0.14, 24)),
    palette.panelDarkMat,
  );
  neck.position.set(...DESK_LAYOUT.monitor.neckPos);
  retroGroup.add(neck);

  // 2. CRT Monitor Group
  const monitorGroup = new THREE.Group();
  retroGroup.add(monitorGroup);

  addBoxWithWire(
    monitorGroup,
    ...DESK_LAYOUT.monitor.housingSize,
    palette.shellMat,
    palette.wireMat,
    DESK_LAYOUT.monitor.housingPos,
    trackGeo,
  );
  addBoxWithWire(
    monitorGroup,
    ...DESK_LAYOUT.monitor.rearHumpSize,
    palette.shellMat,
    palette.wireMat,
    DESK_LAYOUT.monitor.rearHumpPos,
    trackGeo,
  );
  const screenFrame = addBoxWithWire(
    monitorGroup,
    ...DESK_LAYOUT.monitor.bezelSize,
    palette.panelDarkMat,
    palette.wireMat,
    DESK_LAYOUT.monitor.bezelPos,
    trackGeo,
  );

  const screenMesh = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(...DESK_LAYOUT.monitor.screenSize)),
    palette.crtMat,
  );
  screenMesh.position.set(...DESK_LAYOUT.monitor.screenPos);
  monitorGroup.add(screenMesh);

  const crtBtn = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.09, 0.04, 0.04)),
    palette.accentMat,
  );
  crtBtn.position.set(0.68, -0.04, 0.22);
  monitorGroup.add(crtBtn);

  // 3. Mechanical Keyboard (centered in front of desktop unit)
  const keyboardGroup = new THREE.Group();
  keyboardGroup.position.set(...DESK_LAYOUT.keyboard.pos);
  retroGroup.add(keyboardGroup);

  addBoxWithWire(
    keyboardGroup,
    ...DESK_LAYOUT.keyboard.size,
    palette.shellMat,
    palette.wireMat,
    [0, 0, 0],
    trackGeo,
  );

  const keyGeo = trackGeo(new THREE.BoxGeometry(0.085, 0.038, 0.085));
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 12; col++) {
      if (row === 3 && col >= 3 && col <= 7) continue;
      const isEsc = row === 0 && col === 0;
      const isEnter = row === 2 && col === 11;
      const cap = new THREE.Mesh(
        keyGeo,
        isEsc || isEnter ? palette.accentMat : palette.keycapMat,
      );
      cap.position.set(-0.64 + col * 0.116, 0.058, -0.17 + row * 0.112);
      keyboardGroup.add(cap);
    }
  }
  const spacebar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.55, 0.038, 0.085)),
    palette.keycapMat,
  );
  spacebar.position.set(-0.06, 0.058, -0.17 + 3 * 0.112);
  keyboardGroup.add(spacebar);

  const kbCableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.56, 0.52),
    new THREE.Vector3(-0.05, -0.53, 0.44),
    new THREE.Vector3(0, -0.49, 0.37),
  ]);
  retroGroup.add(
    new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(kbCableCurve, 14, 0.018, 8, false)),
      palette.cableMat,
    ),
  );

  // 4. Two proportionally scaled SNES Controllers (P1 front-left, P2 front-right)
  const addControllerWithCable = (
    spec:
      | typeof DESK_LAYOUT.controllerP1
      | typeof DESK_LAYOUT.controllerP2,
  ): SnesControllerRig => {
    const rig = buildSnesControllerGroup(palette, trackGeo);
    rig.group.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    rig.group.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
    retroGroup.add(rig.group);

    // Attach cord cleanly at top-center edge of controller housing
    const topAnchor = new THREE.Vector3(0, 0.13, 0)
      .applyEuler(rig.group.rotation)
      .add(rig.group.position);
    const curve = new THREE.CatmullRomCurve3([
      topAnchor,
      ...spec.cableWaypoints.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    ]);
    retroGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(curve, 20, 0.015, 8, false)),
        palette.cableMat,
      ),
    );
    return rig;
  };

  const controllerP1 = addControllerWithCable(DESK_LAYOUT.controllerP1);
  const controllerP2 = addControllerWithCable(DESK_LAYOUT.controllerP2);

  return {
    retroGroup,
    screenMesh,
    screenFrame,
    controllerP1,
    controllerP2,
    boundsTargets: {
      monitor: monitorGroup,
      desktopBase: desktopBaseGroup,
      keyboard: keyboardGroup,
      controllerP1: controllerP1.group,
      controllerP2: controllerP2.group,
    },
    geometries,
  };
}

export function verifyNoDeskCollisions(
  targets: Record<DeskObjectKey, THREE.Object3D>,
): DeskCollisionReport {
  const keys: DeskObjectKey[] = [
    "monitor",
    "desktopBase",
    "keyboard",
    "controllerP1",
    "controllerP2",
  ];
  const boxMap = {} as Record<DeskObjectKey, THREE.Box3>;
  const boxes = {} as DeskCollisionReport["boxes"];

  for (const key of keys) {
    const obj = targets[key];
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    boxMap[key] = box;
    boxes[key] = {
      min: [
        Number(box.min.x.toFixed(4)),
        Number(box.min.y.toFixed(4)),
        Number(box.min.z.toFixed(4)),
      ],
      max: [
        Number(box.max.x.toFixed(4)),
        Number(box.max.y.toFixed(4)),
        Number(box.max.z.toFixed(4)),
      ],
    };
  }

  const collisions: Array<{ a: DeskObjectKey; b: DeskObjectKey }> = [];
  for (let i = 0; i < keys.length; i++) {
    for (let j = i + 1; j < keys.length; j++) {
      const a = keys[i];
      const b = keys[j];
      if (boxMap[a].intersectsBox(boxMap[b])) {
        collisions.push({ a, b });
      }
    }
  }

  return {
    ok: collisions.length === 0,
    collisions,
    boxes,
  };
}
