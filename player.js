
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

    /* MATERIALS */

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

    const shoeMaterial = new THREE.MeshStandardMaterial({
        color: 0x090a0d,
        roughness: 0.8
    });

    const hairMaterial = new THREE.MeshStandardMaterial({
        color: 0x171311,
        roughness: 0.9
    });

    /* BODY */

    const body = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.42, 0.9, 4, 12),
        shirtMaterial
    );

    body.position.y = 1.25;
    body.castShadow = true;

    player.add(body);

    /* NECK */

    const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.15, 0.2, 12),
        skinMaterial
    );

    neck.position.y = 1.87;
    player.add(neck);

    /* HEAD */

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 24),
        skinMaterial
    );

    head.position.y = 2.15;
    head.castShadow = true;

    player.add(head);

    /* HAIR */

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
        hairMaterial
    );

    hair.position.y = 2.23;
    player.add(hair);

    /* LEGS */

    const legGeometry = new THREE.BoxGeometry(
        0.28,
        0.76,
        0.34
    );

    const leftLeg = new THREE.Mesh(
        legGeometry,
        pantsMaterial
    );

    leftLeg.position.set(-0.19, 0.39, 0);
    leftLeg.castShadow = true;

    const rightLeg = new THREE.Mesh(
        legGeometry,
        pantsMaterial
    );

    rightLeg.position.set(0.19, 0.39, 0);
    rightLeg.castShadow = true;

    player.add(leftLeg);
    player.add(rightLeg);

    /* SHOES */

    const shoeGeometry = new THREE.BoxGeometry(
        0.31,
        0.17,
        0.48
    );

    const leftShoe = new THREE.Mesh(
        shoeGeometry,
        shoeMaterial
    );

    leftShoe.position.set(-0.19, 0.09, 0.07);

    const rightShoe = new THREE.Mesh(
        shoeGeometry,
        shoeMaterial
    );

    rightShoe.position.set(0.19, 0.09, 0.07);

    player.add(leftShoe);
    player.add(rightShoe);

    /* ARMS */

    const armGeometry = new THREE.CapsuleGeometry(
        0.12,
        0.66,
        4,
        8
    );

    const leftArm = new THREE.Mesh(
        armGeometry,
        shirtMaterial
    );

    leftArm.position.set(-0.53, 1.27, 0);
    leftArm.rotation.z = 0.12;

    const rightArm = new THREE.Mesh(
        armGeometry,
        shirtMaterial
    );

    rightArm.position.set(0.53, 1.27, 0);
    rightArm.rotation.z = -0.12;

    player.add(leftArm);
    player.add(rightArm);

    /* HANDS */

    const handGeometry = new THREE.SphereGeometry(
        0.13,
        12,
        12
    );

    const leftHand = new THREE.Mesh(
        handGeometry,
        skinMaterial
    );

    leftHand.position.set(-0.55, 0.88, 0);

    const rightHand = new THREE.Mesh(
        handGeometry,
        skinMaterial
    );

    rightHand.position.set(0.55, 0.88, 0);

    player.add(leftHand);
    player.add(rightHand);

    /* CHARACTER SETTINGS */

    player.position.set(0, 0, 0);

    player.userData = {
        characterName: "GCS Main Character",
        walkSpeed: 4.5,
        runSpeed: 9,
        isMoving: false
    };

    player.castShadow = true;

    return player;
      }
