import * as THREE from "three";

// The 3-digit code hidden across the building's three rooms, in collection order.
export const CODE_DIGITS = ["4", "9", "2"];

function makeGlowSprite(color) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,0.9)");
  grad.addColorStop(0.35, color);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.4, 1.4, 1.4);
  return sprite;
}

class Note {
  constructor(scene, { position, digit, colorHex, label }) {
    this.type = "note";
    this.digit = digit;
    this.label = label;
    this.collected = false;
    this.interactRadius = 2.2;
    this.baseY = position.y;
    this.position = position.clone();

    const group = new THREE.Group();
    group.position.copy(position);

    const paper = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.65, 0.03),
      new THREE.MeshStandardMaterial({
        color: 0xf5ecd8,
        emissive: new THREE.Color(colorHex),
        emissiveIntensity: 0.4,
        roughness: 0.6,
      })
    );
    group.add(paper);

    const glow = makeGlowSprite(`#${colorHex.toString(16).padStart(6, "0")}`);
    glow.position.y = 0;
    group.add(glow);

    const light = new THREE.PointLight(colorHex, 2.5, 4, 2);
    group.add(light);

    scene.add(group);
    this.mesh = group;
  }

  update(dt, elapsed) {
    if (this.collected) return;
    this.mesh.rotation.y += dt * 0.8;
    this.mesh.position.y = this.baseY + Math.sin(elapsed * 1.6) * 0.08;
  }

  get lookTargetY() {
    return this.mesh.position.y;
  }

  consume() {
    this.collected = true;
    this.mesh.visible = false;
  }
}

class Keypad {
  constructor(scene, { position }) {
    this.type = "keypad";
    this.collected = false; // keypad never "consumes" itself, but keep the interface uniform
    this.interactRadius = 2.4;
    this.position = position.clone();
    this.unlocked = false;

    const group = new THREE.Group();
    group.position.copy(position);

    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.6, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x222530, roughness: 0.5, metalness: 0.4 })
    );
    group.add(panel);

    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x330000, emissive: 0x661111, emissiveIntensity: 0.8 })
    );
    screen.position.set(0, 0.12, 0.045);
    group.add(screen);
    this.screen = screen;

    scene.add(group);
    this.mesh = group;
  }

  update() {}

  setUnlocked() {
    this.unlocked = true;
    this.screen.material.color.set(0x003300);
    this.screen.material.emissive.set(0x33ff55);
  }
}

export function createInteractables(scene) {
  const items = [];

  items.push(
    new Note(scene, {
      position: new THREE.Vector3(0, 1.3, -7.8),
      digit: CODE_DIGITS[0],
      colorHex: 0x6fa8ff,
      label: "書斎のメモ",
    })
  );
  items.push(
    new Note(scene, {
      position: new THREE.Vector3(7.8, 1.3, 0),
      digit: CODE_DIGITS[1],
      colorHex: 0x6fffa0,
      label: "倉庫のメモ",
    })
  );
  items.push(
    new Note(scene, {
      position: new THREE.Vector3(-7.8, 1.3, 0),
      digit: CODE_DIGITS[2],
      colorHex: 0xffcf6f,
      label: "寝室のメモ",
    })
  );

  const keypad = new Keypad(scene, { position: new THREE.Vector3(0, 1.3, 8.6) });
  items.push(keypad);

  return { items, keypad };
}
