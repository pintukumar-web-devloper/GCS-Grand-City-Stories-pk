
import * as THREE from "three";
import { createPlayer } from "./player.js";

// ==========================================
// GCS: GRAND CITY STORIES
// STUDIO: PK GAMES
// CITY: ANGEL VALLEY
// LANDSCAPE 16:9 GAME
// ==========================================

// ---------- HTML ELEMENTS ----------
const loadingScreen = document.getElementById("loading-screen");
const mainMenu = document.getElementById("main-menu");
const gameScreen = document.getElementById("game-screen");
const canvas = document.getElementById("game-canvas");

const startButton = document.getElementById("start-button");
const garageButton = document.getElementById("garage-button");
const settingsButton = document.getElementById("settings-button");

const joystickBase = document.getElementById("joystick-base");
const joystickKnob = document.getElementById("joystick-knob");

const runButton = document.getElementById("run-button");
const jumpButton = document.getElementById("jump-button");

const gameTimeElement = document.getElementById("game-time");

// ---------- GAME STATE ----------
let gameStarted = false;
let isRunning = false;
let isJumping = false;

let joystickActive = false;
let joystickX = 0;
let joystickY = 0;

let jumpVelocity = 0;
let verticalVelocity = 0;

const clock = new THREE.Clock();

// ---------- THREE.JS SCENE ----------
const scene = new THREE.Scene();

scene.background = new THREE.Color(0x87b8d8);
scene.fog = new THREE.Fog(0x87b8d8, 45, 180);

const camera = new THREE.PerspectiveCamera(
  65,
  16 / 9,
  0.1,
  500
);

camera.position.set(0, 7, 12);

// ---------- RENDERER ----------
const renderer = new THREE.WebGLRenderer({
  canvas: canvas || undefined,
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

if (!canvas) {
  document.getElementById("game-screen").appendChild(renderer.domElement);
}

renderer.domElement.style.width = "100%";
renderer.domElement.style.height = "100%";
renderer.domElement.style.display = "block";

// ---------- LIGHTS ----------
const ambientLight = new THREE.HemisphereLight(
  0xffffff,
  0x536273,
  2
);
scene.add(ambientLight);

const sun = new THREE.DirectionalLight(0xffffff, 2.5);
sun.position.set(-30, 50, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

// ---------- MATERIALS ----------
const materials = {
  ground: new THREE.MeshStandardMaterial({ color: 0x64735b }),
  road: new THREE.MeshStandardMaterial({ color: 0x25282d }),
  line: new THREE.MeshStandardMaterial({ color: 0xe7d89a }),
  building1: new THREE.MeshStandardMaterial({ color: 0x9b9992 }),
  building2: new THREE.MeshStandardMaterial({ color: 0xb0a18d }),
  building3: new THREE.MeshStandardMaterial({ color: 0x626c79 }),
  window: new THREE.MeshStandardMaterial({
    color: 0x9bd2e5,
    emissive: 0x173442
  })
};

// ---------- GROUND ----------
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(400, 400),
  materials.ground
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.05;
ground.receiveShadow = true;
scene.add(ground);

// ---------- ROADS ----------
function createRoad(width, length, x, z) {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(width, length),
    materials.road
  );

  road.rotation.x = -Math.PI / 2;
  road.position.set(x, 0.01, z);
  road.receiveShadow = true;
  scene.add(road);
}

createRoad(14, 400, 0, 0);
createRoad(400, 14, 0, 0);
createRoad(10, 400, 45, 0);
createRoad(400, 10, 0, -45);

// ---------- ROAD MARKINGS ----------
function createRoadLines() {
  for (let i = -180; i <= 180; i += 12) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.025, 5),
      materials.line
    );

    line.position.set(0, 0.04, i);
    scene.add(line);
  }

  for (let i = -180; i <= 180; i += 12) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(5, 0.025, 0.25),
      materials.line
    );

    line.position.set(i, 0.04, 0);
    scene.add(line);
  }
}

createRoadLines();

// ---------- BUILDINGS ----------
function createBuilding(x, z, width, height, depth, material) {
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );

  building.position.set(x, height / 2, z);
  building.castShadow = true;
  building.receiveShadow = true;
  scene.add(building);

  // Front windows
  for (let y = 2; y < height - 1; y += 3) {
    for (let wx = -width / 2 + 1.5; wx < width / 2 - 1; wx += 3) {
      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 1.3, 0.08),
        materials.window
      );

      windowMesh.position.set(
        x + wx,
        y,
        z + depth / 2 + 0.05
      );

      scene.add(windowMesh);
    }
  }
}

// City blocks
const buildingMaterials = [
  materials.building1,
  materials.building2,
  materials.building3
];

for (let x = -75; x <= 75; x += 25) {
  for (let z = -75; z <= 75; z += 25) {
    if (Math.abs(x) < 20 || Math.abs(z) < 20) continue;

    const height = 10 + Math.random() * 22;
    const width = 12 + Math.random() * 5;
    const depth = 12 + Math.random() * 5;

    const material = buildingMaterials[
      Math.floor(Math.random() * buildingMaterials.length)
    ];

    createBuilding(x, z, width, height, depth, material);
  }
}

// ---------- PLAYER ----------
const player = createPlayer();

player.position.set(0, 0, 8);
player.castShadow = true;
scene.add(player);

// ---------- PLAYER MOVEMENT ----------
const moveDirection = new THREE.Vector3();
const cameraDirection = new THREE.Vector3();

const keyboard = {
  forward: false,
  backward: false,
  left: false,
  right: false
};

window.addEventListener("keydown", (event) => {
  if (event.key === "w" || event.key === "ArrowUp") keyboard.forward = true;
  if (event.key === "s" || event.key === "ArrowDown") keyboard.backward = true;
  if (event.key === "a" || event.key === "ArrowLeft") keyboard.left = true;
  if (event.key === "d" || event.key === "ArrowRight") keyboard.right = true;
});

window.addEventListener("keyup", (event) => {
  if (event.key === "w" || event.key === "ArrowUp") keyboard.forward = false;
  if (event.key === "s" || event.key === "ArrowDown") keyboard.backward = false;
  if (event.key === "a" || event.key === "ArrowLeft") keyboard.left = false;
  if (event.key === "d" || event.key === "ArrowRight") keyboard.right = false;
});

// ---------- JOYSTICK ----------
if (joystickBase && joystickKnob) {
  const resetJoystick = () => {
    joystickActive = false;
    joystickX = 0;
    joystickY = 0;
    joystickKnob.style.transform = "translate(0px, 0px)";
  };

  joystickBase.addEventListener("pointerdown", (event) => {
    joystickActive = true;
    joystickBase.setPointerCapture(event.pointerId);
  });

  joystickBase.addEventListener("pointermove", (event) => {
    if (!joystickActive) return;

    const rect = joystickBase.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const maxDistance = rect.width * 0.32;
    const distance = Math.hypot(dx, dy);

    if (distance > maxDistance) {
      dx = (dx / distance) * maxDistance;
      dy = (dy / distance) * maxDistance;
    }

    joystickX = dx / maxDistance;
    joystickY = dy / maxDistance;

    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  });

  joystickBase.addEventListener("pointerup", resetJoystick);
  joystickBase.addEventListener("pointercancel", resetJoystick);
  joystickBase.addEventListener("lostpointercapture", resetJoystick);
}

// ---------- RUN BUTTON ----------
if (runButton) {
  runButton.addEventListener("pointerdown", () => {
    isRunning = true;
  });

  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
    runButton.addEventListener(type, () => {
      isRunning = false;
    });
  });
}

// ---------- JUMP BUTTON ----------
if (jumpButton) {
  jumpButton.addEventListener("pointerdown", () => {
    if (!isJumping) {
      isJumping = true;
      jumpVelocity = 7;
    }
  });
}

// ---------- CAMERA FOLLOW ----------
function updateCamera(delta) {
  const targetPosition = new THREE.Vector3(
    player.position.x,
    player.position.y + 6,
    player.position.z + 10
  );

  camera.position.lerp(targetPosition, Math.min(delta * 5, 1));

  camera.lookAt(
    player.position.x,
    player.position.y + 1.8,
    player.position.z
  );
}

// ---------- MOVEMENT UPDATE ----------
function updatePlayer(delta) {
  let forward = 0;
  let sideways = 0;

  if (keyboard.forward) forward += 1;
  if (keyboard.backward) forward -= 1;
  if (keyboard.left) sideways -= 1;
  if (keyboard.right) sideways += 1;

  forward += -joystickY;
  sideways += joystickX;

  moveDirection.set(sideways, 0, -forward);

  if (moveDirection.lengthSq() > 1) {
    moveDirection.normalize();
  }

  const speed = isRunning ? 12 : 6;

  player.position.x += moveDirection.x * speed * delta;
  player.position.z += moveDirection.z * speed * delta;

  // Keep player inside the prototype area
  player.position.x = THREE.MathUtils.clamp(player.position.x, -185, 185);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -185, 185);

  if (moveDirection.lengthSq() > 0.001) {
    player.rotation.y = Math.atan2(
      moveDirection.x,
      moveDirection.z
    );

    if (player.userData) {
      player.userData.isMoving = true;
    }
  } else if (player.userData) {
    player.userData.isMoving = false;
  }

  // Basic jump physics
  if (isJumping) {
    verticalVelocity -= 18 * delta;
    player.position.y += verticalVelocity * delta;

    if (player.position.y <= 0) {
      player.position.y = 0;
      verticalVelocity = 0;
      isJumping = false;
    }
  }
}

// ---------- GAME CLOCK ----------
let elapsedGameTime = 8 * 60;

function updateGameClock(delta) {
  elapsedGameTime += delta * 3;

  const hours = Math.floor(elapsedGameTime / 60) % 24;
  const minutes = Math.floor(elapsedGameTime % 60);

  const timeText =
    String(hours).padStart(2, "0") +
    ":" +
    String(minutes).padStart(2, "0");

  if (gameTimeElement) {
    gameTimeElement.textContent = timeText;
  }
}

// ---------- START GAME ----------
function startGame() {
  gameStarted = true;

  if (loadingScreen) loadingScreen.classList.add("hidden");
  if (mainMenu) mainMenu.classList.add("hidden");
  if (gameScreen) gameScreen.classList.remove("hidden");

  resizeGame();

  // Try landscape orientation lock
  if (screen.orientation && screen.orientation.lock) {
    screen.orientation.lock("landscape").catch(() => {});
  }

  // Fullscreen is optional and may not be supported
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  }
}

if (startButton) {
  startButton.addEventListener("click", startGame);
}

// Fallback for menu buttons if IDs differ
document.querySelectorAll("button").forEach(button => {
  const label = button.textContent.trim().toLowerCase();

  if (label.includes("start game")) {
    button.addEventListener("click", startGame);
  }

  if (label.includes("character garage")) {
    button.addEventListener("click", () => {
      alert("Character Garage is coming in a future update!");
    });
  }

  if (label.includes("settings")) {
    button.addEventListener("click", () => {
      alert("Settings are coming in a future update!");
    });
  }
});

if (garageButton) {
  garageButton.addEventListener("click", () => {
    alert("Character Garage is coming in a future update!");
  });
}

if (settingsButton) {
  settingsButton.addEventListener("click", () => {
    alert("Settings are coming in a future update!");
  });
}

// ---------- HUD BUTTONS ----------
const mapButton = document.getElementById("map-button");
const phoneButton = document.getElementById("phone-button");
const fightButton = document.getElementById("fight-button");

if (mapButton) {
  mapButton.addEventListener("click", () => {
    alert("Angel Valley Map is coming soon!");
  });
}

if (phoneButton) {
  phoneButton.addEventListener("click", () => {
    alert("GCS Phone is coming soon!");
  });
}

if (fightButton) {
  fightButton.addEventListener("click", () => {
    alert("Action system is coming soon!");
  });
}

// ---------- RESIZE ----------
function resizeGame() {
  const width = gameScreen?.clientWidth || window.innerWidth;
  const height = gameScreen?.clientHeight || window.innerHeight;

  if (width <= 0 || height <= 0) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height, false);
}

window.addEventListener("resize", resizeGame);

// ---------- MAIN ANIMATION LOOP ----------
function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (gameStarted) {
    updatePlayer(delta);
    updateCamera(delta);
    updateGameClock(delta);
  }

  renderer.render(scene, camera);
}

animate();

// ---------- LOADING SCREEN ----------
setTimeout(() => {
  if (loadingScreen) loadingScreen.classList.add("hidden");
  if (mainMenu) mainMenu.classList.remove("hidden");
  resizeGame();
}, 3000);

// Initial size
resizeGame();

console.log("GCS: Grand City Stories initialized successfully!");
