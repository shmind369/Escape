import * as THREE from "three";

export const WALL_HEIGHT = 3.2;
const WALL_THICKNESS = 0.3;

const ROOM_COLORS = {
  hall: 0x6b6f7a,
  study: 0x5a4a6b,
  storage: 0x4a6b5a,
  bedroom: 0x6b5a4a,
  corridor: 0x555a66,
};

function wallMaterial(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.05 });
}

/**
 * Builds one axis-aligned wall segment (both the render mesh and its
 * collider) between two points. Segments are always axis-aligned in this
 * building, so only one of dx/dz will be non-zero.
 */
function addWallSegment(group, colliders, x1, z1, x2, z2, color) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  if (length < 1e-6) return;

  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const horizontal = Math.abs(dx) >= Math.abs(dz);

  const width = horizontal ? length : WALL_THICKNESS;
  const depth = horizontal ? WALL_THICKNESS : length;

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, WALL_HEIGHT, depth),
    wallMaterial(color)
  );
  mesh.position.set(cx, WALL_HEIGHT / 2, cz);
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  group.add(mesh);

  colliders.push({
    minX: cx - width / 2,
    maxX: cx + width / 2,
    minZ: cz - depth / 2,
    maxZ: cz + depth / 2,
  });
}

/** Adds a straight wall along one axis, leaving a doorway gap in the middle. */
function addWallWithDoorway(group, colliders, axis, fixed, from, to, gapHalf, color) {
  const gapStart = -gapHalf;
  const gapEnd = gapHalf;
  if (axis === "x") {
    addWallSegment(group, colliders, from, fixed, gapStart, fixed, color);
    addWallSegment(group, colliders, gapEnd, fixed, to, fixed, color);
  } else {
    addWallSegment(group, colliders, fixed, from, fixed, gapStart, color);
    addWallSegment(group, colliders, fixed, gapEnd, fixed, to, color);
  }
}

function addFloor(group, minX, maxX, minZ, maxZ, color) {
  const w = maxX - minX;
  const d = maxZ - minZ;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color, roughness: 1 })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
  mesh.receiveShadow = true;
  group.add(mesh);
}

function addCeiling(group, minX, maxX, minZ, maxZ) {
  const w = maxX - minX;
  const d = maxZ - minZ;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color: 0x14151c, roughness: 1 })
  );
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set((minX + maxX) / 2, WALL_HEIGHT, (minZ + maxZ) / 2);
  group.add(mesh);
}

function addRoomLight(group, x, z, color, intensity = 6) {
  const light = new THREE.PointLight(color, intensity, 12, 2);
  light.position.set(x, WALL_HEIGHT - 0.4, z);
  group.add(light);
}

const DOOR_GAP = 1.1; // half-width of doorway openings between hall and rooms

export function buildBuilding(scene) {
  const group = new THREE.Group();
  const colliders = [];

  // ---- Hall (x:-4..4, z:-4..4) ----
  addFloor(group, -4, 4, -4, 4, 0x7a7d87);
  addCeiling(group, -4, 4, -4, 4);
  addWallWithDoorway(group, colliders, "x", -4, -4, 4, DOOR_GAP, ROOM_COLORS.hall); // north
  addWallWithDoorway(group, colliders, "x", 4, -4, 4, DOOR_GAP, ROOM_COLORS.hall); // south
  addWallWithDoorway(group, colliders, "z", -4, -4, 4, DOOR_GAP, ROOM_COLORS.hall); // west
  addWallWithDoorway(group, colliders, "z", 4, -4, 4, DOOR_GAP, ROOM_COLORS.hall); // east
  addRoomLight(group, 0, 0, 0xfff1d0, 5);

  // ---- Study room (north, x:-3..3, z:-10..-4) ----
  addFloor(group, -3, 3, -10, -4, 0x4a3d5c);
  addCeiling(group, -3, 3, -10, -4);
  addWallSegment(group, colliders, -3, -10, 3, -10, ROOM_COLORS.study); // far wall
  addWallSegment(group, colliders, -3, -10, -3, -4, ROOM_COLORS.study); // west wall
  addWallSegment(group, colliders, 3, -10, 3, -4, ROOM_COLORS.study); // east wall
  addRoomLight(group, 0, -7.5, 0x9fb8ff, 6);

  // ---- Storage room (east, x:4..10, z:-3..3) ----
  addFloor(group, 4, 10, -3, 3, 0x3d5c4a);
  addCeiling(group, 4, 10, -3, 3);
  addWallSegment(group, colliders, 10, -3, 10, 3, ROOM_COLORS.storage); // far wall
  addWallSegment(group, colliders, 4, -3, 10, -3, ROOM_COLORS.storage); // north wall
  addWallSegment(group, colliders, 4, 3, 10, 3, ROOM_COLORS.storage); // south wall
  addRoomLight(group, 7.5, 0, 0x9fffb8, 6);

  // ---- Bedroom (west, x:-10..-4, z:-3..3) ----
  addFloor(group, -10, -4, -3, 3, 0x5c4a3d);
  addCeiling(group, -10, -4, -3, 3);
  addWallSegment(group, colliders, -10, -3, -10, 3, ROOM_COLORS.bedroom); // far wall
  addWallSegment(group, colliders, -10, -3, -4, -3, ROOM_COLORS.bedroom); // north wall
  addWallSegment(group, colliders, -10, 3, -4, 3, ROOM_COLORS.bedroom); // south wall
  addRoomLight(group, -7.5, 0, 0xffcf9f, 6);

  // ---- Exit corridor (south, x:-1.5..1.5, z:4..9) ----
  addFloor(group, -1.5, 1.5, 4, 9, 0x4a4d57);
  addCeiling(group, -1.5, 1.5, 4, 9);
  addWallSegment(group, colliders, -1.5, 4, -1.5, 9, ROOM_COLORS.corridor); // west wall
  addWallSegment(group, colliders, 1.5, 4, 1.5, 9, ROOM_COLORS.corridor); // east wall
  addRoomLight(group, 0, 6.5, 0xffffff, 4);

  // Exit door slab: blocks the corridor until unlocked.
  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3, WALL_HEIGHT, WALL_THICKNESS),
    new THREE.MeshStandardMaterial({ color: 0x8a2e2e, roughness: 0.6, metalness: 0.2, emissive: 0x330000 })
  );
  doorMesh.position.set(0, WALL_HEIGHT / 2, 9);
  group.add(doorMesh);

  const doorCollider = { minX: -1.5, maxX: 1.5, minZ: 8.85, maxZ: 9.15 };
  colliders.push(doorCollider);

  const exitLight = new THREE.PointLight(0xff5555, 3, 6, 2);
  exitLight.position.set(0, 2.4, 8.7);
  group.add(exitLight);

  scene.add(group);

  return {
    group,
    colliders,
    door: { mesh: doorMesh, collider: doorCollider, light: exitLight },
  };
}
