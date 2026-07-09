export class UI {
  constructor() {
    this.timerEl = document.getElementById("timer");
    this.codeSlots = Array.from(document.querySelectorAll(".code-slot"));
    this.crosshair = document.getElementById("crosshair");
    this.interactBtn = document.getElementById("interact-btn");
    this.interactLabel = document.getElementById("interact-label");
    this.toast = document.getElementById("message-toast");
    this.startOverlay = document.getElementById("start-overlay");
    this.winOverlay = document.getElementById("win-overlay");
    this.winTime = document.getElementById("win-time");

    this._toastTimeout = null;
  }

  setTimer(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = Math.floor(seconds % 60).toString().padStart(2, "0");
    this.timerEl.textContent = `${m}:${s}`;
  }

  setCodeSlot(index, digit) {
    const el = this.codeSlots[index];
    if (!el) return;
    el.textContent = digit;
    el.classList.add("filled");
  }

  setInteractEnabled(enabled, label) {
    this.interactBtn.classList.toggle("enabled", enabled);
    this.crosshair.classList.toggle("active", enabled);
    if (label) this.interactLabel.textContent = label;
  }

  showToast(text, duration = 2200) {
    this.toast.textContent = text;
    this.toast.classList.add("show");
    if (this._toastTimeout) clearTimeout(this._toastTimeout);
    this._toastTimeout = setTimeout(() => {
      this.toast.classList.remove("show");
    }, duration);
  }

  hideStart() {
    this.startOverlay.classList.add("hidden");
  }

  showWin(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = Math.floor(seconds % 60).toString().padStart(2, "0");
    this.winTime.textContent = `脱出タイム: ${m}:${s}`;
    this.winOverlay.classList.remove("hidden");
  }

  hideWin() {
    this.winOverlay.classList.add("hidden");
  }
}
