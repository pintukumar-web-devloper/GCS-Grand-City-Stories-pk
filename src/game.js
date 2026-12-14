
/* =====================================================
   GCS: GRAND CITY STORIES
   PK GAMES | ANGEL VALLEY
   MAIN GAME ENTRY
   ===================================================== */

import * as THREE from "three";

const Game = {
  scene: null,
  camera: null,
  renderer: null,
  clock: null,
  player: null,
  running: false,

  elements: {},

  init() {
    this.cacheElements();

    if (!this.elements.canvas) {
      console.error("GCS: Game canvas not found.");
      return;
    }

    this.createScene();
    this.createCamera();
    this.createRenderer();
    this.createLights();
    this.createGround();
    this.createPlayer();
    this.createClock();
    this.bindEvents();

    this.resize();
    this.showMenu();

    console.log("GCS: Angel Valley initialized.");
  },

  cacheElements() {
    const ids = [
      "loading-screen",
      "main-menu",
      "game-screen",
      "game-canvas",
      "start-button",
      "garage-button",
      "settings-button",
      "game-time"
    ];

    ids.forEach((id) => {
      this.elements[id] = document.getElementById(id);
    });
  },

  createScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x91b8d5);
    this.scene.fog = new THREE.Fog(0x91b8d5, 35, 180);
  },

  createCamera() {
    this.camera = new THREE.PerspectiveCamera(
      65,
      16 / 9,
      0.1,
      500
    );

    this.camera.position.set(0, 5, 9);
  },

  createRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.elements["game-canvas"],
      antialias: false,
      alpha: false,
      powerPreference: "high-performance"
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5)
    );

    this.renderer.shadowMap.enabled = false;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
  },

  createLights() {
    const ambient = new THREE.HemisphereLight(
      0xc5ddff,
      0x39402d,
      2
    );

    this.scene.add(ambient);

    const sunlight = new THREE.DirectionalLight(
      0xffe0b0,
      2.2
    );

    sunlight.position.set(-30, 60, 25);
    this.scene.add(sunlight);
  },

  createGround() {
    const groundGeometry = new THREE.PlaneGeometry(300, 300);

    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x65735c,
      roughness: 1
    });

    const ground = new THREE.Mesh(
      groundGeometry,
      groundMaterial
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;

    this.scene.add(ground);

    this.createRoad(0, 0, 12, 300);
    this.createRoad(0, 0, 300, 12);
  },

  createRoad(x, z, width, length) {
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(width, length),
      new THREE.MeshStandardMaterial({
        color: 0x292e35,
        roughness: 0.95
      })
    );

    road.rotation.x = -Math.PI / 2;
    road.position.set(x, 0.01, z);

    this.scene.add(road);
  },

  createPlayer() {
    const group = new THREE.Group();

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x263d5b,
      roughness: 0.8
    });

    const skinMaterial = new THREE.MeshStandardMaterial({
      color: 0xb87952,
      roughness: 0.9
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.38, 0.65, 4, 8),
      bodyMaterial
    );

    body.position.y = 1.05;
    group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 12, 12),
      skinMaterial
    );

    head.position.y = 1.85;
    group.add(head);

    group.position.set(0, 0, 3);

    this.scene.add(group);
    this.player = group;
  },

  createClock() {
    this.clock = new THREE.Clock();
  },

  bindEvents() {
    this.elements["start-button"]?.addEventListener(
      "click",
      () => this.startGame()
    );

    this.elements["garage-button"]?.addEventListener(
      "click",
      () => alert("Character Garage is under development.")
    );

    this.elements["settings-button"]?.addEventListener(
      "click",
      () => alert("Settings are under development.")
    );

    window.addEventListener("resize", () => this.resize());

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.clock) {
        this.clock.stop();
      } else if (this.running && this.clock) {
        this.clock.start();
      }
    });
  },

  showMenu() {
    this.elements["loading-screen"]?.classList.add("hidden");
    this.elements["game-screen"]?.classList.add("hidden");
    this.elements["main-menu"]?.classList.remove("hidden");
  },

  startGame() {
    this.elements["main-menu"]?.classList.add("hidden");
    this.elements["game-screen"]?.classList.remove("hidden");

    this.resize();

    this.running = true;
    this.clock.start();

    this.animate();
  },

  resize() {
    if (!this.renderer || !this.camera) return;

    const canvas = this.elements["game-canvas"];
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height, false);
  },

  update(delta) {
    if (!this.player) return;

    const target = this.player.position.clone();
    target.y += 2.5;
    target.z += 7;

    this.camera.position.lerp(target, Math.min(delta * 4, 1));

    const lookTarget = this.player.position.clone();
    lookTarget.y += 1;

    this.camera.lookAt(lookTarget);

    const timeElement = this.elements["game-time"];

    if (timeElement) {
      timeElement.textContent = "08:00";
    }
  },

  animate() {
    if (!this.running) return;

    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.05);

    this.update(delta);
    this.renderer.render(this.scene, this.camera);
  }
};

Game.init();
  
