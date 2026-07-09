const MAX_JOYSTICK_RADIUS = 55;

export class TouchControls {
  constructor({ joystickZone, joystickBase, joystickNub, lookZone }) {
    this.joystickZone = joystickZone;
    this.joystickBase = joystickBase;
    this.joystickNub = joystickNub;
    this.lookZone = lookZone;

    this.moveVec = { x: 0, y: 0 };
    this.pendingLook = { dx: 0, dy: 0 };

    this._joystickPointerId = null;
    this._joystickOrigin = { x: 0, y: 0 };

    this._lookPointerId = null;
    this._lookLast = { x: 0, y: 0 };

    this._bindJoystick();
    this._bindLook();
    this._bindKeyboard();
  }

  _bindJoystick() {
    const zone = this.joystickZone;

    zone.addEventListener("pointerdown", (e) => {
      if (this._joystickPointerId !== null) return;
      this._joystickPointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);

      const rect = zone.getBoundingClientRect();
      this._joystickOrigin = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      this.joystickBase.style.left = `${this._joystickOrigin.x}px`;
      this.joystickBase.style.top = `${this._joystickOrigin.y}px`;
      this.joystickBase.classList.add("active");
      this._updateNub(0, 0);
    });

    zone.addEventListener("pointermove", (e) => {
      if (e.pointerId !== this._joystickPointerId) return;
      const rect = zone.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      let dx = x - this._joystickOrigin.x;
      let dy = y - this._joystickOrigin.y;
      const len = Math.hypot(dx, dy);
      if (len > MAX_JOYSTICK_RADIUS) {
        dx = (dx / len) * MAX_JOYSTICK_RADIUS;
        dy = (dy / len) * MAX_JOYSTICK_RADIUS;
      }
      this._updateNub(dx, dy);
      this.moveVec.x = dx / MAX_JOYSTICK_RADIUS;
      this.moveVec.y = -dy / MAX_JOYSTICK_RADIUS;
    });

    const release = (e) => {
      if (e.pointerId !== this._joystickPointerId) return;
      this._joystickPointerId = null;
      this.moveVec.x = 0;
      this.moveVec.y = 0;
      this.joystickBase.classList.remove("active");
      this._updateNub(0, 0);
    };
    zone.addEventListener("pointerup", release);
    zone.addEventListener("pointercancel", release);
  }

  _updateNub(dx, dy) {
    this.joystickNub.style.transform = `translate(${dx}px, ${dy}px)`;
  }

  _bindLook() {
    const zone = this.lookZone;

    zone.addEventListener("pointerdown", (e) => {
      if (this._lookPointerId !== null) return;
      this._lookPointerId = e.pointerId;
      zone.setPointerCapture(e.pointerId);
      this._lookLast = { x: e.clientX, y: e.clientY };
    });

    zone.addEventListener("pointermove", (e) => {
      if (e.pointerId !== this._lookPointerId) return;
      const dx = e.clientX - this._lookLast.x;
      const dy = e.clientY - this._lookLast.y;
      this._lookLast = { x: e.clientX, y: e.clientY };
      this.pendingLook.dx += dx;
      this.pendingLook.dy += dy;
    });

    const release = (e) => {
      if (e.pointerId !== this._lookPointerId) return;
      this._lookPointerId = null;
    };
    zone.addEventListener("pointerup", release);
    zone.addEventListener("pointercancel", release);
  }

  _bindKeyboard() {
    this._keys = new Set();
    window.addEventListener("keydown", (e) => this._keys.add(e.code));
    window.addEventListener("keyup", (e) => this._keys.delete(e.code));
  }

  consumeLookDelta() {
    const delta = { dx: this.pendingLook.dx, dy: this.pendingLook.dy };
    this.pendingLook.dx = 0;
    this.pendingLook.dy = 0;
    return delta;
  }

  getMoveVector() {
    if (this._keys && this._keys.size > 0) {
      let x = 0;
      let y = 0;
      if (this._keys.has("KeyW") || this._keys.has("ArrowUp")) y += 1;
      if (this._keys.has("KeyS") || this._keys.has("ArrowDown")) y -= 1;
      if (this._keys.has("KeyD") || this._keys.has("ArrowRight")) x += 1;
      if (this._keys.has("KeyA") || this._keys.has("ArrowLeft")) x -= 1;
      if (x !== 0 || y !== 0) {
        const len = Math.hypot(x, y);
        return { x: x / len, y: y / len };
      }
    }
    return this.moveVec;
  }
}
