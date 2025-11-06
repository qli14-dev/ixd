// ================================
// ECHOES - An Interactive Journey Through Memory
// ================================

// Global variables
let scene, camera, renderer;
let player; // The player sphere
let currentPhase = 1;
let phaseObjects = []; // Objects in current phase
let particles = [];
let isPlayerStill = false;
let stillnessTimer = null;
let lastMousePosition = { x: 0, y: 0 };
let raycaster, mouse;

// Phase-specific variables
let photoFragments = []; // Phase 1
let corridorWalls = []; // Phase 2
let echoEntities = []; // Phase 3
let iceTiles = []; // Phase 4
let musicBox = null; // Phase 4
let dissolveParticles = []; // Phase 5

// Constants
const STILLNESS_THRESHOLD = 3000; // 3 seconds
const PLAYER_SPEED = 0.05;

// Phase configurations
const PHASES = {
    1: {
        title: "Nostalgia",
        message: '"It used to be brighter here."<br>"Do you remember the sound of rain on glass?"',
        hint: "Touch the fragments to restore their color",
        backgroundColor: 0xD4AF37, // Golden
        fogColor: 0xD4AF37,
        fogDensity: 0.05
    },
    2: {
        title: "Denial",
        message: '"Not everything can be the same forever."',
        hint: "Stand still for a moment",
        backgroundColor: 0x6B7AA1, // Blue-gray
        fogColor: 0x6B7AA1,
        fogDensity: 0.08
    },
    3: {
        title: "Longing",
        message: '"You reach for what\'s gone… and it echoes back."',
        hint: "Pause and let the echoes approach you",
        backgroundColor: 0x4A5F7F, // Twilight blue
        fogColor: 0x4A5F7F,
        fogDensity: 0.06
    },
    4: {
        title: "Acceptance",
        message: '"Maybe remembering is enough."',
        hint: "Walk across the frozen lake",
        backgroundColor: 0x8EB8D1, // Ice blue
        fogColor: 0x8EB8D1,
        fogDensity: 0.04
    },
    5: {
        title: "Release",
        message: '"You can let go now."<br>"The echoes will stay."',
        hint: "",
        backgroundColor: 0xF5F5F5, // Warm white
        fogColor: 0xFFFFFF,
        fogDensity: 0.02
    }
};

// ================================
// INITIALIZATION
// ================================

function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(PHASES[1].fogColor, PHASES[1].fogDensity);

    // Create camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 5, 15);
    camera.lookAt(0, 0, 0);

    // Create renderer
    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('scene-container').appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Create player
    createPlayer();

    // Setup raycaster for interactions
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Event listeners
    setupEventListeners();

    // Initialize first phase
    initPhase(1);
    showPhaseText(1);

    // Start animation loop
    animate();
}

// ================================
// PLAYER CREATION
// ================================

function createPlayer() {
    const geometry = new THREE.SphereGeometry(0.3, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        emissive: 0xFFFFFF,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.9,
        roughness: 0.3,
        metalness: 0.1
    });
    player = new THREE.Mesh(geometry, material);
    player.position.set(0, 2, 0);
    player.castShadow = true;
    scene.add(player);

    // Add subtle glow
    const glowGeometry = new THREE.SphereGeometry(0.5, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFFFFF,
        transparent: true,
        opacity: 0.2
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    player.add(glow);
}

// ================================
// EVENT LISTENERS
// ================================

function setupEventListeners() {
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove);
    window.addEventListener('resize', onWindowResize);

    // Touch for mobile
    window.addEventListener('touchstart', onTouchStart);
}

function onMouseMove(event) {
    // Update mouse position for raycasting
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Move player towards mouse
    movePlayerTowards(event.clientX, event.clientY);

    // Reset stillness
    resetStillness();

    // Update last position
    lastMousePosition = { x: event.clientX, y: event.clientY };
}

function onTouchMove(event) {
    if (event.touches.length > 0) {
        const touch = event.touches[0];
        mouse.x = (touch.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(touch.clientY / window.innerHeight) * 2 + 1;
        movePlayerTowards(touch.clientX, touch.clientY);
        resetStillness();
    }
}

function onTouchStart(event) {
    if (event.touches.length > 0) {
        const touch = event.touches[0];
        lastMousePosition = { x: touch.clientX, y: touch.clientY };
    }
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ================================
// PLAYER MOVEMENT
// ================================

function movePlayerTowards(screenX, screenY) {
    // Convert screen coordinates to world coordinates
    const vector = new THREE.Vector3(
        (screenX / window.innerWidth) * 2 - 1,
        -(screenY / window.innerHeight) * 2 + 1,
        0.5
    );

    vector.unproject(camera);
    const dir = vector.sub(camera.position).normalize();
    const distance = (player.position.y - camera.position.y) / dir.y;
    const pos = camera.position.clone().add(dir.multiplyScalar(distance));

    // Smooth movement
    player.position.x += (pos.x - player.position.x) * PLAYER_SPEED;
    player.position.z += (pos.z - player.position.z) * PLAYER_SPEED;

    // Clamp position based on phase
    const limit = 20;
    player.position.x = Math.max(-limit, Math.min(limit, player.position.x));
    player.position.z = Math.max(-limit, Math.min(limit, player.position.z));
}

// ================================
// STILLNESS DETECTION
// ================================

function resetStillness() {
    isPlayerStill = false;
    if (stillnessTimer) {
        clearTimeout(stillnessTimer);
    }

    stillnessTimer = setTimeout(() => {
        isPlayerStill = true;
        onPlayerStill();
    }, STILLNESS_THRESHOLD);
}

function onPlayerStill() {
    console.log('Player is still - triggering phase event');

    switch(currentPhase) {
        case 2:
            // Phase 2: Reveal hidden doorway
            revealHiddenDoor();
            break;
        case 3:
            // Phase 3: Echo approaches
            makeEchoesApproach();
            break;
    }
}

// ================================
// PHASE MANAGEMENT
// ================================

function initPhase(phaseNum) {
    // Clean up previous phase
    cleanupPhase();

    currentPhase = phaseNum;

    // Update background and fog
    const config = PHASES[phaseNum];
    scene.background = new THREE.Color(config.backgroundColor);
    scene.fog.color = new THREE.Color(config.fogColor);
    scene.fog.density = config.fogDensity;

    // Update phase indicator
    updatePhaseIndicator(phaseNum);

    // Initialize phase-specific content
    switch(phaseNum) {
        case 1:
            initPhase1_Nostalgia();
            break;
        case 2:
            initPhase2_Denial();
            break;
        case 3:
            initPhase3_Longing();
            break;
        case 4:
            initPhase4_Acceptance();
            break;
        case 5:
            initPhase5_Release();
            break;
    }
}

function cleanupPhase() {
    // Remove all phase objects
    phaseObjects.forEach(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
            if (Array.isArray(obj.material)) {
                obj.material.forEach(m => m.dispose());
            } else {
                obj.material.dispose();
            }
        }
        scene.remove(obj);
    });
    phaseObjects = [];

    // Clear phase-specific arrays
    photoFragments = [];
    corridorWalls = [];
    echoEntities = [];
    iceTiles = [];
    dissolveParticles = [];
}

function transitionToNextPhase() {
    if (currentPhase < 5) {
        const nextPhase = currentPhase + 1;

        // Fade out current text
        hidePhaseText();

        // Wait then transition
        setTimeout(() => {
            initPhase(nextPhase);
            showPhaseText(nextPhase);
        }, 1500);
    }
}

// ================================
// TEXT DISPLAY
// ================================

function showPhaseText(phaseNum) {
    const config = PHASES[phaseNum];
    const titleEl = document.getElementById('phase-title');
    const messageEl = document.getElementById('phase-message');
    const hintEl = document.getElementById('phase-hint');

    titleEl.textContent = config.title;
    messageEl.innerHTML = config.message;
    hintEl.textContent = config.hint;

    // Fade in
    setTimeout(() => {
        titleEl.classList.add('visible');
        setTimeout(() => {
            messageEl.classList.add('visible');
            setTimeout(() => {
                hintEl.classList.add('visible');
            }, 500);
        }, 500);
    }, 500);
}

function hidePhaseText() {
    document.getElementById('phase-title').classList.remove('visible');
    document.getElementById('phase-message').classList.remove('visible');
    document.getElementById('phase-hint').classList.remove('visible');
}

function updatePhaseIndicator(phaseNum) {
    const dots = document.querySelectorAll('.phase-dot');
    dots.forEach((dot, index) => {
        const dotPhase = index + 1;
        dot.classList.remove('active', 'completed');

        if (dotPhase === phaseNum) {
            dot.classList.add('active');
        } else if (dotPhase < phaseNum) {
            dot.classList.add('completed');
        }
    });
}

// ================================
// PHASE 1: NOSTALGIA
// ================================

function initPhase1_Nostalgia() {
    console.log('Initializing Phase 1: Nostalgia');

    // Create floating photo fragments
    for (let i = 0; i < 20; i++) {
        const fragment = createPhotoFragment();
        const angle = (i / 20) * Math.PI * 2;
        const radius = 5 + Math.random() * 8;

        fragment.position.x = Math.cos(angle) * radius;
        fragment.position.y = 2 + Math.random() * 4 - 2;
        fragment.position.z = Math.sin(angle) * radius;

        fragment.rotation.x = Math.random() * Math.PI;
        fragment.rotation.y = Math.random() * Math.PI;

        fragment.userData.originalY = fragment.position.y;
        fragment.userData.floatOffset = Math.random() * Math.PI * 2;
        fragment.userData.isRestored = false;
        fragment.userData.colorRestoreTime = 0;

        scene.add(fragment);
        phaseObjects.push(fragment);
        photoFragments.push(fragment);
    }

    // Add gentle golden particles
    createAmbientParticles(0xFFD700, 50);
}

function createPhotoFragment() {
    const geometry = new THREE.PlaneGeometry(1.2, 0.8);
    const material = new THREE.MeshStandardMaterial({
        color: 0x666666, // Starts grayscale
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide,
        roughness: 0.8,
        metalness: 0.2
    });

    const fragment = new THREE.Mesh(geometry, material);
    fragment.userData.originalColor = new THREE.Color(
        0.8 + Math.random() * 0.2,
        0.7 + Math.random() * 0.2,
        0.5 + Math.random() * 0.3
    );

    return fragment;
}

function updatePhase1() {
    // Animate floating fragments
    photoFragments.forEach(fragment => {
        const time = Date.now() * 0.001;
        fragment.position.y = fragment.userData.originalY +
            Math.sin(time + fragment.userData.floatOffset) * 0.3;

        fragment.rotation.y += 0.005;

        // Check proximity to player for color restoration
        const distance = player.position.distanceTo(fragment.position);
        if (distance < 2) {
            // Restore color
            if (!fragment.userData.isRestored) {
                fragment.userData.isRestored = true;
                fragment.userData.colorRestoreTime = time;

                // Animate color restoration
                fragment.material.color.copy(fragment.userData.originalColor);
                fragment.material.opacity = 1.0;

                // Create sparkle effect
                createSparkleEffect(fragment.position);
            }
        }

        // Fade back to grayscale after time
        if (fragment.userData.isRestored) {
            const elapsed = time - fragment.userData.colorRestoreTime;
            if (elapsed > 3) {
                const fadeProgress = Math.min((elapsed - 3) / 2, 1);
                fragment.material.color.lerp(new THREE.Color(0x666666), fadeProgress * 0.1);
                fragment.material.opacity = 1.0 - fadeProgress * 0.3;
            }
        }
    });

    // Check if enough fragments touched to advance
    const touchedCount = photoFragments.filter(f => f.userData.isRestored).length;
    if (touchedCount >= 10 && currentPhase === 1) {
        setTimeout(() => transitionToNextPhase(), 2000);
    }
}

function createSparkleEffect(position) {
    for (let i = 0; i < 8; i++) {
        const geometry = new THREE.SphereGeometry(0.05, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0xFFD700,
            transparent: true
        });
        const sparkle = new THREE.Mesh(geometry, material);

        sparkle.position.copy(position);
        sparkle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.1,
            (Math.random() - 0.5) * 0.1
        );
        sparkle.userData.life = 1.0;

        scene.add(sparkle);
        particles.push(sparkle);
    }
}

// ================================
// PHASE 2: DENIAL
// ================================

function initPhase2_Denial() {
    console.log('Initializing Phase 2: Denial');

    // Create mirrored corridor walls
    createCorridorWalls();

    // Reset player position
    player.position.set(0, 2, 0);
}

function createCorridorWalls() {
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0x8899BB,
        metalness: 0.9,
        roughness: 0.1,
        transparent: true,
        opacity: 0.8
    });

    // Left and right walls
    for (let i = 0; i < 4; i++) {
        const wallGeometry = new THREE.BoxGeometry(0.2, 6, 20);

        const leftWall = new THREE.Mesh(wallGeometry, wallMaterial.clone());
        leftWall.position.set(-5, 3, -10 + i * 10);
        scene.add(leftWall);
        phaseObjects.push(leftWall);
        corridorWalls.push(leftWall);

        const rightWall = new THREE.Mesh(wallGeometry, wallMaterial.clone());
        rightWall.position.set(5, 3, -10 + i * 10);
        scene.add(rightWall);
        phaseObjects.push(rightWall);
        corridorWalls.push(rightWall);
    }
}

function updatePhase2() {
    // Create looping effect by resetting player position
    if (player.position.z > 10) {
        player.position.z = -10;
    } else if (player.position.z < -10) {
        player.position.z = 10;
    }

    // When player is still, check for hidden door reveal
    // (handled in onPlayerStill)
}

function revealHiddenDoor() {
    console.log('Revealing hidden door');

    // Create door/portal
    const doorGeometry = new THREE.PlaneGeometry(3, 4);
    const doorMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFFFFF,
        transparent: true,
        opacity: 0
    });
    const door = new THREE.Mesh(doorGeometry, doorMaterial);
    door.position.set(0, 2, 8);
    scene.add(door);
    phaseObjects.push(door);

    // Fade in door
    let opacity = 0;
    const fadeIn = setInterval(() => {
        opacity += 0.02;
        door.material.opacity = Math.min(opacity, 0.8);

        if (opacity >= 0.8) {
            clearInterval(fadeIn);
            // Wait, then transition
            setTimeout(() => transitionToNextPhase(), 3000);
        }
    }, 50);
}

// ================================
// PHASE 3: LONGING
// ================================

function initPhase3_Longing() {
    console.log('Initializing Phase 3: Longing');

    // Create twilight atmosphere
    scene.background = new THREE.Color(0x2A3F5F);

    // Create ground plane (field)
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x3A4F6F,
        roughness: 0.9
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    scene.add(ground);
    phaseObjects.push(ground);

    // Create echo entities (glowing orbs)
    for (let i = 0; i < 5; i++) {
        const echo = createEchoEntity();
        const angle = (i / 5) * Math.PI * 2;
        const radius = 10;

        echo.position.x = Math.cos(angle) * radius;
        echo.position.y = 2;
        echo.position.z = Math.sin(angle) * radius;

        echo.userData.homePosition = echo.position.clone();
        echo.userData.isApproaching = false;

        scene.add(echo);
        phaseObjects.push(echo);
        echoEntities.push(echo);
    }

    // Reset player
    player.position.set(0, 2, 0);
}

function createEchoEntity() {
    const geometry = new THREE.SphereGeometry(0.4, 32, 32);
    const material = new THREE.MeshBasicMaterial({
        color: 0x88CCFF,
        transparent: true,
        opacity: 0.6
    });
    const echo = new THREE.Mesh(geometry, material);

    // Add glow
    const glowGeometry = new THREE.SphereGeometry(0.6, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0x88CCFF,
        transparent: true,
        opacity: 0.3
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    echo.add(glow);

    return echo;
}

function updatePhase3() {
    echoEntities.forEach(echo => {
        if (echo.userData.isApproaching) {
            // Move towards player in a circular motion
            const targetPos = new THREE.Vector3(
                player.position.x + Math.cos(Date.now() * 0.001) * 3,
                player.position.y,
                player.position.z + Math.sin(Date.now() * 0.001) * 3
            );

            echo.position.lerp(targetPos, 0.02);

            // Check if close enough to player
            if (echo.position.distanceTo(player.position) < 1.5) {
                // Absorbed by player - advance phase
                scene.remove(echo);
                const index = echoEntities.indexOf(echo);
                if (index > -1) echoEntities.splice(index, 1);

                createAbsorptionEffect(echo.position);

                if (echoEntities.length === 0) {
                    setTimeout(() => transitionToNextPhase(), 2000);
                }
            }
        } else {
            // Scatter away from player if chased
            const distanceToPlayer = echo.position.distanceTo(player.position);
            if (distanceToPlayer < 5 && !isPlayerStill) {
                const direction = new THREE.Vector3()
                    .subVectors(echo.position, player.position)
                    .normalize();

                echo.position.add(direction.multiplyScalar(0.1));
            } else {
                // Return to home position
                echo.position.lerp(echo.userData.homePosition, 0.01);
            }
        }

        // Pulse animation
        const pulse = 1 + Math.sin(Date.now() * 0.003) * 0.1;
        echo.scale.set(pulse, pulse, pulse);
    });
}

function makeEchoesApproach() {
    console.log('Echoes approaching player');
    echoEntities.forEach(echo => {
        echo.userData.isApproaching = true;
    });
}

function createAbsorptionEffect(position) {
    for (let i = 0; i < 12; i++) {
        const geometry = new THREE.SphereGeometry(0.08, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0x88CCFF,
            transparent: true
        });
        const particle = new THREE.Mesh(geometry, material);

        particle.position.copy(position);
        particle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.08,
            (Math.random() - 0.5) * 0.08
        );
        particle.userData.life = 1.0;

        scene.add(particle);
        particles.push(particle);
    }
}

// ================================
// PHASE 4: ACCEPTANCE
// ================================

function initPhase4_Acceptance() {
    console.log('Initializing Phase 4: Acceptance');

    // Create frozen lake
    const lakeGeometry = new THREE.CircleGeometry(15, 64);
    const lakeMaterial = new THREE.MeshStandardMaterial({
        color: 0xB8D8E8,
        transparent: true,
        opacity: 0.8,
        roughness: 0.1,
        metalness: 0.8
    });
    const lake = new THREE.Mesh(lakeGeometry, lakeMaterial);
    lake.rotation.x = -Math.PI / 2;
    lake.position.y = 0;
    lake.receiveShadow = true;
    scene.add(lake);
    phaseObjects.push(lake);

    // Create ice tiles for melting effect
    for (let i = 0; i < 100; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 14;
        const tileGeometry = new THREE.CircleGeometry(0.5, 6);
        const tileMaterial = new THREE.MeshStandardMaterial({
            color: 0xDDEEFF,
            transparent: true,
            opacity: 0.9
        });
        const tile = new THREE.Mesh(tileGeometry, tileMaterial);
        tile.rotation.x = -Math.PI / 2;
        tile.position.set(
            Math.cos(angle) * radius,
            0.01,
            Math.sin(angle) * radius
        );
        tile.userData.isMelted = false;

        scene.add(tile);
        phaseObjects.push(tile);
        iceTiles.push(tile);
    }

    // Create music box at center
    const boxGeometry = new THREE.BoxGeometry(0.8, 0.6, 0.8);
    const boxMaterial = new THREE.MeshStandardMaterial({
        color: 0x8B7355,
        roughness: 0.6,
        metalness: 0.4
    });
    musicBox = new THREE.Mesh(boxGeometry, boxMaterial);
    musicBox.position.set(0, 1.3, 0);
    musicBox.castShadow = true;
    scene.add(musicBox);
    phaseObjects.push(musicBox);

    // Add glow to music box
    const glowGeometry = new THREE.SphereGeometry(1, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFFFAA,
        transparent: true,
        opacity: 0.2
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    musicBox.add(glow);

    // Reset player
    player.position.set(0, 2, -12);
}

function updatePhase4() {
    // Melt ice tiles as player walks near them
    iceTiles.forEach(tile => {
        if (!tile.userData.isMelted) {
            const distance = new THREE.Vector2(
                player.position.x - tile.position.x,
                player.position.z - tile.position.z
            ).length();

            if (distance < 3) {
                tile.userData.isMelted = true;

                // Animate melting
                const meltInterval = setInterval(() => {
                    tile.material.opacity -= 0.05;
                    tile.position.y -= 0.01;

                    if (tile.material.opacity <= 0) {
                        clearInterval(meltInterval);
                        scene.remove(tile);
                    }
                }, 50);

                // Create ripple effect
                createRippleEffect(tile.position);
            }
        }
    });

    // Rotate music box
    if (musicBox) {
        musicBox.rotation.y += 0.01;
    }

    // Check if player reached center
    const distanceToCenter = new THREE.Vector2(
        player.position.x,
        player.position.z
    ).length();

    if (distanceToCenter < 2 && currentPhase === 4) {
        setTimeout(() => transitionToNextPhase(), 3000);
    }
}

function createRippleEffect(position) {
    const rippleGeometry = new THREE.RingGeometry(0.3, 0.5, 32);
    const rippleMaterial = new THREE.MeshBasicMaterial({
        color: 0x88CCEE,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide
    });
    const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial);
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.copy(position);
    ripple.position.y = 0.02;
    ripple.userData.life = 1.0;
    ripple.userData.scale = 1.0;

    scene.add(ripple);
    particles.push(ripple);
}

// ================================
// PHASE 5: RELEASE
// ================================

function initPhase5_Release() {
    console.log('Initializing Phase 5: Release');

    // Hide normal UI text
    hidePhaseText();

    // Show final messages after delay
    setTimeout(() => {
        document.getElementById('final-messages').classList.add('visible');
    }, 2000);

    // Create dissolving particle field
    for (let i = 0; i < 200; i++) {
        const geometry = new THREE.SphereGeometry(0.1, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0xFFFFFF,
            transparent: true,
            opacity: 0.8
        });
        const particle = new THREE.Mesh(geometry, material);

        particle.position.set(
            (Math.random() - 0.5) * 30,
            Math.random() * 20,
            (Math.random() - 0.5) * 30
        );

        particle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.02,
            Math.random() * 0.05 + 0.02,
            (Math.random() - 0.5) * 0.02
        );
        particle.userData.life = 1.0;

        scene.add(particle);
        phaseObjects.push(particle);
        dissolveParticles.push(particle);
    }
}

function updatePhase5() {
    // Expand player sphere
    if (player.scale.x < 5) {
        player.scale.multiplyScalar(1.01);
    }

    // Make player drift upward
    player.position.y += 0.01;

    // Fade player to white glow
    if (player.material.emissiveIntensity < 1) {
        player.material.emissiveIntensity += 0.005;
    }

    // Animate dissolve particles
    dissolveParticles.forEach(particle => {
        particle.position.add(particle.userData.velocity);

        // Pulse
        const pulse = 1 + Math.sin(Date.now() * 0.003) * 0.2;
        particle.scale.set(pulse, pulse, pulse);
    });

    // Gradually fade to white
    if (scene.background) {
        const currentColor = scene.background;
        currentColor.lerp(new THREE.Color(0xFFFFFF), 0.002);
    }
}

// ================================
// PARTICLE SYSTEM
// ================================

function createAmbientParticles(color, count) {
    for (let i = 0; i < count; i++) {
        const geometry = new THREE.SphereGeometry(0.05, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.4
        });
        const particle = new THREE.Mesh(geometry, material);

        particle.position.set(
            (Math.random() - 0.5) * 40,
            Math.random() * 10,
            (Math.random() - 0.5) * 40
        );

        particle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.01,
            Math.random() * 0.02,
            (Math.random() - 0.5) * 0.01
        );
        particle.userData.life = -1; // Infinite life

        scene.add(particle);
        particles.push(particle);
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];

        if (particle.userData.life === -1) {
            // Ambient particles - loop forever
            particle.position.add(particle.userData.velocity);

            // Wrap around
            if (particle.position.y > 10) particle.position.y = 0;
            if (Math.abs(particle.position.x) > 20) particle.position.x *= -1;
            if (Math.abs(particle.position.z) > 20) particle.position.z *= -1;
        } else {
            // Temporary particles
            if (particle.userData.velocity) {
                particle.position.add(particle.userData.velocity);
            }

            particle.userData.life -= 0.02;

            if (particle.material.opacity !== undefined) {
                particle.material.opacity = Math.max(0, particle.userData.life);
            }

            // Scale ripples
            if (particle.userData.scale !== undefined) {
                particle.userData.scale += 0.05;
                particle.scale.set(
                    particle.userData.scale,
                    particle.userData.scale,
                    particle.userData.scale
                );
            }

            if (particle.userData.life <= 0) {
                if (particle.geometry) particle.geometry.dispose();
                if (particle.material) particle.material.dispose();
                scene.remove(particle);
                particles.splice(i, 1);
            }
        }
    }
}

// ================================
// ANIMATION LOOP
// ================================

function animate() {
    requestAnimationFrame(animate);

    // Update phase-specific logic
    switch(currentPhase) {
        case 1:
            updatePhase1();
            break;
        case 2:
            updatePhase2();
            break;
        case 3:
            updatePhase3();
            break;
        case 4:
            updatePhase4();
            break;
        case 5:
            updatePhase5();
            break;
    }

    // Update particles
    updateParticles();

    // Render
    renderer.render(scene, camera);
}

// ================================
// START APPLICATION
// ================================

init();
