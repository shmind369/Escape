import * as THREE from "three";
import { buildBuilding, WALL_HEIGHT } from "./game/Building.js";
import { createInteractables } from "./game/Interactables.js";
import { Player } from "./game/Player.js";
import { TouchControls } from "./game/TouchControls.js";
import { UI } from "./game/UI.js";

const INTERACT_ANGLE_COS = Math.cos((35 * Math.PI) / 180);

function init() {
  const canvas = document.getElementById("scene");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05060a);
  scene.fog = new THREE.Fog(0x05060a, 8, 26);

  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0x556677, 0x0a0a0f, 0.55));

  const { colliders, door } = buildBuilding(scene);
  const { items: interactables, keypad } = createInteractables(scene);

  const player = new Player(camera, new THREE.Vector3(0, 0, 1));

  const controls = new TouchControls({
    joystickZone: document.getElementById("joystick-zone"),
    joystickBase: document.getElementById("joystick-base"),
    joystickNub: document.getElementById("joystick-nub"),
    lookZone: document.getElementById("look-zone"),
  });

  const ui = new UI();

  let collectedCount = 0;
  let started = false;
  let won = false;
  let elapsed = 0;
  let focusedInteractable = null;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  function findFocusedInteractable() {
    const camPos = camera.position;
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);

    let best = null;
    let bestDist = Infinity;

    for (const item of interactables) {
      if (item.type === "note" && item.collected) continue;
      const toItem = new THREE.Vector3().subVectors(item.mesh.position, camPos);
      const dist = toItem.length();
      if (dist > item.interactRadius) continue;
      toItem.normalize();
      if (toItem.dot(forward) < INTERACT_ANGLE_COS) continue;
      if (dist < bestDist) {
        best = item;
        bestDist = dist;
      }
    }
    return best;
  }

  function tryInteract() {
    if (!started || won || !focusedInteractable) return;
    const item = focusedInteractable;

    if (item.type === "note" && !item.collected) {
      item.consume();
      const idx = interactables.filter((i) => i.type === "note").indexOf(item);
      collectedCount += 1;
      ui.setCodeSlot(idx, item.digit);
      ui.showToast(`${item.label}を見つけた: 「${item.digit}」`);
    } else if (item.type === "keypad") {
      if (collectedCount < 3) {
        ui.showToast(`コードが不足しています (${collectedCount}/3)`);
      } else if (!keypad.unlocked) {
        keypad.setUnlocked();
        const idx = colliders.indexOf(door.collider);
        if (idx !== -1) colliders.splice(idx, 1);
        door.light.color.set(0x55ff88);
        door.opening = true;
        ui.showToast("扉のロックが解除された！");
        setTimeout(() => {
          won = true;
          ui.showWin(elapsed);
        }, 1400);
      }
    }
  }

  document.getElementById("interact-btn").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    tryInteract();
  });

  document.getElementById("start-btn").addEventListener("click", () => {
    started = true;
    ui.hideStart();
  });

  document.getElementById("restart-btn").addEventListener("click", () => {
    window.location.reload();
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);

    if (started && !won) {
      elapsed += dt;
      ui.setTimer(elapsed);

      const look = controls.consumeLookDelta();
      player.applyLookDelta(look.dx, look.dy);
      player.update(dt, controls.getMoveVector(), colliders);

      for (const item of interactables) item.update(dt, elapsed);

      if (door.opening && door.mesh.visible) {
        door.mesh.position.y -= dt * 2.2;
        if (door.mesh.position.y <= -WALL_HEIGHT) {
          door.mesh.visible = false;
        }
      }

      focusedInteractable = findFocusedInteractable();
      if (focusedInteractable) {
        const label = focusedInteractable.type === "note" ? "拾う" : "使う";
        ui.setInteractEnabled(true, label);
      } else {
        ui.setInteractEnabled(false, "調べる");
      }
    }

    renderer.render(scene, camera);
  }

  animate();
}

init();
