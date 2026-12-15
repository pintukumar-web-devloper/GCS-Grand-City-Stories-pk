/* =====================================================
   GCS: GRAND CITY STORIES
   MOBILE JOYSTICK SYSTEM
   STUDIO: PK GAMES
   ===================================================== */

export class Joystick {
  constructor(onMove) {
    this.base = document.getElementById("joystick-base");
    this.knob = document.getElementById("joystick-knob");
    this.onMove = onMove;

    this.active = false;
    this.pointerId = null;

    this.centerX = 0;
    this.centerY = 0;

    this.maxDistance = 45;
    this.x = 0;
    this.y = 0;

    this.bindEvents();
  }

  bindEvents() {
    if (!this.base || !this.knob) {
      console.error("GCS: Joystick elements not found.");
      return;
    }

    this.base.addEventListener("pointerdown", (event) => {
      if (this.pointerId !== null) return;

      event.preventDefault();

      this.active = true;
      this.pointerId = event.pointerId;

      const rect = this.base.getBoundingClientRect();

      this.centerX = rect.left + rect.width / 2;
      this.centerY = rect.top + rect.height / 2;

      this.base.setPointerCapture(event.pointerId);
      this.updatePosition(event);
    });

    this.base.addEventListener("pointermove", (event) => {
      if (!this.active || event.pointerId !== this.pointerId) return;

      event.preventDefault();
      this.updatePosition(event);
    });

    const stop = (event) => {
      if (event.pointerId !== this.pointerId) return;

      this.active = false;
      this.pointerId = null;

      this.x = 0;
      this.y = 0;

      this.knob.style.transform = "translate(0px, 0px)";

      if (this.onMove) this.onMove(0, 0);
    };

    this.base.addEventListener("pointerup", stop);
    this.base.addEventListener("pointercancel", stop);
    this.base.addEventListener("lostpointercapture", stop);
  }

  updatePosition(event) {
    let dx = event.clientX - this.centerX;
    let dy = event.clientY - this.centerY;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > this.maxDistance) {
      const scale = this.maxDistance / distance;
      dx *= scale;
      dy *= scale;
    }

    this.x = dx / this.maxDistance;
    this.y = dy / this.maxDistance;

    this.knob.style.transform = `translate(${dx}px, ${dy}px)`;

    if (this.onMove) {
      this.onMove(this.x, this.y);
    }
  }

  reset() {
    this.active = false;
    this.pointerId = null;
    this.x = 0;
    this.y = 0;

    if (this.knob) {
      this.knob.style.transform = "translate(0px, 0px)";
    }

    if (this.onMove) this.onMove(0, 0);
  }
  }
