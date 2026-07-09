import * as THREE from "three";
import { resolveCollisions } from "./Collision.js";

const EYE_HEIGHT = 1.6;
const RADIUS = 0.32;
const MOVE_SPEED = 3.4; // meters / second
const LOOK_SENSITIVITY = 0.0035;
const MAX_PITCH = Math.PI / 2 - 0.08;

export class Player {
  constructor(camera, startPosition) {
    this.camera = camera;
    this.position = new THREE.Vector3().copy(startPosition);
    this.yaw = 0; // face -Z, toward the study room doorway
    this.pitch = 0;
    this.camera.rotation.order = "YXZ";
    this._syncCamera();
  }

  applyLookDelta(dx, dy) {
    this.yaw -= dx * LOOK_SENSITIVITY;
    this.pitch -= dy * LOOK_SENSITIVITY;
    this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch));
  }

  update(dt, moveVec, colliders) {
    if (moveVec.x !== 0 || moveVec.y !== 0) {
      const forward = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)).negate();
      const right = new THREE.Vector3(-forward.z, 0, forward.x);

      const dir = new THREE.Vector3();
      dir.addScaledVector(forward, moveVec.y);
      dir.addScaledVector(right, moveVec.x);
      if (dir.lengthSq() > 1) dir.normalize();

      this.position.x += dir.x * MOVE_SPEED * dt;
      this.position.z += dir.z * MOVE_SPEED * dt;
      resolveCollisions(this.position, RADIUS, colliders);
    }
    this._syncCamera();
  }

  _syncCamera() {
    this.camera.position.set(this.position.x, EYE_HEIGHT, this.position.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }
}
