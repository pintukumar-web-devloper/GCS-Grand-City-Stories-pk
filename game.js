
import * as THREE from "three";
import { createPlayer } from "./player.js";

/* =========================================
   GCS: GRAND CITY STORIES
   STUDIO: PK GAMES
   CITY: ANGEL VALLEY
   MAIN GAME CONTROLLER
   LANDSCAPE 16:9
========================================= */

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

const mapButton = document.getElementById("map-button");
const phoneButton = document.getElementById("phone-button");
const fightButton = document.getElementById("fight-button");

// ---------- VALIDATION ----------

if (!canvas || !gameScreen) {
    throw new Error("GCS: Required game canvas or game screen is missing.");
}

// ---------- GAME STATE ----------

let gameStarted = false;
let isRunning = false;
let isJumping = false;

let joystickActive = false;
let joystickPointerId = null;

let joystickX = 0;
let joystickY = 0;

let verticalVelocity = 0;

const clock = new THREE.Clock();
const moveDirection = new THREE.Vector3();

const keyboard = {
    forward: false,
    backward: false,
    left: false,
    right: false
};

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
    canvas,
    antialias: true,
    powerPreference: "high-performance"
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.5)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

renderer.setSize(
    window.innerWidth,
    window.innerHeight,
    false
);

// ---------- LIGHTING ----------

const ambientLight = new THREE.HemisphereLight(
    0xffffff,
    0x536273,
    2
);

scene.add(ambientLight);

const sun = new THREE.DirectionalLight(
    0xffffff,
    2.5
);

sun.position.set(-30, 50, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);

sun.shadow.camera.left = -100;
sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100;
sun.shadow.camera.bottom = -100;

scene.add(sun);

// ---------- MATERIALS ----------

const materials = {
    ground: new THREE.MeshStandardMaterial({
        color: 0x64735b
    }),

    road: new THREE.MeshStandardMaterial({
        color: 0x25282d
    }),

    line: new THREE.MeshStandardMaterial({
        color: 0xe7d89a
    }),

    building1: new THREE.MeshStandardMaterial({
        color: 0x9b9992
    }),

    building2: new THREE.MeshStandardMaterial({
        color: 0xb0a18d
    }),

    building3: new THREE.MeshStandardMaterial({
        color: 0x626c79
    }),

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

// ---------- ROAD SYSTEM ----------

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

    // Front-facing windows

    for (let y = 2; y < height - 1; y += 3) {
        for (
            let wx = -width / 2 + 1.5;
            wx < width / 2 - 1;
            wx += 3
        ) {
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

const buildingMaterials = [
    materials.building1,
    materials.building2,
    materials.building3
];

for (let x = -75; x <= 75; x += 25) {
    for (let z = -75; z <= 75; z += 25) {
        if (Math.abs(x) < 20 || Math.abs(z) < 20) {
            continue;
        }

        const height = 10 + Math.random() * 22;
        const width = 12 + Math.random() * 5;
        const depth = 12 + Math.random() * 5;

        const material = buildingMaterials[
            Math.floor(Math.random() * buildingMaterials.length)
        ];

        createBuilding(
            x,
            z,
            width,
            height,
            depth,
            material
        );
    }
}

// ---------- PLAYER ----------

const player = createPlayer();

player.position.set(0, 0, 8);
player.castShadow = true;

scene.add(player);

// ---------- KEYBOARD CONTROLS ----------

window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
            .includes(key)
    ) {
        event.preventDefault();
    }

    if (key === "w" || key === "arrowup") {
        keyboard.forward = true;
    }

    if (key === "s" || key === "arrowdown") {
        keyboard.backward = true;
    }

    if (key === "a" || key === "arrowleft") {
        keyboard.left = true;
    }

    if (key === "d" || key === "arrowright") {
        keyboard.right = true;
    }

    if (key === "shift") {
        isRunning = true;
    }

    if (key === " " && !isJumping) {
        startJump();
    }
});

window.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();

    if (key === "w" || key === "arrowup") {
        keyboard.forward = false;
    }

    if (key === "s" || key === "arrowdown") {
        keyboard.backward = false;
    }

    if (key === "a" || key === "arrowleft") {
        keyboard.left = false;
    }

    if (key === "d" || key === "arrowright") {
        keyboard.right = false;
    }

    if (key === "shift") {
        isRunning = false;
    }
});

window.addEventListener("blur", () => {
    keyboard.forward = false;
    keyboard.backward = false;
    keyboard.left = false;
    keyboard.right = false;
    isRunning = false;
});

// ---------- MOBILE JOYSTICK ----------

function resetJoystick() {
    joystickActive = false;
    joystickPointerId = null;

    joystickX = 0;
    joystickY = 0;

    if (joystickKnob) {
        joystickKnob.style.transform = "translate(0px, 0px)";
    }
}

if (joystickBase && joystickKnob) {
    joystickBase.addEventListener("pointerdown", (event) => {
        event.preventDefault();

        joystickActive = true;
        joystickPointerId = event.pointerId;

        joystickBase.setPointerCapture(event.pointerId);
    });

    joystickBase.addEventListener("pointermove", (event) => {
        if (
            !joystickActive ||
            event.pointerId !== joystickPointerId
        ) {
            return;
        }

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

        joystickKnob.style.transform =
            `translate(${dx}px, ${dy}px)`;
    });

    joystickBase.addEventListener("pointerup", (event) => {
        if (event.pointerId === joystickPointerId) {
            resetJoystick();
        }
    });

    joystickBase.addEventListener("pointercancel", resetJoystick);
    joystickBase.addEventListener("lostpointercapture", resetJoystick);
}

// ---------- RUN CONTROL ----------

if (runButton) {
    runButton.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        isRunning = true;
    });

    const stopRunning = () => {
        isRunning = false;
    };

    runButton.addEventListener("pointerup", stopRunning);
    runButton.addEventListener("pointercancel", stopRunning);
    runButton.addEventListener("lostpointercapture", stopRunning);
}

// ---------- JUMP CONTROL ----------

function startJump() {
    if (isJumping) return;

    isJumping = true;
    verticalVelocity = 7;

    player.userData.isJumping = true;
}

if (jumpButton) {
    jumpButton.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        startJump();
    });
}

// ---------- PLAYER MOVEMENT ----------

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

    const walkSpeed = player.userData.walkSpeed || 4.5;
    const runSpeed = player.userData.runSpeed || 9;

    const speed = isRunning ? runSpeed : walkSpeed;

    player.position.x += moveDirection.x * speed * delta;
    player.position.z += moveDirection.z * speed * delta;

    player.position.x = THREE.MathUtils.clamp(
        player.position.x,
        -185,
        185
    );

    player.position.z = THREE.MathUtils.clamp(
        player.position.z,
        -185,
        185
    );

    const moving = moveDirection.lengthSq() > 0.001;

    if (moving) {
        player.rotation.y = Math.atan2(
            moveDirection.x,
            moveDirection.z
        );
    }

    player.userData.isMoving = moving;
    player.userData.isRunning = moving && isRunning;

    // Jump physics

    if (isJumping) {
        verticalVelocity -= 18 * delta;
        player.position.y += verticalVelocity * delta;

        if (player.position.y <= 0) {
            player.position.y = 0;
            verticalVelocity = 0;
            isJumping = false;

            player.userData.isJumping = false;
        }
    }
}

// ---------- CAMERA FOLLOW ----------

const cameraTarget = new THREE.Vector3();

function updateCamera(delta) {
    cameraTarget.set(
        player.position.x,
        player.position.y + 6,
        player.position.z + 10
    );

    camera.position.lerp(
        cameraTarget,
        Math.min(delta * 5, 1)
    );

    camera.lookAt(
        player.position.x,
        player.position.y + 1.8,
        player.position.z
    );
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

// ---------- MENU BUTTONS ----------

function startGame() {
    if (gameStarted) return;

    gameStarted = true;

    if (loadingScreen) {
        loadingScreen.classList.add("hidden");
    }

    if (mainMenu) {
        mainMenu.classList.add("hidden");
    }

    gameScreen.classList.remove("hidden");

    resizeGame();

    if (screen.orientation?.lock) {
        screen.orientation.lock("landscape").catch(() => {});
    }

    if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
    }

    clock.getDelta();
}

if (startButton) {
    startButton.addEventListener("click", startGame);
}

if (garageButton) {
    garageButton.addEventListener("click", () => {
        alert("Character Garage is coming soon!");
    });
}

if (settingsButton) {
    settingsButton.addEventListener("click", () => {
        alert("Settings are coming soon!");
    });
}

// ---------- HUD BUTTONS ----------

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
        alert("Action System is coming soon!");
    });
}

// ---------- RESIZE ----------

function resizeGame() {
    const width = gameScreen.clientWidth || window.innerWidth;
    const height = gameScreen.clientHeight || window.innerHeight;

    if (width <= 0 || height <= 0) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
}

window.addEventListener("resize", resizeGame);

window.addEventListener("orientationchange", () => {
    setTimeout(resizeGame, 150);
});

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
    if (loadingScreen) {
        loadingScreen.classList.add("hidden");
    }

    if (mainMenu) {
        mainMenu.classList.remove("hidden");
    }
}, 2500);

// ---------- INITIALIZATION ----------

console.log("GCS: Grand City Stories initialized.");
  
