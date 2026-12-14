
/* =====================================================
   GCS: GRAND CITY STORIES
   PLAYER CONTROLLER
   PK GAMES
   ===================================================== */

import * as THREE from "three";

export class PlayerController {
  constructor(player, camera) {
    this.player = player;
    this.camera = camera;

    this.walkSpeed = 4.5;
    this.runSpeed = 9;

    this.moveDirection = new THREE.Vector3();
    this.cameraForward = new THREE.Vector3();
    this.cameraRight = new THREE.Vector3();

    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      run: false
    };

    this.joystick = {
      x: 0,
      y: 0
    };

    this.verticalVelocity = 0;
    this.gravity = 20;
    this.jumpForce = 7;
    this.grounded = true;

    this.bindKeyboard();
  }

  bindKeyboard() {
    window.addEventListener("keydown", (event) => {
      switch (event.code) {
        case "KeyW":
        case "ArrowUp":
          this.keys.forward = true;
          break;

        case "KeyS":
        case "ArrowDown":
          this.keys.backward = true;
          break;

        case "KeyA":
        case "ArrowLeft":
          this.keys.left = true;
          break;

        case "KeyD":
        case "ArrowRight":
          this.keys.right = true;
          break;

        case "ShiftLeft":
        case "ShiftRight":
          this.keys.run = true;
          break;

        case "Space":
          this.jump();
          break;
      }
    });

    window.addEventListener("keyup", (event) => {
      switch (event.code) {
        case "KeyW":
        case "ArrowUp":
          this.keys.forward = false;
          break;

        case "KeyS":
        case "ArrowDown":
          this.keys.backward = false;
          break;

        case "KeyA":
        case "ArrowLeft":
          this.keys.left = false;
          break;

        case "KeyD":
        case "ArrowRight":
          this.keys.right = false;
          break;

        case "ShiftLeft":
        case "ShiftRight":
          this.keys.run = false;
          break;
      }
    });
  }

  setJoystick(x, y) {
    this.joystick.x = THREE.MathUtils.clamp(x, -1, 1);
    this.joystick.y = THREE.MathUtils.clamp(y, -1, 1);
  }

  setRunning(value) {
    this.keys.run = Boolean(value);
  }

  jump() {
    if (!this.grounded) return;

    this.verticalVelocity = this.jumpForce;
    this.grounded = false;
    this.player.userData.isJumping = true;
  }

  update(delta) {
    if (!this.player) return;

    const inputX =
      Number(this.keys.right) -
      Number(this.keys.left) +
      this.joystick.x;

    const inputZ =
      Number(this.keys.backward) -
      Number(this.keys.forward) +
      this.joystick.y;

    this.moveDirection.set(inputX, 0, inputZ);

    if (this.moveDirection.lengthSq() > 1) {
      this.moveDirection.normalize();
    }

    this.camera.getWorldDirection(this.cameraForward);
    this.cameraForward.y = 0;
    this.cameraForward.normalize();

    this.cameraRight.crossVectors(
      this.cameraForward,
      new THREE.Vector3(0, 1, 0)
    ).normalize();

    const forwardMovement = this.cameraForward.clone()
      .multiplyScalar(-this.moveDirection.z);

    const sideMovement = this.cameraRight.clone()
      .multiplyScalar(this.moveDirection.x);

    const movement = forwardMovement.add(sideMovement);

    const moving = movement.lengthSq() > 0.001;
    const running = moving && this.keys.run;

    const speed = running ? this.runSpeed : this.walkSpeed;

    if (moving) {
      movement.normalize();

      this.player.position.addScaledVector(
        movement,
        speed * delta
      );

      const targetRotation = Math.atan2(
        movement.x,
        movement.z
      );

      this.player.rotation.y = THREE.MathUtils.lerp(
        this.player.rotation.y,
        targetRotation,
        Math.min(delta * 10, 1)
      );
    }

    this.player.userData.isMoving = moving;
    this.player.userData.isRunning = running;

    // JUMP PHYSICS
    if (!this.grounded) {
      this.verticalVelocity -= this.gravity * delta;
      this.player.position.y += this.verticalVelocity * delta;

      if (this.player.position.y <= 0) {
        this.player.position.y = 0;
        this.verticalVelocity = 0;
        this.grounded = true;
        this.player.userData.isJumping = false;
      }
    }
  }
}
