import assert from "node:assert/strict";
import fs from "node:fs";
import Module, { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const THREE = require("three");

const rootDir = process.cwd();

function loadTsModule(relPath) {
  const fullPath = path.resolve(rootDir, relPath);
  const source = fs.readFileSync(fullPath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const mod = new Module(fullPath, null);
  mod.filename = fullPath;
  mod.paths = Module._nodeModulePaths(path.dirname(fullPath));
  mod._compile(outputText, fullPath);
  return mod.exports;
}

const {
  DESK_LAYOUT,
  buildRetroDeskRig,
  computeZoomedCameraDistance,
  verifyNoDeskCollisions,
} = loadTsModule("src/components/three/crtSceneLayout.ts");

const { CrtArcadeEngine, LOGICAL_W, LOGICAL_H } = loadTsModule(
  "src/components/three/crtArcadeEngine.ts",
);

// 1. Verify 3D geometry bounds, zero collisions, and 4:3 screen aspect
{
  const dummyMat = new THREE.MeshBasicMaterial();
  const rig = buildRetroDeskRig({
    shellMat: dummyMat,
    panelDarkMat: dummyMat,
    keycapMat: dummyMat,
    accentMat: dummyMat,
    contrastBtnMat: dummyMat,
    wireMat: dummyMat,
    cableMat: dummyMat,
    crtMat: dummyMat,
  });

  const report = verifyNoDeskCollisions(rig.boundsTargets);
  assert.equal(
    report.ok,
    true,
    `Expected zero desk collisions, got: ${JSON.stringify(report.collisions)}`,
  );

  const [sw, sh] = DESK_LAYOUT.monitor.screenSize;
  assert.ok(Math.abs(sw / sh - 4 / 3) < 1e-6, "CRT screen must be 4:3");

  const p1 = report.boxes.controllerP1;
  const p2 = report.boxes.controllerP2;
  const kb = report.boxes.keyboard;
  assert.ok(p1.max[0] < p2.min[0], "P1 and P2 must be separated in X");
  assert.ok(p1.min[1] >= DESK_LAYOUT.deskSurfaceY - 0.005, "P1 rests on desk");
  assert.ok(p2.min[1] >= DESK_LAYOUT.deskSurfaceY - 0.005, "P2 rests on desk");
  assert.ok(p1.min[2] > kb.max[2], "Controllers sit in front of keyboard");

  for (const aspect of [16 / 10, 16 / 9, 390 / 844]) {
    const camZ = computeZoomedCameraDistance(aspect);
    const dist = camZ - DESK_LAYOUT.screenWorldZ;
    const halfFov = THREE.MathUtils.degToRad(DESK_LAYOUT.cameraFovDeg / 2);
    const visibleH = 2 * dist * Math.tan(halfFov);
    const visibleW = visibleH * aspect;
    assert.ok(
      visibleH >= DESK_LAYOUT.monitor.housingSize[1],
      `Zoomed frustum height (${visibleH}) must fit CRT housing`,
    );
    assert.ok(
      visibleW >= DESK_LAYOUT.monitor.housingSize[0],
      `Zoomed frustum width (${visibleW}) must fit CRT housing at aspect ${aspect}`,
    );
  }
}

// 2. Verify arcade FSM, NES name entry, snake movement, UV clicks, and leaderboard POST
await (async () => {
  const posted = [];
  const mockEntries = [
    {
      id: "1",
      nickname: "ZEEJAY",
      score: 120,
      length: 12,
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
  ];
  const fakeFetch = async (url, init) => {
    if (init?.method === "POST") {
      const payload = JSON.parse(init.body);
      posted.push(payload);
      return {
        ok: true,
        json: async () => ({
          entries: [
            {
              id: "2",
              nickname: payload.nickname,
              score: payload.score,
              length: payload.length,
              updatedAt: "2026-01-01T00:00:00.000Z",
            },
            ...mockEntries,
          ],
          rank: 1,
          updated: true,
          message: "Saved",
        }),
      };
    }
    return {
      ok: true,
      json: async () => ({ entries: mockEntries }),
    };
  };

  // Test boot sequence
  const engine = new CrtArcadeEngine({
    reducedMotion: false,
    fetchFn: fakeFetch,
  });
  assert.equal(engine.getScreen(), "standby");
  engine.enterTheater(100);
  assert.equal(engine.getScreen(), "boot");
  engine.step(300);
  assert.equal(engine.getScreen(), "boot");
  engine.step(460);
  assert.equal(engine.getScreen(), "title");

  // Open name entry via UV click on "ENTER NAME" (x=160, y=156 -> u=0.5, v=1 - 156/240)
  const hitName = engine.handleUvClick(0.5, 1 - 156 / LOGICAL_H, 500);
  assert.equal(hitName, true);
  assert.equal(engine.getScreen(), "name_entry");

  // Validate min 2 chars before DONE
  engine.handleInput("CHAR", "A", 510);
  engine.handleInput("START", undefined, 520);
  assert.equal(engine.getScreen(), "name_entry");

  // Type remaining letters + Backspace + DONE
  engine.handleInput("CHAR", "B", 530);
  engine.handleInput("CHAR", "C", 540);
  engine.handleInput("BACKSPACE", undefined, 550);
  engine.handleInput("START", undefined, 560);
  assert.equal(engine.getScreen(), "title");
  assert.equal(engine.getSnapshot().nickname, "AB");

  // Start Snake via title menu "1P START"
  engine.handleInput("A", undefined, 600);
  assert.equal(engine.getScreen(), "playing");
  assert.equal(engine.getSnapshot().length, 3);

  // Test pad visual state & anti-reversal guard
  engine.handleInput("LEFT", undefined, 610); // Opposite of initial RIGHT -> ignored
  engine.handleInput("UP", undefined, 615);
  assert.equal(engine.getActivePadState(620).dir, "UP");

  // Pause & resume via START
  engine.handleInput("START", undefined, 630);
  assert.equal(engine.getScreen(), "paused");
  engine.handleInput("START", undefined, 640);
  assert.equal(engine.getScreen(), "playing");

  // Drive snake into top wall until gameover
  let t = 700;
  for (let i = 0; i < 20 && engine.getScreen() === "playing"; i++) {
    t += 160;
    engine.step(t);
  }
  assert.equal(engine.getScreen(), "gameover");

  // Test reduced-motion instant boot + simulated scored submission
  const rmEngine = new CrtArcadeEngine({
    reducedMotion: true,
    fetchFn: fakeFetch,
  });
  rmEngine.enterTheater(100);
  assert.equal(rmEngine.getScreen(), "title");

  // Click TOP 10 BOARD via UV (x=160, y=180)
  const hitBoard = rmEngine.handleUvClick(160 / LOGICAL_W, 1 - 180 / LOGICAL_H, 110);
  assert.equal(hitBoard, true);
  assert.equal(rmEngine.getScreen(), "leaderboard");
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(rmEngine.getSnapshot().entriesCount, 1);

  // Verify grid tile UV click on name_entry works (click 'J' at row 0 col 9: x=32+9*26+10, y=70+10)
  rmEngine.handleInput("B", undefined, 150);
  assert.equal(rmEngine.getScreen(), "title");
  rmEngine.handleUvClick(0.5, 1 - 156 / LOGICAL_H, 160);
  assert.equal(rmEngine.getScreen(), "name_entry");
  const jx = (32 + 9 * 26 + 10) / LOGICAL_W;
  const jy = 1 - (70 + 10) / LOGICAL_H;
  assert.equal(rmEngine.handleUvClick(jx, jy, 170), true);
  assert.equal(rmEngine.getSnapshot().draftNickname, "J");

  // Play with deterministic food directly in front of head -> eat -> crash -> save score -> leaderboard
  const origRandom = Math.random;
  try {
    // 22x16 grid (column-major x*16+y) excluding [(5,8),(6,8),(7,8)] has 349 cells;
    // index 165 picks (10, 8) directly in front of (7, 8) moving RIGHT.
    Math.random = () => 165 / 349;
    const scoreEngine = new CrtArcadeEngine({
      reducedMotion: true,
      fetchFn: fakeFetch,
    });
    scoreEngine.enterTheater(100);
    scoreEngine.handleInput("A", undefined, 110); // 1P START
    assert.equal(scoreEngine.getScreen(), "playing");

    // Step across food until eaten (score > 0) then crash into right wall
    let st = 120;
    for (let i = 0; i < 30 && scoreEngine.getScreen() === "playing"; i++) {
      st += 160;
      scoreEngine.step(st);
    }
    assert.equal(scoreEngine.getScreen(), "gameover");
    assert.ok(scoreEngine.getSnapshot().score >= 10, "Snake must have eaten food");

    // SAVE SCORE with empty nickname opens name_entry, then DONE submits POST /api/leaderboard
    scoreEngine.handleInput("A", undefined, st + 10);
    assert.equal(scoreEngine.getScreen(), "name_entry");
    scoreEngine.handleInput("CHAR", "Z", st + 20);
    scoreEngine.handleInput("CHAR", "J", st + 30);
    scoreEngine.handleInput("START", undefined, st + 40);
    await new Promise((r) => setTimeout(r, 15));
    assert.equal(scoreEngine.getScreen(), "leaderboard");
    assert.equal(posted.length, 1);
    assert.equal(posted[0].nickname, "ZJ");
    assert.ok(posted[0].score >= 10);
    assert.match(scoreEngine.getSnapshot().boardStatus, /#1 OVERALL - SAVED/);
    scoreEngine.dispose();
  } finally {
    Math.random = origRandom;
  }

  engine.dispose();
  rmEngine.dispose();
})();

console.log("verify-crt-arcade: PASS (3D Box3 bounds + arcade FSM + UV clicks)");
