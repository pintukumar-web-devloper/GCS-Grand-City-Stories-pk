
/* =========================================
   GCS: GRAND CITY STORIES
   STUDIO: PK GAMES
   FILE: player.js
   MAIN CHARACTER MODEL
========================================= */

import * as THREE from "three";

export function createPlayer() {
    const player = new THREE.Group();

    player.name = "GCS_Main_Character";

    // ---------- MATERIALS ----------

    const materials = {
        skin: new THREE.MeshStandardMaterial({
            color: 0xb9825e,
            roughness: 0.85
        }),

        shirt: new THREE.MeshStandardMaterial({
            color: 0x202c3b,
            roughness: 0.8
        }),

        pants: new THREE.MeshStandardMaterial({
            color: 0x17191d,
            roughness: 0.9
        }),

        shoes: new THREE.MeshStandardMaterial({
            color: 0x090a0d,
            roughness: 0.8
        }),

        hair: new THREE.MeshStandardMaterial({
            color: 0x171311,
            roughness: 0.9
        })
    };

    // ---------- BODY ----------

    const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.42, 0.9, 4, 12),
        materials.shirt
    );

    body.name = "Player_Body";
    body.position.y = 1.25;
    body.castShadow = true;
    body.receiveShadow = true;
    player.add(body);

    // ---------- NECK ----------

    const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.15, 0.2, 12),
        materials.skin
    );

    neck.name = "Player_Neck";
    neck.position.y = 1.87;
    neck.castShadow = true;
    player.add(neck);

    // ---------- HEAD ----------

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 24),
        materials.skin
    );

    head.name = "Player_Head";
    head.position.y = 2.15;
    head.castShadow = true;
    head.receiveShadow = true;
    player.add(head);

    // ---------- HAIR ----------

    const hair = new THREE.Mesh(
        new THREE.SphereGeometry(
            0.325,
            20,
            12,
            0,
            Math.PI * 2,
            0,
            Math.PI * 0.48
        ),
        materials.hair
    );

    hair.name = "Player_Hair";
    hair.position.y = 2.23;
    hair.castShadow = true;
    player.add(hair);

    // ---------- LEGS ----------

    const legGeometry = new THREE.BoxGeometry(
        0.28,
        0.76,
        0.34
    );

    const leftLeg = new THREE.Mesh(
        legGeometry,
        materials.pants
    );

    leftLeg.name = "Player_Left_Leg";
    leftLeg.position.set(-0.19, 0.39, 0);
    leftLeg.castShadow = true;
    player.add(leftLeg);

    const rightLeg = new THREE.Mesh(
        legGeometry,
        materials.pants
    );

    rightLeg.name = "Player_Right_Leg";
    rightLeg.position.set(0.19, 0.39, 0);
    rightLeg.castShadow = true;
    player.add(rightLeg);

    // ---------- SHOES ----------

    const shoeGeometry = new THREE.BoxGeometry(
        0.31,
        0.17,
        0.48
    );

    const leftShoe = new THREE.Mesh(
        shoeGeometry,
        materials.shoes
    );

    leftShoe.name = "Player_Left_Shoe";
    leftShoe.position.set(-0.19, 0.09, 0.07);
    leftShoe.castShadow = true;
    player.add(leftShoe);

    const rightShoe = new THREE.Mesh(
        shoeGeometry,
        materials.shoes
    );

    rightShoe.name = "Player_Right_Shoe";
    rightShoe.position.set(0.19, 0.09, 0.07);
    rightShoe.castShadow = true;
    player.add(rightShoe);

    // ---------- ARMS ----------

    const armGeometry = new THREE.CapsuleGeometry(
        0.12,
        0.66,
        4,
        8
    );

    const leftArm = new THREE.Mesh(
        armGeometry,
        materials.shirt
    );

    leftArm.name = "Player_Left_Arm";
    leftArm.position.set(-0.53, 1.27, 0);
    leftArm.rotation.z = 0.12;
    leftArm.castShadow = true;
    player.add(leftArm);

    const rightArm = new THREE.Mesh(
        armGeometry,
        materials.shirt
    );

    rightArm.name = "Player_Right_Arm";
    rightArm.position.set(0.53, 1.27, 0);
    rightArm.rotation.z = -0.12;
    rightArm.castShadow = true;
    player.add(rightArm);

    // ---------- HANDS ----------

    const handGeometry = new THREE.SphereGeometry(
        0.13,
        12,
        12
    );

    const leftHand = new THREE.Mesh(
        handGeometry,
        materials.skin
    );

    leftHand.name = "Player_Left_Hand";
    leftHand.position.set(-0.55, 0.88, 0);
    leftHand.castShadow = true;
    player.add(leftHand);

    const rightHand = new THREE.Mesh(
        handGeometry,
        materials.skin
    );

    rightHand.name = "Player_Right_Hand";
    rightHand.position.set(0.55, 0.88, 0);
    rightHand.castShadow = true;
    player.add(rightHand);

    // ---------- CHARACTER SETTINGS ----------

    player.position.set(0, 0, 0);

    player.userData = {
        characterName: "GCS Main Character",
        walkSpeed: 4.5,
        runSpeed: 9,
        isMoving: false,
        isRunning: false,
        isJumping: false
    };

    player.castShadow = true;

    return player;
       }
