// Scene setup
let scene, camera, renderer, character, particles = [];
let isDragging = false;
let currentEmotion = 'neutral';
let dragPlane, raycaster, mouse;

// Phase system
let currentPhase = 1;
let phaseElements = [];
let interactionState = {
    memoryCollected: 0,
    standing: false,
    standingTimer: null,
    lightsChased: [],
    lightFollower: null,
    stepsOnLake: 0,
    finalChoice: null
};

// Initialize the scene
function init() {
    // Create scene
    scene = new THREE.Scene();

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 8;
    camera.position.y = 2;

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('scene-container').appendChild(renderer.domElement);

    // Setup raycaster for interactions
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Event listeners
    setupEventListeners();

    // Initialize Phase 1
    initPhase1();

    // Start animation loop
    animate();
}

// Clear current phase elements
function clearPhase() {
    // Clear all phase-specific elements
    phaseElements.forEach(element => {
        if (element.geometry) element.geometry.dispose();
        if (element.material) {
            if (Array.isArray(element.material)) {
                element.material.forEach(mat => mat.dispose());
            } else {
                element.material.dispose();
            }
        }
        scene.remove(element);
    });
    phaseElements = [];

    // Clear particles
    clearParticles();

    // Reset interaction state
    if (interactionState.standingTimer) {
        clearTimeout(interactionState.standingTimer);
    }
    interactionState = {
        memoryCollected: 0,
        standing: false,
        standingTimer: null,
        lightsChased: [],
        lightFollower: null,
        stepsOnLake: 0,
        finalChoice: null
    };
}

// Transition to next phase
function nextPhase() {
    clearPhase();
    currentPhase++;

    switch(currentPhase) {
        case 2:
            initPhase2();
            break;
        case 3:
            initPhase3();
            break;
        case 4:
            initPhase4();
            break;
        case 5:
            initPhase5();
            break;
        default:
            console.log('Journey complete');
    }
}

// ===== PHASE 1: NOSTALGIA =====
function initPhase1() {
    updateInstructions('"It\'s warm here… maybe too warm."<br>"These are the moments that never truly left."');

    // Golden sunset background
    scene.background = new THREE.Color(0xFFB86C);
    scene.fog = new THREE.Fog(0xFFB86C, 5, 20);

    // Warm ambient lighting
    const ambientLight = new THREE.AmbientLight(0xFFD700, 0.8);
    scene.add(ambientLight);
    phaseElements.push(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFF8C00, 1.2);
    sunLight.position.set(-10, 5, -5);
    scene.add(sunLight);
    phaseElements.push(sunLight);

    // Create room floor
    const floorGeometry = new THREE.PlaneGeometry(20, 20);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0xD4A574,
        roughness: 0.7
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2;
    scene.add(floor);
    phaseElements.push(floor);

    // Create walls with warm glow
    createWarmWalls();

    // Create floating photo shards (memory fragments)
    createMemoryShards();

    // Add soft music visualization (pulsing orbs)
    createMusicOrbs();

    // Create hallway entrance (dim)
    createHallwayEntrance();

    // Add interaction info
    addPhaseChoice('Stay in warmth', 'Enter hallway', () => {
        // Stay longer - room glows brighter
        scene.background = new THREE.Color(0xFFCC66);
        interactionState.memoryCollected++;
        if (interactionState.memoryCollected > 3) {
            updateInstructions('The warmth embraces you...<br>But something calls from beyond.');
        }
    }, () => {
        // Progress to next phase
        nextPhase();
    });
}

function createWarmWalls() {
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFD7A5,
        transparent: true,
        opacity: 0.6,
        emissive: 0xFF8C00,
        emissiveIntensity: 0.2
    });

    // Back wall
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 10), wallMaterial);
    backWall.position.set(0, 3, -10);
    scene.add(backWall);
    phaseElements.push(backWall);

    // Side walls
    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 10), wallMaterial);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-10, 3, 0);
    scene.add(leftWall);
    phaseElements.push(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(20, 10), wallMaterial);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(10, 3, 0);
    scene.add(rightWall);
    phaseElements.push(rightWall);
}

function createMemoryShards() {
    for (let i = 0; i < 15; i++) {
        const shardGeometry = new THREE.PlaneGeometry(0.8, 1.2);
        const shardMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFFFFF,
            emissive: 0xFFD700,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide
        });
        const shard = new THREE.Mesh(shardGeometry, shardMaterial);

        // Random positioning
        shard.position.x = (Math.random() - 0.5) * 15;
        shard.position.y = Math.random() * 5 + 1;
        shard.position.z = (Math.random() - 0.5) * 15;

        // Random rotation
        shard.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );

        // Animation properties
        shard.userData = {
            floatSpeed: 0.0005 + Math.random() * 0.0005,
            floatOffset: Math.random() * Math.PI * 2,
            rotateSpeed: 0.001 + Math.random() * 0.002,
            collected: false
        };

        scene.add(shard);
        phaseElements.push(shard);
    }
}

function createMusicOrbs() {
    for (let i = 0; i < 8; i++) {
        const orbGeometry = new THREE.SphereGeometry(0.15, 16, 16);
        const orbMaterial = new THREE.MeshStandardMaterial({
            color: 0xFFD700,
            emissive: 0xFFD700,
            emissiveIntensity: 1,
            transparent: true,
            opacity: 0.6
        });
        const orb = new THREE.Mesh(orbGeometry, orbMaterial);

        const angle = (i / 8) * Math.PI * 2;
        orb.position.x = Math.cos(angle) * 6;
        orb.position.y = 2 + Math.sin(angle) * 2;
        orb.position.z = Math.sin(angle) * 6;

        orb.userData = {
            pulseSpeed: 0.002 + Math.random() * 0.002,
            pulseOffset: Math.random() * Math.PI * 2
        };

        scene.add(orb);
        phaseElements.push(orb);
    }
}

function createHallwayEntrance() {
    // Dim hallway in the distance
    const hallwayGeometry = new THREE.BoxGeometry(3, 4, 8);
    const hallwayMaterial = new THREE.MeshStandardMaterial({
        color: 0x666666,
        emissive: 0x444444,
        emissiveIntensity: 0.1
    });
    const hallway = new THREE.Mesh(hallwayGeometry, hallwayMaterial);
    hallway.position.set(8, 2, 0);
    hallway.userData.isHallway = true;
    scene.add(hallway);
    phaseElements.push(hallway);

    // Add glowing sign
    const signGeometry = new THREE.PlaneGeometry(2, 0.5);
    const signMaterial = new THREE.MeshStandardMaterial({
        color: 0x888888,
        emissive: 0x888888,
        emissiveIntensity: 0.3
    });
    const sign = new THREE.Mesh(signGeometry, signMaterial);
    sign.position.set(6, 4, 0);
    sign.rotation.y = -Math.PI / 4;
    scene.add(sign);
    phaseElements.push(sign);
}

// ===== PHASE 2: DENIAL =====
function initPhase2() {
    updateInstructions('"If I keep walking… maybe it\'ll all stay the same."');

    // Dark mirror corridor
    scene.background = new THREE.Color(0x1a1a2e);
    scene.fog = new THREE.Fog(0x1a1a2e, 8, 25);

    // Dim lighting
    const ambientLight = new THREE.AmbientLight(0x4444ff, 0.3);
    scene.add(ambientLight);
    phaseElements.push(ambientLight);

    // Create mirrored corridor
    createMirrorCorridor();

    // Create player sphere
    createPlayerSphere();

    // Create hidden door
    createHiddenDoor();

    camera.position.set(0, 2, 5);

    addPhaseChoice('Keep running', 'Stand still', () => {
        // Keep running - remain in illusion
        updateInstructions('The reflections multiply endlessly...');
    }, () => {
        // Trigger hidden door appearance
        const door = phaseElements.find(e => e.userData.isHiddenDoor);
        if (door) {
            door.material.opacity = 1;
            door.material.emissiveIntensity = 0.5;
            setTimeout(() => nextPhase(), 2000);
        }
    });
}

function createMirrorCorridor() {
    // Floor
    const floorGeometry = new THREE.PlaneGeometry(6, 50);
    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x222244,
        roughness: 0.1,
        metalness: 0.8
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    scene.add(floor);
    phaseElements.push(floor);

    // Mirror walls
    const mirrorMaterial = new THREE.MeshStandardMaterial({
        color: 0x333366,
        roughness: 0.05,
        metalness: 0.95,
        emissive: 0x111133,
        emissiveIntensity: 0.2
    });

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(50, 6), mirrorMaterial);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-3, 3, 0);
    scene.add(leftWall);
    phaseElements.push(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(50, 6), mirrorMaterial);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(3, 3, 0);
    scene.add(rightWall);
    phaseElements.push(rightWall);

    // Create reflection illusions (fake spheres)
    for (let i = 0; i < 20; i++) {
        const reflection = new THREE.Mesh(
            new THREE.SphereGeometry(0.3, 16, 16),
            new THREE.MeshStandardMaterial({
                color: 0x6666ff,
                transparent: true,
                opacity: 0.3,
                emissive: 0x4444ff,
                emissiveIntensity: 0.5
            })
        );
        reflection.position.set(
            (Math.random() > 0.5 ? -2.5 : 2.5),
            1 + Math.random() * 3,
            (Math.random() - 0.5) * 40
        );
        scene.add(reflection);
        phaseElements.push(reflection);
    }
}

function createPlayerSphere() {
    const sphereGeometry = new THREE.SphereGeometry(0.5, 32, 32);
    const sphereMaterial = new THREE.MeshStandardMaterial({
        color: 0x8888ff,
        emissive: 0x6666ff,
        emissiveIntensity: 0.5,
        roughness: 0.3
    });
    const playerSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    playerSphere.position.set(0, 1.5, 0);
    playerSphere.userData.isPlayer = true;
    scene.add(playerSphere);
    phaseElements.push(playerSphere);
}

function createHiddenDoor() {
    const doorGeometry = new THREE.PlaneGeometry(2, 3);
    const doorMaterial = new THREE.MeshStandardMaterial({
        color: 0x66ff66,
        emissive: 0x44ff44,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 0
    });
    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.position.set(0, 1.5, -5);
    door.userData.isHiddenDoor = true;
    scene.add(door);
    phaseElements.push(door);
}

// ===== PHASE 3: LONGING =====
function initPhase3() {
    updateInstructions('"I still hear them… far away."<br>"Do you chase, or do you listen?"');

    // Twilight sky
    scene.background = new THREE.Color(0x2d1b3d);
    scene.fog = new THREE.Fog(0x2d1b3d, 10, 30);

    // Twilight lighting
    const ambientLight = new THREE.AmbientLight(0x8866ff, 0.4);
    scene.add(ambientLight);
    phaseElements.push(ambientLight);

    const twilightLight = new THREE.DirectionalLight(0xff88cc, 0.6);
    twilightLight.position.set(10, 10, -10);
    scene.add(twilightLight);
    phaseElements.push(twilightLight);

    // Create field
    const fieldGeometry = new THREE.PlaneGeometry(40, 40);
    const fieldMaterial = new THREE.MeshStandardMaterial({
        color: 0x3d2653,
        roughness: 0.9
    });
    const field = new THREE.Mesh(fieldGeometry, fieldMaterial);
    field.rotation.x = -Math.PI / 2;
    field.position.y = 0;
    scene.add(field);
    phaseElements.push(field);

    // Create glowing lights (memories)
    createLongingLights();

    camera.position.set(0, 3, 8);

    addPhaseChoice('Chase lights', 'Stand and listen', () => {
        // Chasing makes lights vanish
        phaseElements.forEach(element => {
            if (element.userData.isLongingLight && !element.userData.fading) {
                element.userData.fading = true;
                const fadeOut = setInterval(() => {
                    element.material.opacity -= 0.02;
                    if (element.material.opacity <= 0) {
                        clearInterval(fadeOut);
                    }
                }, 50);
            }
        });
        updateInstructions('The lights slip away from your grasp...');
    }, () => {
        // Waiting attracts a light
        const light = phaseElements.find(e => e.userData.isLongingLight && !e.userData.following);
        if (light) {
            light.userData.following = true;
            interactionState.lightFollower = light;
            updateInstructions('A warm light approaches and circles you gently...');
            setTimeout(() => nextPhase(), 3000);
        }
    });
}

function createLongingLights() {
    for (let i = 0; i < 12; i++) {
        const lightGeometry = new THREE.SphereGeometry(0.2, 16, 16);
        const lightMaterial = new THREE.MeshStandardMaterial({
            color: 0xffdd88,
            emissive: 0xffaa44,
            emissiveIntensity: 2,
            transparent: true,
            opacity: 0.8
        });
        const light = new THREE.Mesh(lightGeometry, lightMaterial);

        const angle = (i / 12) * Math.PI * 2;
        const radius = 8 + Math.random() * 5;
        light.position.set(
            Math.cos(angle) * radius,
            1 + Math.random() * 2,
            Math.sin(angle) * radius
        );

        light.userData = {
            isLongingLight: true,
            floatSpeed: 0.001 + Math.random() * 0.001,
            floatOffset: Math.random() * Math.PI * 2,
            following: false,
            fading: false
        };

        scene.add(light);
        phaseElements.push(light);

        // Add glow
        const glowLight = new THREE.PointLight(0xffaa44, 0.5, 5);
        glowLight.position.copy(light.position);
        scene.add(glowLight);
        phaseElements.push(glowLight);
    }
}

// ===== PHASE 4: ACCEPTANCE =====
function initPhase4() {
    updateInstructions('"It\'s okay to feel everything."<br>"You don\'t need to fix the past."');

    // Cold blue atmosphere
    scene.background = new THREE.Color(0xb8d8e8);
    scene.fog = new THREE.Fog(0xb8d8e8, 5, 25);

    // Cool lighting
    const ambientLight = new THREE.AmbientLight(0xccddff, 0.6);
    scene.add(ambientLight);
    phaseElements.push(ambientLight);

    const moonLight = new THREE.DirectionalLight(0xffffff, 0.8);
    moonLight.position.set(-5, 10, -5);
    scene.add(moonLight);
    phaseElements.push(moonLight);

    // Create frozen lake
    createFrozenLake();

    // Create snow particles
    createSnowfall();

    // Create center lantern
    createCenterLantern();

    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);

    addPhaseChoice('Sit and rest', 'Keep walking', () => {
        // Sit and rest - reflection hugs you
        updateInstructions('Your reflection reaches up from the melted water...<br>A gentle embrace.');
        createReflectionHug();
        setTimeout(() => {
            updateInstructions('Peace settles over you.');
            setTimeout(() => nextPhase(), 3000);
        }, 3000);
    }, () => {
        // Continue walking
        updateInstructions('Each step melts the ice beneath you...');
        setTimeout(() => nextPhase(), 2000);
    });
}

function createFrozenLake() {
    const lakeGeometry = new THREE.CircleGeometry(12, 64);
    const lakeMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4f1f9,
        roughness: 0.1,
        metalness: 0.8,
        transparent: true,
        opacity: 0.9
    });
    const lake = new THREE.Mesh(lakeGeometry, lakeMaterial);
    lake.rotation.x = -Math.PI / 2;
    lake.position.y = 0;
    lake.userData.isLake = true;
    scene.add(lake);
    phaseElements.push(lake);

    // Add ice cracks
    for (let i = 0; i < 10; i++) {
        const crackGeometry = new THREE.PlaneGeometry(0.1, 3);
        const crackMaterial = new THREE.MeshStandardMaterial({
            color: 0xaaddee,
            transparent: true,
            opacity: 0.6
        });
        const crack = new THREE.Mesh(crackGeometry, crackMaterial);
        crack.rotation.x = -Math.PI / 2;
        crack.rotation.z = Math.random() * Math.PI;
        crack.position.set(
            (Math.random() - 0.5) * 20,
            0.01,
            (Math.random() - 0.5) * 20
        );
        scene.add(crack);
        phaseElements.push(crack);
    }
}

function createSnowfall() {
    for (let i = 0; i < 100; i++) {
        const snowGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        const snowMaterial = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        });
        const snowflake = new THREE.Mesh(snowGeometry, snowMaterial);

        snowflake.position.set(
            (Math.random() - 0.5) * 30,
            Math.random() * 15,
            (Math.random() - 0.5) * 30
        );

        snowflake.userData = {
            fallSpeed: 0.01 + Math.random() * 0.02,
            driftSpeed: (Math.random() - 0.5) * 0.01
        };

        scene.add(snowflake);
        phaseElements.push(snowflake);
    }
}

function createCenterLantern() {
    const lanternGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.6, 8);
    const lanternMaterial = new THREE.MeshStandardMaterial({
        color: 0xffcc88,
        emissive: 0xff8844,
        emissiveIntensity: 1
    });
    const lantern = new THREE.Mesh(lanternGeometry, lanternMaterial);
    lantern.position.set(0, 0.3, 0);
    scene.add(lantern);
    phaseElements.push(lantern);

    // Lantern glow
    const glowLight = new THREE.PointLight(0xff8844, 2, 10);
    glowLight.position.copy(lantern.position);
    scene.add(glowLight);
    phaseElements.push(glowLight);
}

function createReflectionHug() {
    // Create glowing figure emerging from lake
    const figureGeometry = new THREE.SphereGeometry(0.8, 32, 32);
    const figureMaterial = new THREE.MeshStandardMaterial({
        color: 0x88ddff,
        transparent: true,
        opacity: 0.6,
        emissive: 0x66aaff,
        emissiveIntensity: 0.8
    });
    const reflection = new THREE.Mesh(figureGeometry, figureMaterial);
    reflection.position.set(0, 0.5, 0);
    scene.add(reflection);
    phaseElements.push(reflection);

    // Animate rising
    const startY = 0;
    const targetY = 2;
    const duration = 2000;
    const startTime = Date.now();

    function rise() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        reflection.position.y = startY + (targetY - startY) * progress;

        if (progress < 1) {
            requestAnimationFrame(rise);
        }
    }
    rise();
}

// ===== PHASE 5: RELEASE =====
function initPhase5() {
    updateInstructions('"The echoes are part of you."<br>"Now you decide — do you stay, or rise?"');

    // Ethereal white space
    scene.background = new THREE.Color(0xf5f5f5);
    scene.fog = new THREE.Fog(0xf5f5f5, 5, 20);

    // Soft omnidirectional light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);
    phaseElements.push(ambientLight);

    // Create dissolving world
    createDissolvingWorld();

    // Create player light
    createPlayerLight();

    camera.position.set(0, 3, 8);

    addPhaseChoice('Rise', 'Stay', () => {
        // Rise - let go
        const playerLight = phaseElements.find(e => e.userData.isPlayerLight);
        if (playerLight) {
            updateInstructions('"You\'ve let go."');
            // Animate rising and fading
            const duration = 3000;
            const startTime = Date.now();
            const startY = playerLight.position.y;

            function rise() {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                playerLight.position.y = startY + progress * 10;
                playerLight.material.opacity = 1 - progress;

                if (progress < 1) {
                    requestAnimationFrame(rise);
                } else {
                    updateInstructions('Journey complete. Refresh to begin again.');
                }
            }
            rise();
        }
    }, () => {
        // Stay - make peace
        updateInstructions('"You\'ve made peace."');
        const playerLight = phaseElements.find(e => e.userData.isPlayerLight);
        if (playerLight) {
            playerLight.userData.pulsing = true;
            setTimeout(() => {
                updateInstructions('Your light remains, a gentle beacon on the horizon.');
            }, 2000);
        }
    });
}

function createDissolvingWorld() {
    // Create floating light particles
    for (let i = 0; i < 200; i++) {
        const particleGeometry = new THREE.SphereGeometry(0.05 + Math.random() * 0.1, 8, 8);
        const particleMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.5, 0.8),
            emissive: new THREE.Color().setHSL(Math.random(), 0.5, 0.6),
            emissiveIntensity: 0.8,
            transparent: true,
            opacity: 0.6 + Math.random() * 0.4
        });
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);

        particle.position.set(
            (Math.random() - 0.5) * 25,
            Math.random() * 15,
            (Math.random() - 0.5) * 25
        );

        particle.userData = {
            driftSpeed: (Math.random() - 0.5) * 0.02,
            floatSpeed: (Math.random() - 0.5) * 0.02,
            riseSpeed: 0.01 + Math.random() * 0.02
        };

        scene.add(particle);
        phaseElements.push(particle);
    }
}

function createPlayerLight() {
    const lightGeometry = new THREE.SphereGeometry(0.8, 32, 32);
    const lightMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffee,
        emissiveIntensity: 1,
        transparent: true,
        opacity: 0.9
    });
    const playerLight = new THREE.Mesh(lightGeometry, lightMaterial);
    playerLight.position.set(0, 2, 0);
    playerLight.userData = {
        isPlayerLight: true,
        pulsing: false
    };
    scene.add(playerLight);
    phaseElements.push(playerLight);

    // Add glow
    const glow = new THREE.PointLight(0xffffee, 2, 8);
    glow.position.copy(playerLight.position);
    scene.add(glow);
    phaseElements.push(glow);
}

// Create cute character
function createCharacter() {
    character = new THREE.Group();

    // Body (rounded)
    const bodyGeometry = new THREE.SphereGeometry(1, 32, 32);
    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFB6C1, // Light pink
        roughness: 0.5,
        metalness: 0.1
    });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    body.scale.y = 1.2;
    character.add(body);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.7, 32, 32);
    const headMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFDAE0,
        roughness: 0.4
    });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.5;
    head.castShadow = true;
    character.add(head);
    character.head = head;

    // Eyes
    const eyeGeometry = new THREE.SphereGeometry(0.15, 16, 16);
    const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });

    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.25, 1.6, 0.5);
    character.add(leftEye);
    character.leftEye = leftEye;

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.25, 1.6, 0.5);
    character.add(rightEye);
    character.rightEye = rightEye;

    // Mouth (will be animated based on emotion)
    const mouthCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.2, 1.2, 0.6),
        new THREE.Vector3(0, 1.15, 0.65),
        new THREE.Vector3(0.2, 1.2, 0.6)
    );
    const mouthGeometry = new THREE.TubeGeometry(mouthCurve, 20, 0.03, 8, false);
    const mouthMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });
    const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
    character.add(mouth);
    character.mouth = mouth;

    // Arms
    const armGeometry = new THREE.CapsuleGeometry(0.15, 0.8, 8, 16);
    const armMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFB6C1,
        roughness: 0.5
    });

    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-0.9, 0.3, 0);
    leftArm.rotation.z = Math.PI / 6;
    leftArm.castShadow = true;
    character.add(leftArm);
    character.leftArm = leftArm;

    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(0.9, 0.3, 0);
    rightArm.rotation.z = -Math.PI / 6;
    rightArm.castShadow = true;
    character.add(rightArm);
    character.rightArm = rightArm;

    // Legs
    const legGeometry = new THREE.CapsuleGeometry(0.2, 0.6, 8, 16);
    const legMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFB6C1,
        roughness: 0.5
    });

    const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
    leftLeg.position.set(-0.4, -1.3, 0);
    leftLeg.castShadow = true;
    character.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
    rightLeg.position.set(0.4, -1.3, 0);
    rightLeg.castShadow = true;
    character.add(rightLeg);

    // Ears (cute!)
    const earGeometry = new THREE.SphereGeometry(0.2, 16, 16);
    const earMaterial = new THREE.MeshStandardMaterial({
        color: 0xFFB6C1,
        roughness: 0.5
    });

    const leftEar = new THREE.Mesh(earGeometry, earMaterial);
    leftEar.position.set(-0.5, 2, 0);
    leftEar.scale.set(1, 1.5, 0.5);
    character.add(leftEar);

    const rightEar = new THREE.Mesh(earGeometry, earMaterial);
    rightEar.position.set(0.5, 2, 0);
    rightEar.scale.set(1, 1.5, 0.5);
    character.add(rightEar);

    character.position.y = 1;
    scene.add(character);
}

// Setup event listeners
function setupEventListeners() {
    window.addEventListener('resize', onWindowResize);
}

// Set character emotion
function setEmotion(emotion) {
    currentEmotion = emotion;

    // Clear existing particles
    clearParticles();

    switch(emotion) {
        case 'happy':
            animateHappy();
            createSparkles();
            break;
        case 'crying':
            animateCrying();
            createTears();
            break;
        case 'hearts':
            animateHearts();
            createHeartParticles();
            break;
        case 'angry':
            animateAngry();
            createAngerParticles();
            break;
    }

    // Bounce animation
    const startY = character.position.y;
    const targetY = 1;
    animateBounce(startY, targetY);
}

// Happy emotion
function animateHappy() {
    // Smile
    const mouthCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.3, 1.1, 0.6),
        new THREE.Vector3(0, 0.95, 0.65),
        new THREE.Vector3(0.3, 1.1, 0.6)
    );
    const mouthGeometry = new THREE.TubeGeometry(mouthCurve, 20, 0.04, 8, false);
    character.mouth.geometry.dispose();
    character.mouth.geometry = mouthGeometry;

    // Eyes happy
    character.leftEye.scale.set(1, 0.5, 1);
    character.rightEye.scale.set(1, 0.5, 1);

    // Arms up
    character.leftArm.rotation.z = Math.PI / 3;
    character.rightArm.rotation.z = -Math.PI / 3;

    // Body color
    character.children[0].material.color.setHex(0xFFD700); // Gold
}

// Crying emotion
function animateCrying() {
    // Sad mouth
    const mouthCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.2, 1.1, 0.6),
        new THREE.Vector3(0, 1.0, 0.65),
        new THREE.Vector3(0.2, 1.1, 0.6)
    );
    const mouthGeometry = new THREE.TubeGeometry(mouthCurve, 20, 0.04, 8, false);
    character.mouth.geometry.dispose();
    character.mouth.geometry = mouthGeometry;

    // Sad eyes
    character.leftEye.scale.set(1, 1.5, 1);
    character.rightEye.scale.set(1, 1.5, 1);

    // Arms down
    character.leftArm.rotation.z = Math.PI / 12;
    character.rightArm.rotation.z = -Math.PI / 12;

    // Body color
    character.children[0].material.color.setHex(0x87CEEB); // Sad blue
}

// Hearts emotion
function animateHearts() {
    // Big smile
    const mouthCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.35, 1.05, 0.6),
        new THREE.Vector3(0, 0.85, 0.65),
        new THREE.Vector3(0.35, 1.05, 0.6)
    );
    const mouthGeometry = new THREE.TubeGeometry(mouthCurve, 20, 0.05, 8, false);
    character.mouth.geometry.dispose();
    character.mouth.geometry = mouthGeometry;

    // Eyes as hearts
    character.leftEye.scale.set(1.2, 1.2, 1);
    character.rightEye.scale.set(1.2, 1.2, 1);
    character.leftEye.material.color.setHex(0xFF69B4);
    character.rightEye.material.color.setHex(0xFF69B4);

    // Arms spread
    character.leftArm.rotation.z = Math.PI / 2.5;
    character.rightArm.rotation.z = -Math.PI / 2.5;

    // Body color
    character.children[0].material.color.setHex(0xFFB6C1); // Pink
}

// Angry emotion
function animateAngry() {
    // Angry mouth
    const mouthCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.25, 1.15, 0.6),
        new THREE.Vector3(0, 1.2, 0.65),
        new THREE.Vector3(0.25, 1.15, 0.6)
    );
    const mouthGeometry = new THREE.TubeGeometry(mouthCurve, 20, 0.04, 8, false);
    character.mouth.geometry.dispose();
    character.mouth.geometry = mouthGeometry;

    // Angry eyes (narrowed)
    character.leftEye.scale.set(1.2, 0.4, 1);
    character.rightEye.scale.set(1.2, 0.4, 1);
    character.leftEye.position.y = 1.55;
    character.rightEye.position.y = 1.55;
    character.leftEye.material.color.setHex(0x000000);
    character.rightEye.material.color.setHex(0x000000);

    // Arms crossed
    character.leftArm.rotation.z = -Math.PI / 8;
    character.rightArm.rotation.z = Math.PI / 8;

    // Body color
    character.children[0].material.color.setHex(0xFF6347); // Red/angry
}

// Particle effects
function createSparkles() {
    for (let i = 0; i < 30; i++) {
        const geometry = new THREE.SphereGeometry(0.05, 8, 8);
        const material = new THREE.MeshStandardMaterial({
            color: 0xFFD700,
            emissive: 0xFFD700,
            emissiveIntensity: 0.5
        });
        const sparkle = new THREE.Mesh(geometry, material);

        const angle = (i / 30) * Math.PI * 2;
        const radius = 2;
        sparkle.position.x = character.position.x + Math.cos(angle) * radius;
        sparkle.position.y = character.position.y + Math.random() * 2;
        sparkle.position.z = Math.sin(angle) * radius;

        sparkle.velocity = {
            y: Math.random() * 0.02 + 0.01,
            rotation: Math.random() * 0.1
        };

        scene.add(sparkle);
        particles.push(sparkle);
    }
}

function createTears() {
    setInterval(() => {
        if (currentEmotion === 'crying' && particles.length < 50) {
            const geometry = new THREE.SphereGeometry(0.08, 8, 8);
            const material = new THREE.MeshStandardMaterial({
                color: 0x87CEEB,
                transparent: true,
                opacity: 0.8
            });
            const tear = new THREE.Mesh(geometry, material);

            // Start from eyes
            tear.position.x = character.position.x + (Math.random() > 0.5 ? -0.25 : 0.25);
            tear.position.y = character.position.y + 0.6;
            tear.position.z = character.position.z + 0.5;

            tear.velocity = { y: -0.05 };

            scene.add(tear);
            particles.push(tear);
        }
    }, 200);
}

function createHeartParticles() {
    for (let i = 0; i < 20; i++) {
        const heartShape = new THREE.Shape();
        const x = 0, y = 0;
        heartShape.moveTo(x + 0.5, y + 0.5);
        heartShape.bezierCurveTo(x + 0.5, y + 0.3, x + 0.4, y, x, y);
        heartShape.bezierCurveTo(x - 0.6, y, x - 0.6, y + 0.7, x - 0.6, y + 0.7);
        heartShape.bezierCurveTo(x - 0.6, y + 1.1, x - 0.3, y + 1.4, x + 0.5, y + 1.9);
        heartShape.bezierCurveTo(x + 1.2, y + 1.4, x + 1.6, y + 1.1, x + 1.6, y + 0.7);
        heartShape.bezierCurveTo(x + 1.6, y + 0.7, x + 1.6, y, x + 1.0, y);
        heartShape.bezierCurveTo(x + 0.7, y, x + 0.5, y + 0.3, x + 0.5, y + 0.5);

        const geometry = new THREE.ShapeGeometry(heartShape);
        const material = new THREE.MeshStandardMaterial({
            color: 0xFF69B4,
            emissive: 0xFF1493,
            emissiveIntensity: 0.3,
            side: THREE.DoubleSide
        });
        const heart = new THREE.Mesh(geometry, material);

        heart.scale.set(0.1, 0.1, 0.1);
        const angle = (i / 20) * Math.PI * 2;
        const radius = 1.5;
        heart.position.x = character.position.x + Math.cos(angle) * radius;
        heart.position.y = character.position.y + Math.random() * 2 - 0.5;
        heart.position.z = Math.sin(angle) * radius;

        heart.velocity = {
            y: Math.random() * 0.02 + 0.01,
            rotation: Math.random() * 0.05
        };

        scene.add(heart);
        particles.push(heart);
    }
}

function createAngerParticles() {
    // Create steam/smoke effect
    for (let i = 0; i < 15; i++) {
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshStandardMaterial({
            color: 0xFF4500,
            transparent: true,
            opacity: 0.6
        });
        const smoke = new THREE.Mesh(geometry, material);

        smoke.position.x = character.position.x + (Math.random() - 0.5) * 0.5;
        smoke.position.y = character.position.y + 1.8;
        smoke.position.z = character.position.z;

        smoke.velocity = {
            y: Math.random() * 0.03 + 0.02,
            x: (Math.random() - 0.5) * 0.02
        };
        smoke.scale.set(0.5, 0.5, 0.5);

        scene.add(smoke);
        particles.push(smoke);
    }
}

function clearParticles() {
    particles.forEach(particle => {
        particle.geometry.dispose();
        particle.material.dispose();
        scene.remove(particle);
    });
    particles = [];
}

// Animations
function animateFloat() {
    const floatSpeed = 0.001;
    const floatHeight = 0.2;

    function float() {
        if (!isDragging) {
            character.position.y = 1 + Math.sin(Date.now() * floatSpeed) * floatHeight;
            character.rotation.y += 0.005;
        }
        requestAnimationFrame(float);
    }
    float();
}

function animateBounce(startY, targetY) {
    const duration = 500;
    const startTime = Date.now();

    function bounce() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Bounce easing
        const easeOutBounce = (t) => {
            if (t < 1 / 2.75) {
                return 7.5625 * t * t;
            } else if (t < 2 / 2.75) {
                return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
            } else if (t < 2.5 / 2.75) {
                return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
            } else {
                return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
            }
        };

        character.position.y = startY + (targetY - startY) * easeOutBounce(progress);

        if (progress < 1) {
            requestAnimationFrame(bounce);
        }
    }
    bounce();
}

function resetPosition() {
    // Return to center
    const startX = character.position.x;
    const startY = character.position.y;
    const duration = 500;
    const startTime = Date.now();

    function reset() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        character.position.x = startX + (0 - startX) * progress;
        character.position.y = startY + (1 - startY) * progress;

        if (progress < 1) {
            requestAnimationFrame(reset);
        }
    }
    reset();
}

// Update particles
function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];

        if (particle.velocity) {
            particle.position.y += particle.velocity.y;
            if (particle.velocity.x) particle.position.x += particle.velocity.x;
            if (particle.velocity.rotation) particle.rotation.z += particle.velocity.rotation;

            // Fade out
            if (particle.material.opacity !== undefined) {
                particle.material.opacity -= 0.01;
            }

            // Scale up smoke
            if (currentEmotion === 'angry') {
                particle.scale.multiplyScalar(1.02);
            }

            // Remove if too far or faded
            if (particle.position.y > 10 || particle.position.y < -5 ||
                (particle.material.opacity !== undefined && particle.material.opacity <= 0)) {
                particle.geometry.dispose();
                particle.material.dispose();
                scene.remove(particle);
                particles.splice(i, 1);
            }
        }
    }
}

// Window resize
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Helper functions
function updateInstructions(text) {
    const instructions = document.getElementById('instructions');
    if (instructions) {
        instructions.innerHTML = text;
    }
}

function addPhaseChoice(option1Text, option2Text, option1Callback, option2Callback) {
    // Remove old choice buttons if they exist
    const oldChoices = document.getElementById('phase-choices');
    if (oldChoices) {
        oldChoices.remove();
    }

    // Create new choice buttons
    const choicesContainer = document.createElement('div');
    choicesContainer.id = 'phase-choices';
    choicesContainer.className = 'phase-choices';

    const button1 = document.createElement('button');
    button1.className = 'choice-button';
    button1.textContent = option1Text;
    button1.onclick = option1Callback;

    const button2 = document.createElement('button');
    button2.className = 'choice-button';
    button2.textContent = option2Text;
    button2.onclick = option2Callback;

    choicesContainer.appendChild(button1);
    choicesContainer.appendChild(button2);
    document.getElementById('container').appendChild(choicesContainer);
}

// Update phase animations
function updatePhaseAnimations() {
    const time = Date.now();

    switch(currentPhase) {
        case 1: // Nostalgia
            phaseElements.forEach(element => {
                if (element.userData.floatSpeed) {
                    // Float memory shards
                    element.position.y += Math.sin(time * element.userData.floatSpeed + element.userData.floatOffset) * 0.003;
                    element.rotation.y += element.userData.rotateSpeed;
                }
                if (element.userData.pulseSpeed) {
                    // Pulse music orbs
                    const scale = 1 + Math.sin(time * element.userData.pulseSpeed + element.userData.pulseOffset) * 0.3;
                    element.scale.set(scale, scale, scale);
                }
            });
            break;

        case 2: // Denial
            // Subtle corridor breathing effect
            phaseElements.forEach(element => {
                if (element.material && element.material.emissiveIntensity !== undefined) {
                    element.material.emissiveIntensity = 0.2 + Math.sin(time * 0.001) * 0.1;
                }
            });
            break;

        case 3: // Longing
            phaseElements.forEach(element => {
                if (element.userData.isLongingLight) {
                    // Float lights
                    element.position.y += Math.sin(time * element.userData.floatSpeed + element.userData.floatOffset) * 0.002;

                    // If following player, circle around center
                    if (element.userData.following) {
                        const angle = time * 0.001;
                        element.position.x = Math.cos(angle) * 2;
                        element.position.z = Math.sin(angle) * 2;
                    }
                }
            });
            break;

        case 4: // Acceptance
            phaseElements.forEach(element => {
                if (element.userData.fallSpeed) {
                    // Snowfall
                    element.position.y -= element.userData.fallSpeed;
                    element.position.x += element.userData.driftSpeed;

                    // Reset when below ground
                    if (element.position.y < 0) {
                        element.position.y = 15;
                        element.position.x = (Math.random() - 0.5) * 30;
                        element.position.z = (Math.random() - 0.5) * 30;
                    }
                }
            });
            break;

        case 5: // Release
            phaseElements.forEach(element => {
                if (element.userData.driftSpeed) {
                    // Drift particles
                    element.position.x += element.userData.driftSpeed;
                    element.position.z += element.userData.floatSpeed;
                    element.position.y += element.userData.riseSpeed;

                    // Rotate gently
                    element.rotation.x += 0.01;
                    element.rotation.y += 0.01;
                }

                if (element.userData.isPlayerLight && element.userData.pulsing) {
                    // Pulse player light
                    const scale = 1 + Math.sin(time * 0.002) * 0.2;
                    element.scale.set(scale, scale, scale);
                }
            });
            break;
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    updatePhaseAnimations();
    updateParticles();
    renderer.render(scene, camera);
}

// Start the application
init();
