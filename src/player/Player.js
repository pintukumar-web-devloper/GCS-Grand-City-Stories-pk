
/* =====================================================
   GCS: GRAND CITY STORIES
   PLAYER MODULE
   PK GAMES
   ===================================================== */

import * as THREE from "three";

export function createPlayer() {
  const player = new THREE.Group();

  player.name = "GCS_Main_Character";

  const materials = {
    skin: new THREE.MeshStandardMaterial({
      color: 0xb87952,
      roughness: 0.85
    }),

    shirt: new THREE.MeshStandardMaterial({
      color: 0x263d5b,
      roughness: 0.8
    }),

    pants: new THREE.MeshStandardMaterial({
      color: 0x202630,
      roughness: 0.9
    }),

    shoes: new THREE.MeshStandardMaterial({
      color: 0x111318,
      roughness: 0.75
    }),

    hair: new THREE.MeshStandardMaterial({
      color: 0x171412,
      roughness: 0.95
    })
  };

  function addMesh(name, geometry, material, position) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.name = name;
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    player.add(mesh);

    return mesh;
  }

  // BODY
  addMesh(
    "Player_Body",
    new THREE.CapsuleGeometry(0.36, 0.65, 5, 12),
    materials.shirt,
    [0, 1.08, 0]
  );

  // NECK
  addMesh(
    "Player_Neck",
    new THREE.CylinderGeometry(0.11, 0.12, 0.18, 12),
    materials.skin,
    [0, 1.58, 0]
  );

  // HEAD
  addMesh(
    "Player_Head",
    new THREE.SphereGeometry(0.25, 20, 16),
    materials.skin,
    [0, 1.84, 0]
  );

  // HAIR
  addMesh(
    "Player_Hair",
    new THREE.SphereGeometry(0.255, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
    materials.hair,
    [0, 1.91, 0]
  );

  // ARMS
  const armGeometry = new THREE.CapsuleGeometry(0.105, 0.52, 4, 8);

  addMesh(
    "Player_Left_Arm",
    armGeometry,
    materials.shirt,
    [-0.45, 1.08, 0]
  );

  addMesh(
    "Player_Right_Arm",
    armGeometry,
    materials.shirt,
    [0.45, 1.08, 0]
  );

  // HANDS
  const handGeometry = new THREE.SphereGeometry(0.12, 12, 10);

  addMesh(
    "Player_Left_Hand",
    handGeometry,
    materials.skin,
    [-0.45, 0.69, 0]
  );

  addMesh(
    "Player_Right_Hand",
    handGeometry,
    materials.skin,
    [0.45, 0.69, 0]
  );

  // LEGS
  const legGeometry = new THREE.CapsuleGeometry(0.14, 0.48, 4, 8);

  addMesh(
    "Player_Left_Leg",
    legGeometry,
    materials.pants,
    [-0.19, 0.38, 0]
  );

  addMesh(
    "Player_Right_Leg",
    legGeometry,
    materials.pants,
    [0.19, 0.38, 0]
  );

  // SHOES
  const shoeGeometry = new THREE.BoxGeometry(0.25, 0.14, 0.38);

  addMesh(
    "Player_Left_Shoe",
    shoeGeometry,
    materials.shoes,
    [-0.19, 0.09, 0.07]
  );

  addMesh(
    "Player_Right_Shoe",
    shoeGeometry,
    materials.shoes,
    [0.19, 0.09, 0.07]
  );

  player.userData = {
    characterName: "GCS Main Character",
    walkSpeed: 4.5,
    runSpeed: 9,
    isMoving: false,
    isRunning: false,
    isJumping: false
  };

  return player;
}
  
