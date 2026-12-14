
/* =====================================================
   GCS: GRAND CITY STORIES
   FOLLOW CAMERA
   PK GAMES
   ===================================================== */

import * as THREE from "three";

export class FollowCamera {
  constructor(camera, player) {
    this.camera = camera;
    this.player = player;

    this.offset = new THREE.Vector3(0, 4.5, 8);
    this.targetOffset = new THREE.Vector3(0, 1.4, 0);

    this.smoothness = 5;
    this.lookTarget = new THREE.Vector3();
    this.desiredPosition = new THREE.Vector3();
  }

  update(delta) {
    if (!this.camera || !this.player) return;

    const rotation = this.player.rotation.y;

    this.desiredPosition
      .copy(this.offset)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), rotation)
      .add(this.player.position);

    this.camera.position.lerp(
      this.desiredPosition,
      Math.min(delta * this.smoothness, 1)
    );

    this.lookTarget
      .copy(this.targetOffset)
      .add(this.player.position);

    this.camera.lookAt(this.lookTarget);
  }

  setDistance(distance) {
    this.offset.z = THREE.MathUtils.clamp(distance, 5, 14);
  }

  setHeight(height) {
    this.offset.y = THREE.MathUtils.clamp(height, 2, 8);
  }
}
