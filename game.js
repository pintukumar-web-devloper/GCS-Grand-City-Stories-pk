
/* =========================================
   GCS: GRAND CITY STORIES
   STUDIO: PK GAMES
   FILE: game.js
   VERSION: 1.0
========================================= */

import * as THREE from "three";

/* =========================================
   1. GAME ELEMENTS
========================================= */

const loadingScreen = document.getElementById("loading-screen");
const mainMenu = document.getElementById("main-menu");
const gameScreen = document.getElementById("game-screen");

const playButton = document.getElementById("play-button");
const garageButton = document.getElementById("garage-button");
const settingsButton = document.getElementById("settings-button");

const canvasContainer = document.getElementById("game-canvas");
const joystickArea = document.getElementById("joystick-area");
const joystickKnob = document.getElementById("joystick-knob");

const jumpButton = document.getElementById("jump-button");
const runButton = document.getElementById("run-button");

/* =========================================
   2. GAME STATE
========================================= */

let gameStarted = false;
let isRunning = false;
let isJumping = false;

const movement = {
    x: 0,
    y: 0
};

let jumpVelocity = 0;

/* =========================================
   3. THREE JS SETUP
========================================= */

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x8ba9c1);

scene.fog = new THREE.Fog(
    0x8ba9c1,
    45,
    180
);

const camera = new THREE.PerspectiveCamera(
    65,
    16 / 9,
    0.1,
    500
);

camera.position.set(0, 5, 10);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;

canvasContainer.appendChild(renderer.domElement);

/* =========================================
   4. LIGHTING
========================================= */

const ambientLight = new THREE.HemisphereLight(
    0xddeeff,
    0x59604f,
    2
);

scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(
    0xffe2b5,
    2.5
);

sunlight.position.set(35, 55, 25);
sunlight.castShadow = true;

sunlight.shadow.mapSize.width = 1024;
sunlight.shadow.mapSize.height = 1024;

scene.add(sunlight);

/* =========================================
   5. MATERIALS
========================================= */

const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x596b50,
    roughness: 1
});

const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x292e34,
    roughness: 0.95
});

const buildingMaterials = [
    0x87949b,
    0xb1a99b,
    0x707d88,
    0xc0b9a9,
    0x777d81
].map(color => {
    return new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85
    });
});

/* =========================================
   6. GROUND
========================================= */

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 400),
    groundMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.05;
ground.receiveShadow = true;

scene.add(ground);

/* =========================================
   7. ROADS
========================================= */

function createRoad(x, z, width, depth) {
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(width, depth),
        roadMaterial
    );

    road.rotation.x = -Math.PI / 2;
    road.position.set(x, 0.01, z);
    road.receiveShadow = true;

    scene.add(road);

    return road;
}

createRoad(0, 0, 400, 12);
createRoad(0, 0, 12, 400);

function createRoadLines() {
    const lineMaterial = new THREE.MeshBasicMaterial({
        color: 0xe5d8a2
    });

    for (let i = -180; i <= 180; i += 12) {
        const line = new THREE.Mesh(
            new THREE.PlaneGeometry(4, 0.18),
            lineMaterial
        );

        line.rotation.x = -Math.PI / 2;
        line.position.set(i, 0.035, 0);

        scene.add(line);
    }

    for (let i = -180; i <= 180; i += 12) {
        const line = new THREE.Mesh(
            new THREE.PlaneGeometry(0.18, 4),
            lineMaterial
        );

        line.rotation.x = -Math.PI / 2;
        line.position.set(0, 0.035, i);

        scene.add(line);
    }
}

createRoadLines();

/* =========================================
   8. BUILDINGS
========================================= */

function createBuilding(x, z, width, height, depth, index) {
    const material =
        buildingMaterials[index % buildingMaterials.length];

    const building = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );

    building.position.set(
        x,
        height / 2,
        z
    );

    building.castShadow = true;
    building.receiveShadow = true;

    scene.add(building);

    // Building roof
    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.2, 0.25, depth + 0.2),
        new THREE.MeshStandardMaterial({
            color: 0x454b51
        })
    );

    roof.position.set(
        x,
        height + 0.12,
        z
    );

    scene.add(roof);

    // Windows
    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x304b5b,
        metalness: 0.3,
        roughness: 0.35
    });

    const rows = Math.floor(height / 4);

    for (let row = 0; row < rows; row++) {
        for (let col = -1; col <= 1; col++) {
            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(1.1, 1.4, 0.08),
                windowMaterial
            );

            windowMesh.position.set(
                x + col * 2,
                2.5 + row * 3.2,
                z + depth / 2 + 0.05
            );

            scene.add(windowMesh);
        }
    }
}

/* =========================================
   9. CITY BLOCKS
========================================= */

let buildingIndex = 0;

const buildingPositions = [
    [-24, -22, 12, 24, 12],
    [-43, -22, 14, 34, 13],
    [24, -22, 13, 29, 12],
    [44, -22, 15, 39, 14],

    [-24, 23, 13, 30, 12],
    [-44, 23, 14, 22, 14],
    [24, 23, 12, 25, 12],
    [44, 23, 15, 36, 14],

    [-65, -22, 16, 27, 15],
    [65, -22, 16, 32, 15],
    [-65, 23, 16, 35, 15],
    [65, 23, 16, 25, 15]
];

buildingPositions.forEach(data => {
    createBuilding(
        data[0],
        data[1],
        data[2],
        data[3],
        data[4],
        buildingIndex++
    );
});

/* =========================================
   10. PLAYER CHARACTER
========================================= */

const player = new THREE.Group();

const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xb9825e,
    roughness: 0.85
});

const shirtMaterial = new THREE.MeshStandardMaterial({
    color: 0x202c3b,
    roughness: 0.8
});

const pantsMaterial = new THREE.MeshStandardMaterial({
    color: 0x17191d,
    roughness: 0.9
});

const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 0.9, 4, 8),
    shirtMaterial
);

body.position.y = 1.15;
body.castShadow = true;

player.add(body);

const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 16, 16),
    skinMaterial
);

head.position.y = 2.05;
head.castShadow = true;

player.add(head);

// Legs
const legGeometry = new THREE.BoxGeometry(0.28, 0.75, 0.3);

const leftLeg = new THREE.Mesh(
    legGeometry,
    pantsMaterial
);

leftLeg.position.set(-0.19, 0.38, 0);

const rightLeg = new THREE.Mesh(
    legGeometry,
    pantsMaterial
);

rightLeg.position.set(0.19, 0.38, 0);

player.add(leftLeg);
player.add(rightLeg);

player.position.set(0, 0, 8);

scene.add(player);

/* =========================================
   11. CAMERA FOLLOW
========================================= */

const cameraOffset = new THREE.Vector3(
    0,
    4.5,
    8
);

function updateCamera() {
    const targetPosition = new THREE.Vector3()
        .copy(player.position)
        .add(cameraOffset);

    camera.position.lerp(
        targetPosition,
        0.08
    );

    camera.lookAt(
        player.position.x,
        player.position.y + 1.3,
        player.position.z
    );
}

/* =========================================
   12. PLAYER MOVEMENT
========================================= */

function updatePlayer(delta) {
    const speed = isRunning ? 9 : 4.5;

    const direction = new THREE.Vector3(
        movement.x,
        0,
        movement.y
    );

    if (direction.length() > 1) {
        direction.normalize();
    }

    player.position.x += direction.x * speed * delta;
    player.position.z += direction.z * speed * delta;

    if (direction.length() > 0.05) {
        const angle = Math.atan2(
            direction.x,
            direction.z
        );

        player.rotation.y = THREE.MathUtils.lerp(
            player.rotation.y,
            angle,
            0.15
        );
    }

    // Basic jump
    if (isJumping) {
        jumpVelocity -= 18 * delta;
        player.position.y += jumpVelocity * delta;

        if (player.position.y <= 0) {
            player.position.y = 0;
            jumpVelocity = 0;
            isJumping = false;
        }
    }
}

/* =========================================
   13. JOYSTICK CONTROLS
========================================= */

let joystickPointer = null;

function handleJoystick(event) {
    const rect = joystickArea.getBoundingClientRect();

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = event.clientX - centerX;
    let dy = event.clientY - centerY;

    const maxDistance = rect.width * 0.32;

    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > maxDistance) {
        dx = (dx / distance) * maxDistance;
        dy = (dy / distance) * maxDistance;
    }

    movement.x = dx / maxDistance;
    movement.y = dy / maxDistance;

    joystickKnob.style.transform =
        `translate(${dx}px, ${dy}px)`;
}

joystickArea.addEventListener("pointerdown", event => {
    event.preventDefault();

    joystickPointer = event.pointerId;

    joystickArea.setPointerCapture(
        joystickPointer
    );

    handleJoystick(event);
});

joystickArea.addEventListener("pointermove", event => {
    if (event.pointerId === joystickPointer) {
        handleJoystick(event);
    }
});

function resetJoystick() {
    movement.x = 0;
    movement.y = 0;

    joystickKnob.style.transform =
        "translate(0px, 0px)";

    joystickPointer = null;
}

joystickArea.addEventListener("pointerup", resetJoystick);
joystickArea.addEventListener("pointercancel", resetJoystick);

/* =========================================
   14. RUN AND JUMP
========================================= */

runButton.addEventListener("pointerdown", () => {
    isRunning = true;
});

runButton.addEventListener("pointerup", () => {
    isRunning = false;
});

runButton.addEventListener("pointerleave", () => {
    isRunning = false;
});

jumpButton.addEventListener("click", () => {
    if (!isJumping && gameStarted) {
        isJumping = true;
        jumpVelocity = 7;
    }
});

/* =========================================
   15. MENU NAVIGATION
========================================= */

playButton.addEventListener("click", async () => {
    try {
        if (screen.orientation &&
            screen.orientation.lock) {
            await screen.orientation.lock("landscape");
        }
    } catch (error) {
        // Browser may not support orientation locking.
    }

    loadingScreen.classList.add("hidden");
    mainMenu.classList.add("hidden");

    gameScreen.classList.remove("hidden");

    gameStarted = true;

    resizeGame();
});

garageButton.addEventListener("click", () => {
    alert("Character Garage is coming soon!");
});

settingsButton.addEventListener("click", () => {
    alert("Game Settings are coming soon!");
});

/* =========================================
   16. RESIZE
========================================= */

function resizeGame() {
    const width = canvasContainer.clientWidth;
    const height = canvasContainer.clientHeight;

    if (width === 0 || height === 0) {
        return;
    }

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

window.addEventListener("resize", resizeGame);

/* =========================================
   17. ANIMATION LOOP
========================================= */

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(
        clock.getDelta(),
        0.05
    );

    if (gameStarted) {
        updatePlayer(delta);
        updateCamera();
    }

    renderer.render(scene, camera);
}

/* =========================================
   18. STARTUP
========================================= */

resizeGame();

setTimeout(() => {
    loadingScreen.classList.add("hidden");
    mainMenu.classList.remove("hidden");
}, 3000);

animate();
  
