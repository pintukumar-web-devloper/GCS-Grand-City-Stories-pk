
/* =====================================================
   GCS: GRAND CITY STORIES
   THIRD PERSON TOUCH CAMERA
   PK GAMES
   ===================================================== */

import * as THREE from "three";

export class FollowCamera {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;

    this.distance = 7;
    this.height = 3.2;
    this.lookHeight = 1.35;

    this.yaw = 0;
    this.pitch = 0.12;

    this.minPitch = -0.35;
    this.maxPitch = 0.75;

    this.sensitivity = 0.006;
    this.smoothness = 10;

    this.dragging = false;
    this.pointerId = null;
    this.lastX = 0;
    this.lastY = 0;

    this.targetPosition = new THREE.Vector3();
    this.lookTarget = new THREE.Vector3();
    this.offset = new THREE.Vector3();

    this.gameScreen = document.getElementById("game-screen");

    this.bindTouchControls();
  }

  bindTouchControls() {
    if (!this.gameScreen) {
      console.error("GCS: Game screen not found.");
      return;
    }

    this.gameScreen.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      // Left side is reserved for movement joystick.
      if (event.clientX < window.innerWidth / 2) return;

      // Ignore HUD buttons and other controls.
      if (event.target.closest("button")) return;

      if (this.pointerId !== null) return;

      this.pointerId = event.pointerId;
      this.dragging = true;

      this.lastX = event.clientX;
      this.lastY = event.clientY;

      this.gameScreen.setPointerCapture(event.pointerId);
    });

    this.gameScreen.addEventListener("pointermove", (event) => {
      if (!this.dragging || event.pointerId !== this.pointerId) return;

      const deltaX = event.clientX - this.lastX;
      const deltaY = event.clientY - this.lastY;

      this.lastX = event.clientX;
      this.lastY = event.clientY;

      this.yaw -= deltaX * this.sensitivity;
      this.pitch -= deltaY * this.sensitivity;

      this.pitch = THREE.MathUtils.clamp(
        this.pitch,
        this.minPitch,
        this.maxPitch
      );
    });

    const stopDragging = (event) => {
      if (event.pointerId !== this.pointerId) return;

      this.dragging = false;
      this.pointerId = null;
    };

    this.gameScreen.addEventListener("pointerup", stopDragging);
    this.gameScreen.addEventListener("pointercancel", stopDragging);
    this.gameScreen.addEventListener("lostpointercapture", stopDragging);
  }

  update(delta) {
    if (!this.camera || !this.player) return;

    const horizontalDistance =
      Math.cos(this.pitch) * this.distance;

    const verticalDistance =
      Math.sin(this.pitch) * this.distance;

    this.offset.set(
      Math.sin(this.yaw) * horizontalDistance,
      this.height + verticalDistance,
      Math.cos(this.yaw) * horizontalDistance
    );

    this.targetPosition
      .copy(this.player.position)
      .add(this.offset);

    this.camera.position.lerp(
      this.targetPosition,
      Math.min(delta * this.smoothness, 1)
    );

    this.lookTarget
      .copy(this.player.position);

    this.lookTarget.y += this.lookHeight;

    this.camera.lookAt(this.lookTarget);
  }

  setDistance(value) {
    this.distance = THREE.MathUtils.clamp(value, 4, 12);
  }

  setSensitivity(value) {
    this.sensitivity = THREE.MathUtils.clamp(value, 0.002, 0.012);
  }

  resetView() {
    this.yaw = 0;
    this.pitch = 0.12;
  }
}
