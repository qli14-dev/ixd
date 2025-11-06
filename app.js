// ECHOES - An Interactive Journey Through Memory
// A meditative exploration through five surreal memory spaces

// ==================== CORE SETUP ====================
let scene, camera, renderer, player;
let currentPhase = 0;
let particles = [];
let interactiveObjects = [];
let raycaster, mouse;
let isMoving = false;
let stillTimer = null;
let lastMousePos = { x: 0, y: 0 };

// Phase-specific objects
let photoFragments = [];
let corridorWalls = [];
let echoSpheres = [];
let lakeGround = null;
let musicBox = null;
let doorway = null;

// Ambient particles (fog)
let fogParticles = [];

// Phase data
const phases = [
    {
        name: "Nostalgia",
        title: "Phase 1 – Nostalgia",
        subtitle: "It used to be brighter here.\nDo you remember the sound of rain on glass?",
        hint: "Touch the fragments",
        backgroundColor: 0x3a3024,
        fogColor: 0x8b7355,
        ambientLight: 0xffd700,
        ambientIntensity: 0.4
    },
    {
        name: "Denial",
        title: "Phase 2 – Denial",
        subtitle: "Not everything can be the same forever.",
        hint: "Stand still to find the way",
        backgroundColor: 0x2c3e50,
        fogColor: 0x34495e,
        ambientLight: 0x5dade2,
        ambientIntensity: 0.3
    },
    {
        name: "Longing",
        title: "Phase 3 – Longing",
        subtitle: "You reach for what's gone… and it echoes back.",
        hint: "Stop chasing. Let them come to you.",
        backgroundColor: 0x1a1a2e,
        fogColor: 0x16213e,
        ambientLight: 0x7b68ee,
        ambientIntensity: 0.35
    },
    {
        name: "Acceptance",
        title: "Phase 4 – Acceptance",
        subtitle: "Maybe remembering is enough.",
        hint: "Walk across the ice",
        backgroundColor: 0x0a1929,
        fogColor: 0x1e3a5f,
        ambientLight: 0xb0c4de,
        ambientIntensity: 0.4
    },
    {
        name: "Release",
        title: "Phase 5 – Release",
        subtitle: "You can let go now.\nThe echoes will stay.",
        hint: "",
        backgroundColor: 0xf5f5f5,
        fogColor: 0xffffff,
        ambientLight: 0xffffff,
        ambientIntensity: 0.8
    }
];

// ==================== INITIALIZATION ====================
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(phases[0].fogColor, 0.05);
    scene.background = new THREE.Color(phases[0].backgroundColor);

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 10);
    camera.lookAt(0, 0, 0);

    // Create renderer
    renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById('scene-container'),
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(phases[0].ambientLight, phases[0].ambientIntensity);
    scene.add(ambientLight);
    scene.ambientLight = ambientLight;

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Create player sphere
    createPlayer();

    // Setup raycaster for interactions
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();

    // Event listeners
    setupEventListeners();

    // Create ambient fog particles
    createAmbientFog();

    // Start first phase
    startPhase(0);

    // Animation loop
    animate();
}

// ==================== PLAYER ====================
function createPlayer() {
    const geometry = new THREE.SphereGeometry(0.3, 32, 32);
    const material = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.9,
        roughness: 0.3,
        metalness: 0.1
    });
    player = new THREE.Mesh(geometry, material);
    player.position.set(0, 1, 5);
    player.castShadow = true;
    scene.add(player);

    // Add player glow
    const glowGeometry = new THREE.SphereGeometry(0.5, 16, 16);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.2
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    player.add(glow);
    player.glow = glow;
}

// ==================== PHASE MANAGEMENT ====================
function startPhase(phaseIndex) {
    currentPhase = phaseIndex;
    const phase = phases[phaseIndex];

    // Clear previous phase objects
    clearPhaseObjects();

    // Update visuals
    updateSceneAesthetic(phase);

    // Show phase message
    showPhaseMessage(phase);

    // Update progress indicator
    updateProgressIndicator();

    // Create phase environment
    switch(phaseIndex) {
        case 0:
            createPhase1_Nostalgia();
            break;
        case 1:
            createPhase2_Denial();
            break;
        case 2:
            createPhase3_Longing();
            break;
        case 3:
            createPhase4_Acceptance();
            break;
        case 4:
            createPhase5_Release();
            break;
    }
}

function updateSceneAesthetic(phase) {
    // Smooth transition of colors
    const startBg = scene.background.getHex();
    const targetBg = phase.backgroundColor;
    const startFog = scene.fog.color.getHex();
    const targetFog = phase.fogColor;

    animateColorTransition(scene.background, targetBg, 2000);
    animateColorTransition(scene.fog.color, targetFog, 2000);

    // Update ambient light
    scene.ambientLight.color.setHex(phase.ambientLight);
    scene.ambientLight.intensity = phase.ambientIntensity;
}

function animateColorTransition(colorObject, targetHex, duration) {
    const startColor = colorObject.clone();
    const endColor = new THREE.Color(targetHex);
    const startTime = Date.now();

    function updateColor() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        colorObject.lerpColors(startColor, endColor, progress);

        if (progress < 1) {
            requestAnimationFrame(updateColor);
        }
    }
    updateColor();
}

function clearPhaseObjects() {
    // Remove photo fragments
    photoFragments.forEach(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
        scene.remove(obj);
    });
    photoFragments = [];

    // Remove corridor walls
    corridorWalls.forEach(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
        scene.remove(obj);
    });
    corridorWalls = [];

    // Remove echo spheres
    echoSpheres.forEach(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
        scene.remove(obj);
    });
    echoSpheres = [];

    // Remove lake
    if (lakeGround) {
        lakeGround.geometry.dispose();
        lakeGround.material.dispose();
        scene.remove(lakeGround);
        lakeGround = null;
    }

    // Remove music box
    if (musicBox) {
        musicBox.geometry.dispose();
        musicBox.material.dispose();
        scene.remove(musicBox);
        musicBox = null;
    }

    // Remove doorway
    if (doorway) {
        doorway.geometry.dispose();
        doorway.material.dispose();
        scene.remove(doorway);
        doorway = null;
    }

    // Clear interactive objects
    interactiveObjects = [];

    // Clear phase particles
    clearParticles();
}

function clearParticles() {
    particles.forEach(p => {
        if (p.geometry) p.geometry.dispose();
        if (p.material) p.material.dispose();
        scene.remove(p);
    });
    particles = [];
}

// ==================== PHASE 1: NOSTALGIA ====================
function createPhase1_Nostalgia() {
    // Create floating photo fragments
    const fragmentCount = 20;

    for (let i = 0; i < fragmentCount; i++) {
        const geometry = new THREE.PlaneGeometry(1.5, 1, 1);
        const material = new THREE.MeshStandardMaterial({
            color: 0x4a4a4a,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide,
            emissive: 0xffd700,
            emissiveIntensity: 0.1
        });

        const fragment = new THREE.Mesh(geometry, material);

        // Random position in a sphere around player
        const radius = 8 + Math.random() * 5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;

        fragment.position.x = radius * Math.sin(phi) * Math.cos(theta);
        fragment.position.y = Math.random() * 8 - 2;
        fragment.position.z = radius * Math.sin(phi) * Math.sin(theta);

        fragment.rotation.x = Math.random() * Math.PI;
        fragment.rotation.y = Math.random() * Math.PI;

        fragment.userData.originalColor = 0x4a4a4a;
        fragment.userData.glowColor = 0xffd700;
        fragment.userData.touched = false;
        fragment.userData.floatSpeed = 0.0005 + Math.random() * 0.001;
        fragment.userData.floatOffset = Math.random() * Math.PI * 2;
        fragment.userData.touchedCount = 0;

        scene.add(fragment);
        photoFragments.push(fragment);
        interactiveObjects.push(fragment);
    }
}

// ==================== PHASE 2: DENIAL ====================
function createPhase2_Denial() {
    // Create mirrored corridor
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0x5dade2,
        metalness: 0.8,
        roughness: 0.2,
        transparent: true,
        opacity: 0.6
    });

    // Create corridor walls
    const corridorLength = 30;
    const wallHeight = 6;
    const wallWidth = 0.2;
    const corridorWidth = 5;

    // Left wall
    const leftWall = new THREE.Mesh(
        new THREE.BoxGeometry(wallWidth, wallHeight, corridorLength),
        wallMaterial
    );
    leftWall.position.set(-corridorWidth / 2, wallHeight / 2, 0);
    scene.add(leftWall);
    corridorWalls.push(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(
        new THREE.BoxGeometry(wallWidth, wallHeight, corridorLength),
        wallMaterial
    );
    rightWall.position.set(corridorWidth / 2, wallHeight / 2, 0);
    scene.add(rightWall);
    corridorWalls.push(rightWall);

    // Floor
    const floor = new THREE.Mesh(
        new THREE.BoxGeometry(corridorWidth, 0.1, corridorLength),
        wallMaterial
    );
    floor.position.y = 0;
    scene.add(floor);
    corridorWalls.push(floor);

    // Create hidden doorway (invisible at first)
    const doorGeometry = new THREE.BoxGeometry(2, 3, 0.1);
    const doorMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        transparent: true,
        opacity: 0,
        emissive: 0xffd700,
        emissiveIntensity: 0
    });
    doorway = new THREE.Mesh(doorGeometry, doorMaterial);
    doorway.position.set(0, 1.5, -8);
    doorway.userData.revealed = false;
    scene.add(doorway);
    interactiveObjects.push(doorway);
}

// ==================== PHASE 3: LONGING ====================
function createPhase3_Longing() {
    // Create ground plane (twilight field)
    const groundGeometry = new THREE.PlaneGeometry(100, 100, 50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x2d2d4a,
        roughness: 0.9,
        transparent: true,
        opacity: 0.8
    });

    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    scene.add(ground);
    corridorWalls.push(ground); // Store for cleanup

    // Create echo spheres (distant voices)
    const echoCount = 8;

    for (let i = 0; i < echoCount; i++) {
        const geometry = new THREE.SphereGeometry(0.4, 16, 16);
        const material = new THREE.MeshStandardMaterial({
            color: 0x9370db,
            emissive: 0x9370db,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.6
        });

        const echo = new THREE.Mesh(geometry, material);

        // Position in a circle around player
        const angle = (i / echoCount) * Math.PI * 2;
        const radius = 15;
        echo.position.x = Math.cos(angle) * radius;
        echo.position.y = 1;
        echo.position.z = Math.sin(angle) * radius;

        echo.userData.angle = angle;
        echo.userData.radius = radius;
        echo.userData.baseRadius = radius;
        echo.userData.approaching = false;

        scene.add(echo);
        echoSpheres.push(echo);
        interactiveObjects.push(echo);
    }
}

// ==================== PHASE 4: ACCEPTANCE ====================
function createPhase4_Acceptance() {
    // Create frozen lake
    const lakeGeometry = new THREE.CircleGeometry(20, 64);
    const lakeMaterial = new THREE.MeshStandardMaterial({
        color: 0xb0e0e6,
        metalness: 0.9,
        roughness: 0.1,
        transparent: true,
        opacity: 0.8,
        emissive: 0x87ceeb,
        emissiveIntensity: 0.1
    });

    lakeGround = new THREE.Mesh(lakeGeometry, lakeMaterial);
    lakeGround.rotation.x = -Math.PI / 2;
    lakeGround.position.y = 0;
    lakeGround.receiveShadow = true;
    lakeGround.userData.meltProgress = 0;
    scene.add(lakeGround);

    // Create music box at center
    const boxGeometry = new THREE.BoxGeometry(0.8, 0.6, 0.8);
    const boxMaterial = new THREE.MeshStandardMaterial({
        color: 0x8b7355,
        metalness: 0.3,
        roughness: 0.7,
        emissive: 0xffd700,
        emissiveIntensity: 0.2
    });

    musicBox = new THREE.Mesh(boxGeometry, boxMaterial);
    musicBox.position.set(0, 0.3, 0);
    musicBox.castShadow = true;
    musicBox.userData.activated = false;
    scene.add(musicBox);
    interactiveObjects.push(musicBox);

    // Add a chair near the music box
    const chairGeometry = new THREE.BoxGeometry(1, 0.1, 1);
    const chairMaterial = new THREE.MeshStandardMaterial({
        color: 0x654321,
        roughness: 0.8
    });
    const chair = new THREE.Mesh(chairGeometry, chairMaterial);
    chair.position.set(2, 0.5, 0);
    scene.add(chair);
    corridorWalls.push(chair); // Store for cleanup
}

// ==================== PHASE 5: RELEASE ====================
function createPhase5_Release() {
    // Start dissolving effect
    startDissolution();

    // Show final message after a delay
    setTimeout(() => {
        showFinalMessage();
    }, 3000);
}

function startDissolution() {
    // Create many particles that float upward
    for (let i = 0; i < 200; i++) {
        const geometry = new THREE.SphereGeometry(0.05 + Math.random() * 0.1, 8, 8);
        const material = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.8
        });

        const particle = new THREE.Mesh(geometry, material);
        particle.position.x = (Math.random() - 0.5) * 20;
        particle.position.y = Math.random() * 5;
        particle.position.z = (Math.random() - 0.5) * 20;

        particle.userData.velocity = {
            x: (Math.random() - 0.5) * 0.02,
            y: 0.02 + Math.random() * 0.03,
            z: (Math.random() - 0.5) * 0.02
        };

        scene.add(particle);
        particles.push(particle);
    }

    // Expand player sphere
    const startScale = player.scale.x;
    const targetScale = 5;
    const duration = 4000;
    const startTime = Date.now();

    function expandPlayer() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const scale = startScale + (targetScale - startScale) * progress;

        player.scale.set(scale, scale, scale);
        player.material.opacity = 1 - progress * 0.7;

        if (progress < 1) {
            requestAnimationFrame(expandPlayer);
        }
    }
    expandPlayer();
}

function showFinalMessage() {
    // Create final message overlay
    const finalDiv = document.createElement('div');
    finalDiv.id = 'final-message';
    finalDiv.innerHTML = `
        <div class="final-text">"Memories don't fade. They transform."</div>
        <div class="final-text">"And so do you."</div>
    `;
    document.body.appendChild(finalDiv);

    setTimeout(() => {
        finalDiv.classList.add('visible');
    }, 100);
}

// ==================== AMBIENT EFFECTS ====================
function createAmbientFog() {
    // Create floating fog particles
    for (let i = 0; i < 50; i++) {
        const geometry = new THREE.SphereGeometry(0.3 + Math.random() * 0.5, 8, 8);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.05,
            fog: false
        });

        const fog = new THREE.Mesh(geometry, material);
        fog.position.x = (Math.random() - 0.5) * 50;
        fog.position.y = Math.random() * 10;
        fog.position.z = (Math.random() - 0.5) * 50;

        fog.userData.velocity = {
            x: (Math.random() - 0.5) * 0.01,
            y: (Math.random() - 0.5) * 0.005,
            z: (Math.random() - 0.5) * 0.01
        };

        scene.add(fog);
        fogParticles.push(fog);
    }
}

function updateAmbientFog() {
    fogParticles.forEach(fog => {
        fog.position.x += fog.userData.velocity.x;
        fog.position.y += fog.userData.velocity.y;
        fog.position.z += fog.userData.velocity.z;

        // Wrap around
        if (Math.abs(fog.position.x) > 25) fog.position.x *= -1;
        if (fog.position.y > 10 || fog.position.y < 0) fog.userData.velocity.y *= -1;
        if (Math.abs(fog.position.z) > 25) fog.position.z *= -1;
    });
}

// ==================== UI & MESSAGING ====================
function showPhaseMessage(phase) {
    const overlay = document.getElementById('message-overlay');
    const title = document.getElementById('phase-title');
    const subtitle = document.getElementById('phase-subtitle');
    const hint = document.getElementById('interaction-hint');

    // Reset classes
    overlay.classList.remove('visible', 'fade-out');

    // Set content
    title.textContent = phase.title;
    subtitle.textContent = phase.subtitle;
    hint.textContent = phase.hint;

    // Show with delay
    setTimeout(() => {
        overlay.classList.add('visible');
    }, 500);

    // Fade out after 6 seconds
    setTimeout(() => {
        overlay.classList.add('fade-out');
        setTimeout(() => {
            overlay.classList.remove('visible', 'fade-out');
        }, 1000);
    }, 6000);
}

function updateProgressIndicator() {
    const dots = document.querySelectorAll('.progress-dot');
    dots.forEach((dot, index) => {
        if (index < currentPhase) {
            dot.classList.add('completed');
            dot.classList.remove('active');
        } else if (index === currentPhase) {
            dot.classList.add('active');
            dot.classList.remove('completed');
        } else {
            dot.classList.remove('active', 'completed');
        }
    });
}

// ==================== INTERACTION SYSTEM ====================
function setupEventListeners() {
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('click', onMouseClick);
    window.addEventListener('resize', onWindowResize);

    // Create custom cursor
    const cursor = document.createElement('div');
    cursor.className = 'custom-cursor';
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });
}

function onMouseMove(event) {
    // Update mouse position
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    // Check if player is moving
    const dx = event.clientX - lastMousePos.x;
    const dy = event.clientY - lastMousePos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 2) {
        isMoving = true;
        clearTimeout(stillTimer);

        stillTimer = setTimeout(() => {
            isMoving = false;
            onPlayerStandingStill();
        }, 2000); // 2 seconds of no movement
    }

    lastMousePos.x = event.clientX;
    lastMousePos.y = event.clientY;

    // Move player based on mouse position
    const targetX = (mouse.x * 8);
    const targetZ = -(mouse.y * 8) + 5;

    player.position.x += (targetX - player.position.x) * 0.05;
    player.position.z += (targetZ - player.position.z) * 0.05;

    // Check for object proximity
    checkObjectProximity();
}

function onMouseClick(event) {
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactiveObjects);

    if (intersects.length > 0) {
        const object = intersects[0].object;
        handleObjectInteraction(object);
    }
}

function checkObjectProximity() {
    const cursorElement = document.querySelector('.custom-cursor');
    let nearObject = false;

    interactiveObjects.forEach(obj => {
        const distance = player.position.distanceTo(obj.position);

        if (distance < 2) {
            nearObject = true;
            // Make object glow
            if (obj.material.emissiveIntensity !== undefined) {
                obj.material.emissiveIntensity = 0.6;
            }
        } else {
            // Reset glow
            if (obj.material.emissiveIntensity !== undefined) {
                obj.material.emissiveIntensity = obj.userData.baseEmissive || 0.1;
            }
        }
    });

    if (nearObject) {
        cursorElement.classList.add('active');
    } else {
        cursorElement.classList.remove('active');
    }
}

function handleObjectInteraction(object) {
    // Phase 1: Photo fragments
    if (photoFragments.includes(object)) {
        if (!object.userData.touched) {
            object.material.color.setHex(object.userData.glowColor);
            object.material.emissiveIntensity = 0.5;
            object.userData.touched = true;
            object.userData.touchedCount++;

            // Fade back after a moment
            setTimeout(() => {
                animateColorTransition(object.material.color, object.userData.originalColor, 2000);
                object.material.emissiveIntensity = 0.1;
            }, 1500);

            // Check if enough fragments touched
            const touchedCount = photoFragments.filter(f => f.userData.touchedCount > 0).length;
            if (touchedCount >= photoFragments.length * 0.7) {
                setTimeout(() => advancePhase(), 2000);
            }
        }
    }

    // Phase 2: Doorway
    if (object === doorway && doorway.userData.revealed) {
        advancePhase();
    }

    // Phase 4: Music box
    if (object === musicBox && !musicBox.userData.activated) {
        musicBox.userData.activated = true;
        musicBox.material.emissiveIntensity = 0.8;

        // Create ripple effect on lake
        createLakeRipples();

        setTimeout(() => advancePhase(), 4000);
    }
}

function onPlayerStandingStill() {
    // Phase 2: Reveal doorway when standing still
    if (currentPhase === 1 && doorway && !doorway.userData.revealed) {
        doorway.userData.revealed = true;

        // Fade in the doorway
        const startTime = Date.now();
        const duration = 2000;

        function revealDoor() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            doorway.material.opacity = progress * 0.8;
            doorway.material.emissiveIntensity = progress * 0.5;

            if (progress < 1) {
                requestAnimationFrame(revealDoor);
            }
        }
        revealDoor();
    }

    // Phase 3: Echo approaches when still
    if (currentPhase === 2 && echoSpheres.length > 0) {
        // Find closest echo
        let closestEcho = null;
        let closestDistance = Infinity;

        echoSpheres.forEach(echo => {
            const distance = player.position.distanceTo(echo.position);
            if (distance < closestDistance && !echo.userData.approaching) {
                closestDistance = distance;
                closestEcho = echo;
            }
        });

        if (closestEcho) {
            closestEcho.userData.approaching = true;
            approachPlayer(closestEcho);
        }
    }
}

function approachPlayer(echo) {
    const startRadius = echo.userData.radius;
    const targetRadius = 3;
    const duration = 3000;
    const startTime = Date.now();

    function moveEcho() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);

        echo.userData.radius = startRadius + (targetRadius - startRadius) * progress;

        // Update position
        echo.position.x = Math.cos(echo.userData.angle) * echo.userData.radius;
        echo.position.z = Math.sin(echo.userData.angle) * echo.userData.radius;

        // Increase glow
        echo.material.emissiveIntensity = 0.5 + progress * 0.5;

        if (progress < 1) {
            requestAnimationFrame(moveEcho);
        } else {
            // Start circling
            circlePlayer(echo);
        }
    }
    moveEcho();
}

function circlePlayer(echo) {
    echo.userData.circling = true;
    echo.userData.circleAngle = echo.userData.angle;

    // Check if all echoes are circling
    const allCircling = echoSpheres.every(e => e.userData.circling || e.userData.approaching);
    if (allCircling) {
        setTimeout(() => advancePhase(), 3000);
    }
}

function createLakeRipples() {
    // Create expanding ripple particles
    for (let i = 0; i < 30; i++) {
        const geometry = new THREE.RingGeometry(0.1, 0.2, 16);
        const material = new THREE.MeshBasicMaterial({
            color: 0xb0e0e6,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });

        const ripple = new THREE.Mesh(geometry, material);
        ripple.rotation.x = -Math.PI / 2;
        ripple.position.y = 0.05;
        ripple.userData.scale = 0.1;
        ripple.userData.delay = i * 100;
        ripple.userData.startTime = Date.now();

        scene.add(ripple);
        particles.push(ripple);
    }
}

function advancePhase() {
    if (currentPhase < phases.length - 1) {
        startPhase(currentPhase + 1);
    }
}

// ==================== UPDATE & ANIMATION ====================
function updatePhaseSpecific() {
    // Phase 1: Float photo fragments
    if (currentPhase === 0) {
        photoFragments.forEach(fragment => {
            fragment.position.y += Math.sin(Date.now() * fragment.userData.floatSpeed + fragment.userData.floatOffset) * 0.01;
            fragment.rotation.y += 0.003;
        });
    }

    // Phase 2: Loop corridor effect
    if (currentPhase === 1) {
        // Make player loop back if they go too far
        if (player.position.z < -10 && !doorway.userData.revealed) {
            player.position.z = 5;
        }
    }

    // Phase 3: Echoes scatter when approached while moving
    if (currentPhase === 2 && isMoving) {
        echoSpheres.forEach(echo => {
            if (!echo.userData.circling) {
                const distance = player.position.distanceTo(echo.position);
                if (distance < 5) {
                    // Move away from player
                    echo.userData.radius = Math.min(echo.userData.baseRadius + 2, 20);
                } else {
                    // Return to base radius
                    echo.userData.radius += (echo.userData.baseRadius - echo.userData.radius) * 0.02;
                }

                // Update position
                echo.position.x = Math.cos(echo.userData.angle) * echo.userData.radius;
                echo.position.z = Math.sin(echo.userData.angle) * echo.userData.radius;
            } else {
                // Circle around player
                echo.userData.circleAngle += 0.01;
                echo.position.x = Math.cos(echo.userData.circleAngle) * echo.userData.radius;
                echo.position.z = Math.sin(echo.userData.circleAngle) * echo.userData.radius;
            }
        });
    }

    // Phase 4: Lake melting effect
    if (currentPhase === 3 && lakeGround) {
        const distanceFromCenter = new THREE.Vector2(player.position.x, player.position.z).length();
        if (distanceFromCenter < 18) {
            lakeGround.userData.meltProgress = Math.min(lakeGround.userData.meltProgress + 0.001, 1);
            lakeGround.material.opacity = 0.8 - lakeGround.userData.meltProgress * 0.3;
            lakeGround.material.emissiveIntensity = 0.1 + lakeGround.userData.meltProgress * 0.3;
        }
    }
}

function updateParticles() {
    particles.forEach((particle, index) => {
        if (particle.userData.velocity) {
            particle.position.x += particle.userData.velocity.x;
            particle.position.y += particle.userData.velocity.y;
            particle.position.z += particle.userData.velocity.z;

            if (particle.material.opacity !== undefined) {
                particle.material.opacity -= 0.003;
            }
        }

        // Lake ripples
        if (particle.userData.scale !== undefined) {
            const elapsed = Date.now() - particle.userData.startTime;
            if (elapsed > particle.userData.delay) {
                particle.userData.scale += 0.05;
                particle.scale.set(particle.userData.scale, particle.userData.scale, 1);
                particle.material.opacity = Math.max(0, 0.8 - particle.userData.scale * 0.05);
            }
        }

        // Remove if faded or too far
        if ((particle.material.opacity !== undefined && particle.material.opacity <= 0) ||
            particle.position.y > 50) {
            particle.geometry.dispose();
            particle.material.dispose();
            scene.remove(particle);
            particles.splice(index, 1);
        }
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);

    // Update phase-specific logic
    updatePhaseSpecific();

    // Update particles
    updateParticles();

    // Update ambient fog
    updateAmbientFog();

    // Subtle player pulse
    if (player.glow) {
        const pulse = Math.sin(Date.now() * 0.002) * 0.1 + 0.2;
        player.glow.material.opacity = pulse;
    }

    // Camera follow player smoothly
    const targetCameraX = player.position.x * 0.3;
    const targetCameraY = 2 + player.position.y * 0.2;
    const targetCameraZ = player.position.z + 10;

    camera.position.x += (targetCameraX - camera.position.x) * 0.05;
    camera.position.y += (targetCameraY - camera.position.y) * 0.05;
    camera.position.z += (targetCameraZ - camera.position.z) * 0.05;
    camera.lookAt(player.position);

    renderer.render(scene, camera);
}

// ==================== START ====================
init();
