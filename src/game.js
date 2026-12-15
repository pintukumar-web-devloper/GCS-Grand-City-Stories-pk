
/* =====================================================
   GCS: GRAND CITY STORIES
   MAIN GAME ENGINE
   CHARACTER + JOYSTICK + TOUCH CAMERA
   STUDIO: PK GAMES
   CREATED BY: PINTU KUMAR
   ===================================================== */

import * as THREE from "three";

import { createPlayer } from "./player/Player.js";
import { PlayerController } from "./player/PlayerController.js";
import { FollowCamera } from "./camera/FollowCamera.js";
import { Joystick } from "./controls/Joystick.js";

class GCSGame {
  constructor() {
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = null;

    this.player = null;
    this.playerController = null;
    this.followCamera = null;
    this.joystick = null;

    this.running = false;
    this.animationId = null;

    this.elements = {};
  }

  init() {
    this.cacheElements();

    if (!this.elements.canvas) {
      console.error("GCS: Game canvas not found!");
      return;
    }

    try {
      this.createScene();
      this.createCamera();
      this.createRenderer();
      this.createLights();
      this.createWorld();
      this.createPlayer();
      this.createControllers();

      this.clock = new THREE.Clock();

      this.bindEvents();
      this.resize();
      this.showMenu();

      console.log("GCS: Initialization successful.");
    } catch (error) {
      console.error("GCS Initialization Error:", error);
    }
  }

  cacheElements() {
    this.elements = {
      loading: document.getElementById("loading-screen"),
      menu: document.getElementById("main-menu"),
      game: document.getElementById("game-screen"),

      canvas: document.getElementById("game-canvas"),

      start: document.getElementById("start-button"),
      garage: document.getElementById("garage-button"),
      settings: document.getElementById("settings-button"),

      time: document.getElementById("game-time"),
      map: document.getElementById("map-button"),
      phone: document.getElementById("phone-button"),

      jump: document.getElementById("jump-button"),
      run: document.getElementById("run-button")
    };
  }

  createScene() {
    this.scene = new THREE.Scene();

    this.scene.background = new THREE.Color(0x87b9d9);

    this.scene.fog = new THREE.Fog(
      0x87b9d9,
      70,
      220
    );
  }

  createCamera() {
    this.camera = new THREE.PerspectiveCamera(
      65,
      16 / 9,
      0.1,
      500
    );

    this.camera.position.set(0, 5, 9);
  }

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.elements.canvas,
      antialias: false,
      alpha: false,
      powerPreference: "high-performance"
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5)
    );

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.renderer.shadowMap.enabled = false;
  }

  createLights() {
    const ambientLight = new THREE.HemisphereLight(
      0xffffff,
      0x52606b,
      2
    );

    this.scene.add(ambientLight);

    const sunlight = new THREE.DirectionalLight(
      0xffffff,
      2
    );

    sunlight.position.set(30, 50, 20);

    this.scene.add(sunlight);
  }

  createWorld() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(300, 300),
      new THREE.MeshStandardMaterial({
        color: 0x4c7650,
        roughness: 1
      })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;

    this.scene.add(ground);

    const roadMaterial = new THREE.MeshStandardMaterial({
      color: 0x30343a,
      roughness: 0.95
    });

    const mainRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 300),
      roadMaterial
    );

    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.y = 0.01;

    this.scene.add(mainRoad);

    const crossRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(300, 14),
      roadMaterial
    );

    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.y = 0.02;

    this.scene.add(crossRoad);
  }

  createPlayer() {
    this.player = createPlayer();

    if (!this.player) {
      throw new Error("Player creation failed.");
    }

    this.player.position.set(0, 0, 0);

    this.scene.add(this.player);
  }

  createControllers() {
    this.playerController = new PlayerController(
      this.player,
      this.camera
    );

    this.followCamera = new FollowCamera(
      this.camera,
      this.player
    );

    this.joystick = new Joystick((x, y) => {
      this.playerController.setJoystick(x, y);
    });

    this.followCamera.update(1);
  }

  bindEvents() {
    window.addEventListener("resize", () => {
      this.resize();
    });

    if (this.elements.start) {
      this.elements.start.addEventListener("click", () => {
        this.startGame();
      });
    }

    if (this.elements.garage) {
      this.elements.garage.addEventListener("click", () => {
        alert("GCS Garage Coming Soon!");
      });
    }

    if (this.elements.settings) {
      this.elements.settings.addEventListener("click", () => {
        alert("GCS Settings Coming Soon!");
      });
    }

    if (this.elements.jump) {
      this.elements.jump.addEventListener("click", () => {
        if (this.running) {
          this.playerController.jump();
        }
      });
    }

    if (this.elements.run) {
      const startRunning = (event) => {
        event.preventDefault();

        if (this.running) {
          this.playerController.setRunning(true);
        }
      };

      const stopRunning = () => {
        this.playerController.setRunning(false);
      };

      this.elements.run.addEventListener(
        "pointerdown",
        startRunning
      );

      this.elements.run.addEventListener(
        "pointerup",
        stopRunning
      );

      this.elements.run.addEventListener(
        "pointercancel",
        stopRunning
      );

      this.elements.run.addEventListener(
        "lostpointercapture",
        stopRunning
      );
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.pauseGame();
      }
    });
  }

  showMenu() {
    if (this.elements.loading) {
      this.elements.loading.classList.add("hidden");
    }

    if (this.elements.game) {
      this.elements.game.classList.add("hidden");
    }

    if (this.elements.menu) {
      this.elements.menu.classList.remove("hidden");
    }
  }

  startGame() {
    if (this.running) return;

    if (this.elements.menu) {
      this.elements.menu.classList.add("hidden");
    }

    if (this.elements.game) {
      this.elements.game.classList.remove("hidden");
    }

    this.resize();

    this.running = true;
    this.clock.start();

    this.animate();
  }

  pauseGame() {
    this.running = false;

    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    if (this.clock) {
      this.clock.stop();
    }

    if (this.joystick) {
      this.joystick.reset();
    }

    if (this.playerController) {
      this.playerController.setRunning(false);
    }
  }

  resize() {
    if (!this.camera || !this.renderer) return;

    const canvas = this.elements.canvas;

    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    if (width <= 0 || height <= 0) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height, false);
  }

  update(delta) {
    if (this.playerController) {
      this.playerController.update(delta);
    }

    if (this.followCamera) {
      this.followCamera.update(delta);
    }

    if (this.elements.time) {
      this.elements.time.textContent = "08:00 AM";
    }
  }

  animate() {
    if (!this.running) return;

    this.animationId = requestAnimationFrame(() => {
      this.animate();
    });

    const delta = Math.min(
      this.clock.getDelta(),
      0.05
    );

    this.update(delta);

    this.renderer.render(
      this.scene,
      this.camera
    );
  }
}

const Game = new GCSGame();

Game.init();

export default Game;
