// Scene setup
let scene, camera, renderer, character, particles = [];
let isDragging = false;
let currentEmotion = 'neutral';
let dragPlane, raycaster, mouse;

// Initialize the scene
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 8;
    camera.position.y = 2;

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.getElementById('scene-container').appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Add some soft lights for better character lighting
    const light1 = new THREE.PointLight(0xffc0cb, 0.5);
    light1.position.set(-5, 5, 5);
    scene.add(light1);

    const light2 = new THREE.PointLight(0x87CEEB, 0.5);
    light2.position.set(5, 5, -5);
    scene.add(light2);

    // Create ground
    const groundGeometry = new THREE.CircleGeometry(15, 32);
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x90EE90,
        roughness: 0.8
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Create character
    createCharacter();

    // Setup raycaster for drag and drop
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

    // Event listeners
    setupEventListeners();

    // Add floating animation to character
    animateFloat();

    // Start animation loop
    animate();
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
    const container = document.getElementById('scene-container');

    container.addEventListener('mousedown', onMouseDown);
    container.addEventListener('mousemove', onMouseMove);
    container.addEventListener('mouseup', onMouseUp);

    // Touch events for mobile
    container.addEventListener('touchstart', onTouchStart);
    container.addEventListener('touchmove', onTouchMove);
    container.addEventListener('touchend', onTouchEnd);

    // Icon zone events
    const iconZones = document.querySelectorAll('.icon-zone');
    iconZones.forEach(zone => {
        zone.addEventListener('mouseenter', () => {
            if (isDragging) {
                zone.classList.add('hover');
            }
        });
        zone.addEventListener('mouseleave', () => {
            zone.classList.remove('hover');
        });
    });

    window.addEventListener('resize', onWindowResize);
}

// Mouse events
function onMouseDown(event) {
    event.preventDefault();

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(character, true);

    if (intersects.length > 0) {
        isDragging = true;
        document.getElementById('scene-container').classList.add('dragging');
    }
}

function onMouseMove(event) {
    event.preventDefault();

    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    if (isDragging) {
        raycaster.setFromCamera(mouse, camera);
        const intersection = new THREE.Vector3();
        raycaster.ray.intersectPlane(dragPlane, intersection);

        character.position.x = intersection.x;
        character.position.y = intersection.y;

        checkIconProximity(event.clientX, event.clientY);
    }
}

function onMouseUp(event) {
    if (isDragging) {
        isDragging = false;
        document.getElementById('scene-container').classList.remove('dragging');

        const emotion = checkDropZone(event.clientX, event.clientY);
        if (emotion) {
            setEmotion(emotion);
        } else {
            resetPosition();
        }
    }
}

// Touch events
function onTouchStart(event) {
    if (event.touches.length === 1) {
        event.preventDefault();
        const touch = event.touches[0];
        onMouseDown({ clientX: touch.clientX, clientY: touch.clientY, preventDefault: () => {} });
    }
}

function onTouchMove(event) {
    if (event.touches.length === 1) {
        event.preventDefault();
        const touch = event.touches[0];
        onMouseMove({ clientX: touch.clientX, clientY: touch.clientY, preventDefault: () => {} });
    }
}

function onTouchEnd(event) {
    if (event.changedTouches.length === 1) {
        event.preventDefault();
        const touch = event.changedTouches[0];
        onMouseUp({ clientX: touch.clientX, clientY: touch.clientY, preventDefault: () => {} });
    }
}

// Check if mouse is over an icon zone
function checkIconProximity(x, y) {
    const iconZones = document.querySelectorAll('.icon-zone');
    iconZones.forEach(zone => {
        const rect = zone.getBoundingClientRect();
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
            zone.classList.add('hover');
        } else {
            zone.classList.remove('hover');
        }
    });
}

// Check if character was dropped on an icon zone
function checkDropZone(x, y) {
    const iconZones = document.querySelectorAll('.icon-zone');
    for (let zone of iconZones) {
        const rect = zone.getBoundingClientRect();
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
            zone.classList.remove('hover');
            return zone.dataset.emotion;
        }
    }
    return null;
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

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    updateParticles();
    renderer.render(scene, camera);
}

// Start the application
init();
