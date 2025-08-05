// Three.js scene setup
let scene, camera, renderer, controls;
let cake, candles = [], balloons = [], confetti = [];
let isPlaying = false;
let currentColorScheme = 0;

// Audio/microphone setup for candle blowing
let audioContext;
let analyser;
let microphone;
let dataArray;
let isListeningForBlow = false;
let blowThreshold = 80; // Lowered threshold for better detection
let lastBlowTime = 0;
let candlesLit = 5;
let baselineVolume = 0;
let volumeHistory = [];
let isCalibrating = true;

// Color schemes for the birthday card - Barbie themed
const colorSchemes = [
    { primary: 0xff69b4, secondary: 0xff1493, accent: 0xda70d6 }, // Hot Pink
    { primary: 0xff1493, secondary: 0xda70d6, accent: 0x9370db }, // Deep Pink  
    { primary: 0xda70d6, secondary: 0x9370db, accent: 0x8a2be2 }, // Orchid
    { primary: 0x9370db, secondary: 0x8a2be2, accent: 0xff69b4 }  // Medium Slate Blue
];

// Initialize the scene
function init() {
    console.log('🎂 Starting birthday card initialization...');
    
    // Scene with black space background
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000); // Pure black space background
    console.log('✅ Scene created');

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);
    console.log('✅ Camera positioned');

    // Renderer
    const canvas = document.getElementById('three-canvas');
    if (!canvas) {
        console.error('❌ Canvas element not found!');
        return;
    }
    
    renderer = new THREE.WebGLRenderer({ 
        canvas: canvas,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    console.log('✅ Renderer created');

    // Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 20;
    controls.minDistance = 5;
    console.log('✅ Controls initialized');

    // Lighting
    setupLighting();
    console.log('✅ Lighting setup complete');

    // Create 3D objects
    createCake();
    console.log('✅ Cake created');
    createBalloons();
    console.log('✅ Balloons created');
    createFloatingHearts();
    console.log('✅ Hearts created');
    // Add sparkly stars for space background
    createSpaceStars();
    console.log('✅ Stars created');

    // Event listeners
    setupEventListeners();
    console.log('✅ Event listeners setup');

    // Hide loading screen early - before microphone setup
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
        loadingElement.classList.add('hidden');
        console.log('✅ Loading screen hidden');
    } else {
        console.error('❌ Loading element not found!');
    }

    // Start animation loop
    animate();
    console.log('✅ Animation loop started');

    // Setup microphone for candle blowing (auto-start) - after everything else is ready
    setupMicrophone();
    console.log('✅ Microphone setup initiated');
}

function setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Main directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Purple-Pink themed point lights for Barbie ambiance
    const pointLight1 = new THREE.PointLight(0xff69b4, 0.7, 50); // Hot pink
    pointLight1.position.set(-10, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xda70d6, 0.7, 50); // Orchid
    pointLight2.position.set(10, 5, -5);
    scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0x9370db, 0.5, 50); // Medium slate blue
    pointLight3.position.set(0, 10, 0);
    scene.add(pointLight3);
}

function createCake() {
    const cakeGroup = new THREE.Group();

    // Cake base - MUCH BIGGER!
    const cakeGeometry = new THREE.CylinderGeometry(3.5, 3.5, 2.5, 32); // Made almost 2x bigger!
    const cakeMaterial = new THREE.MeshLambertMaterial({ color: 0xd63031 });
    const cakeBase = new THREE.Mesh(cakeGeometry, cakeMaterial);
    cakeBase.position.y = 1.25; // Adjusted for bigger cake
    cakeBase.castShadow = true;
    cakeGroup.add(cakeBase);

    // Cake top layer - BIGGER!
    const topGeometry = new THREE.CylinderGeometry(2.5, 2.5, 1.5, 32); // Made bigger
    const topMaterial = new THREE.MeshLambertMaterial({ color: 0xe17055 });
    const cakeTop = new THREE.Mesh(topGeometry, topMaterial);
    cakeTop.position.y = 3.25; // Adjusted for bigger layers
    cakeTop.castShadow = true;
    cakeGroup.add(cakeTop);

    // Pink and Purple Frosting decoration - MORE FROSTING!
    const frostingColors = [0xff69b4, 0xff1493, 0xda70d6, 0x9370db]; // Pink and purple only!
    for (let i = 0; i < 16; i++) { // Double the frosting decorations!
        const angle = (i / 16) * Math.PI * 2;
        const frostingGeometry = new THREE.SphereGeometry(0.15, 8, 8); // Made frosting bigger too
        const frostingColor = frostingColors[i % frostingColors.length];
        const frostingMaterial = new THREE.MeshLambertMaterial({ color: frostingColor });
        const frosting = new THREE.Mesh(frostingGeometry, frostingMaterial);
        frosting.position.set(
            Math.cos(angle) * 3.2, // Adjusted for bigger cake
            2.5, // Adjusted height
            Math.sin(angle) * 3.2
        );
        cakeGroup.add(frosting);
    }

    // Add extra frosting layer on top tier
    for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const frostingGeometry = new THREE.SphereGeometry(0.12, 8, 8);
        const frostingColor = frostingColors[i % frostingColors.length];
        const frostingMaterial = new THREE.MeshLambertMaterial({ color: frostingColor });
        const frosting = new THREE.Mesh(frostingGeometry, frostingMaterial);
        frosting.position.set(
            Math.cos(angle) * 2.2, // Top tier frosting
            4, // Higher up
            Math.sin(angle) * 2.2
        );
        cakeGroup.add(frosting);
    }

    // Candles
    createCandles(cakeGroup);

    // Ground platform - BIGGER!
    const platformGeometry = new THREE.CylinderGeometry(6, 6, 0.3, 32); // Much bigger platform
    const platformMaterial = new THREE.MeshLambertMaterial({ color: 0x74b9ff });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = -0.15; // Adjusted for thicker platform
    platform.receiveShadow = true;
    cakeGroup.add(platform);

    cake = cakeGroup;
    scene.add(cake);
}

function createCandles(cakeGroup) {
    const candlePositions = [
        { x: 0, z: 0 }, // Center candle
        { x: 1.2, z: 0 }, // Adjusted for bigger cake
        { x: -1.2, z: 0 },
        { x: 0, z: 1.2 },
        { x: 0, z: -1.2 }
    ];

    candlePositions.forEach((pos, index) => {
        // Candle stick - made taller for bigger cake
        const candleGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.8, 8); // Bigger and taller candles
        const candleMaterial = new THREE.MeshLambertMaterial({ color: 0xffeaa7 });
        const candle = new THREE.Mesh(candleGeometry, candleMaterial);
        candle.position.set(pos.x, 4.4, pos.z); // Adjusted height for bigger cake
        cakeGroup.add(candle);

        // Flame - HUGE SIZE!
        const flameGeometry = new THREE.SphereGeometry(0.4, 8, 8); // Made 5x bigger!
        const flameMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xff7675,
            transparent: true,
            opacity: 0.9
        });
        const flame = new THREE.Mesh(flameGeometry, flameMaterial);
        flame.position.set(pos.x, 5.2, pos.z); // Raised higher for taller candles
        flame.userData = { 
            isLit: true, 
            originalScale: flame.scale.clone(),
            originalPosition: flame.position.clone()
        };
        candles.push(flame);
        cakeGroup.add(flame);
    });
}

function createBalloons() {
    // Purple-Pink Barbie themed balloon colors only
    const balloonColors = [0xff69b4, 0xff1493, 0xda70d6, 0x9370db, 0x8a2be2];
    
    for (let i = 0; i < 10; i++) {
        const balloonGroup = new THREE.Group();
        
        // Balloon - MUCH BIGGER!
        const balloonGeometry = new THREE.SphereGeometry(1.2, 16, 16); // Made more than 2x bigger!
        const balloonMaterial = new THREE.MeshLambertMaterial({ 
            color: balloonColors[i % balloonColors.length] 
        });
        const balloon = new THREE.Mesh(balloonGeometry, balloonMaterial);
        balloon.position.y = 1.2; // Adjusted for bigger balloon
        balloonGroup.add(balloon);

        // String - Silver and visible
        const stringGeometry = new THREE.CylinderGeometry(0.02, 0.02, 3, 4);
        const stringMaterial = new THREE.MeshLambertMaterial({ // Use Lambert for a bit of sheen
            color: 0xC0C0C0,      // Silver color
            transparent: true,
            opacity: 0.75         // Make it mostly opaque
        });
        const string = new THREE.Mesh(stringGeometry, stringMaterial);
        string.position.y = -0.3;
        string.visible = true; // Make it visible
        balloonGroup.add(string);

        // Position balloons around the scene
        const angle = (i / 10) * Math.PI * 2;
        const radius = 8 + Math.random() * 4;
        balloonGroup.position.set(
            Math.cos(angle) * radius,
            4 + Math.random() * 3, // Raised higher for bigger balloons
            Math.sin(angle) * radius
        );

        balloons.push(balloonGroup);
        scene.add(balloonGroup);
    }
}

function createFloatingHearts() {
    for (let i = 0; i < 20; i++) {
        const heartShape = new THREE.Shape();
        const x = 0, y = 0;
        heartShape.moveTo(x + 5, y + 5);
        heartShape.bezierCurveTo(x + 5, y + 5, x + 4, y, x, y);
        heartShape.bezierCurveTo(x - 6, y, x - 6, y + 3.5, x - 6, y + 3.5);
        heartShape.bezierCurveTo(x - 6, y + 5.5, x - 4, y + 7.7, x, y + 10);
        heartShape.bezierCurveTo(x + 4, y + 7.7, x + 6, y + 5.5, x + 6, y + 3.5);
        heartShape.bezierCurveTo(x + 6, y + 3.5, x + 6, y, x, y);

        const extrudeSettings = { depth: 0.5, bevelEnabled: false };
        const heartGeometry = new THREE.ExtrudeGeometry(heartShape, extrudeSettings);
        const heartMaterial = new THREE.MeshLambertMaterial({ color: 0xff7675 });
        const heart = new THREE.Mesh(heartGeometry, heartMaterial);

        heart.scale.set(0.02, 0.02, 0.02);
        heart.position.set(
            (Math.random() - 0.5) * 30,
            Math.random() * 10 + 5,
            (Math.random() - 0.5) * 30
        );
        heart.rotation.z = Math.random() * Math.PI * 2;
        heart.userData = { 
            velocity: new THREE.Vector3(
                (Math.random() - 0.5) * 0.02,
                Math.random() * 0.01 + 0.005,
                (Math.random() - 0.5) * 0.02
            ),
            rotationSpeed: (Math.random() - 0.5) * 0.02
        };

        scene.add(heart);
        confetti.push(heart);
    }
}

// Background particles function removed to showcase confetti and fireworks better
/*
function createParticles() {
    const particleCount = 1000;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 100;
        positions[i + 1] = Math.random() * 50;
        positions[i + 2] = (Math.random() - 0.5) * 100;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.1,
        transparent: true,
        opacity: 0.6
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
}
*/

function setupEventListeners() {
    // Confetti button
    document.getElementById('confetti-btn').addEventListener('click', createConfettiExplosion);

    // Window resize
    window.addEventListener('resize', onWindowResize, false);
}

function createConfettiExplosion() {
    // Add screen flash effect for fireworks
    document.body.classList.add('fireworks-active');
    setTimeout(() => {
        document.body.classList.remove('fireworks-active');
    }, 500);
    
    // Create CSS confetti explosion
    for (let i = 0; i < 100; i++) {
        const confettiElement = document.createElement('div');
        confettiElement.className = 'confetti';
        confettiElement.style.left = Math.random() * window.innerWidth + 'px';
        confettiElement.style.animationDelay = Math.random() * 2 + 's';
        
        // Random confetti colors - Barbie themed
        const colors = ['#ff69b4', '#ff1493', '#da70d6', '#9370db', '#ffd700', '#ff6347', '#32cd32', '#00bfff'];
        confettiElement.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        document.body.appendChild(confettiElement);

        setTimeout(() => {
            confettiElement.remove();
        }, 5000);
    }
    
    // Create 3D fireworks explosions
    createFireworks();
    
    // Create 3D confetti particles
    create3DConfetti();
}

function createFireworks() {
    // Create multiple firework explosions at random positions
    for (let f = 0; f < 5; f++) {
        setTimeout(() => {
            const fireworkGroup = new THREE.Group();
            
            // Random position in the sky
            const position = new THREE.Vector3(
                (Math.random() - 0.5) * 20,
                8 + Math.random() * 5,
                (Math.random() - 0.5) * 20
            );
            fireworkGroup.position.copy(position);
            
            // Create firework particles
            const particleCount = 50;
            const particles = [];
            const colors = [0xff69b4, 0xff1493, 0xda70d6, 0x9370db, 0xffd700, 0xff6347, 0x32cd32, 0x00bfff];
            
            for (let i = 0; i < particleCount; i++) {
                const particleGeometry = new THREE.SphereGeometry(0.05, 4, 4);
                const particleMaterial = new THREE.MeshBasicMaterial({ 
                    color: colors[Math.floor(Math.random() * colors.length)],
                    transparent: true,
                    opacity: 1
                });
                const particle = new THREE.Mesh(particleGeometry, particleMaterial);
                
                // Random explosion direction
                const angle = Math.random() * Math.PI * 2;
                const elevation = Math.random() * Math.PI;
                const speed = 0.1 + Math.random() * 0.15;
                
                particle.userData = {
                    velocity: new THREE.Vector3(
                        Math.sin(elevation) * Math.cos(angle) * speed,
                        Math.cos(elevation) * speed,
                        Math.sin(elevation) * Math.sin(angle) * speed
                    ),
                    life: 1.0,
                    decay: 0.015 + Math.random() * 0.01
                };
                
                particles.push(particle);
                fireworkGroup.add(particle);
            }
            
            scene.add(fireworkGroup);
            
            // Animate firework particles
            const animateFirework = () => {
                let aliveParticles = 0;
                
                particles.forEach(particle => {
                    if (particle.userData.life > 0) {
                        // Update position
                        particle.position.add(particle.userData.velocity);
                        
                        // Apply gravity
                        particle.userData.velocity.y -= 0.003;
                        
                        // Fade out
                        particle.userData.life -= particle.userData.decay;
                        particle.material.opacity = particle.userData.life;
                        
                        // Scale down
                        const scale = particle.userData.life;
                        particle.scale.setScalar(scale);
                        
                        if (particle.userData.life > 0) {
                            aliveParticles++;
                        }
                    }
                });
                
                if (aliveParticles > 0) {
                    requestAnimationFrame(animateFirework);
                } else {
                    scene.remove(fireworkGroup);
                }
            };
            
            animateFirework();
        }, f * 500); // Stagger firework launches
    }
}

function create3DConfetti() {
    // Create 3D confetti pieces that fall from the sky
    const confettiShapes = ['circle', 'square', 'triangle', 'heart', 'star'];
    const colors = [0xff69b4, 0xff1493, 0xda70d6, 0x9370db, 0xffd700, 0xff6347, 0x32cd32, 0x00bfff];
    
    for (let i = 0; i < 80; i++) {
        setTimeout(() => {
            const shape = confettiShapes[Math.floor(Math.random() * confettiShapes.length)];
            let geometry;
            
            switch(shape) {
                case 'circle':
                    geometry = new THREE.SphereGeometry(0.1, 8, 8);
                    break;
                case 'square':
                    geometry = new THREE.BoxGeometry(0.15, 0.15, 0.05);
                    break;
                case 'triangle':
                    geometry = new THREE.ConeGeometry(0.1, 0.2, 3);
                    break;
                case 'heart':
                    // Create a simple heart shape using spheres
                    geometry = new THREE.SphereGeometry(0.08, 8, 8);
                    break;
                case 'star':
                    geometry = new THREE.CylinderGeometry(0, 0.12, 0.05, 5);
                    break;
                default:
                    geometry = new THREE.SphereGeometry(0.1, 8, 8);
            }
            
            const material = new THREE.MeshBasicMaterial({ 
                color: colors[Math.floor(Math.random() * colors.length)],
                transparent: true,
                opacity: 1
            });
            
            const confettiPiece = new THREE.Mesh(geometry, material);
            
            // Random starting position above the scene
            confettiPiece.position.set(
                (Math.random() - 0.5) * 30,
                15 + Math.random() * 5,
                (Math.random() - 0.5) * 30
            );
            
            // Random rotation
            confettiPiece.rotation.set(
                Math.random() * Math.PI * 2,
                Math.random() * Math.PI * 2,
                Math.random() * Math.PI * 2
            );
            
            confettiPiece.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.05,
                    -0.1 - Math.random() * 0.05,
                    (Math.random() - 0.5) * 0.05
                ),
                rotationSpeed: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.1,
                    (Math.random() - 0.5) * 0.1,
                    (Math.random() - 0.5) * 0.1
                ),
                life: 1.0,
                maxLife: 3 + Math.random() * 2
            };
            
            scene.add(confettiPiece);
            
            // Animate the confetti piece
            const animateConfetti = () => {
                if (confettiPiece.userData.life > 0) {
                    // Update position
                    confettiPiece.position.add(confettiPiece.userData.velocity);
                    
                    // Update rotation
                    confettiPiece.rotation.x += confettiPiece.userData.rotationSpeed.x;
                    confettiPiece.rotation.y += confettiPiece.userData.rotationSpeed.y;
                    confettiPiece.rotation.z += confettiPiece.userData.rotationSpeed.z;
                    
                    // Fade out over time
                    confettiPiece.userData.life -= 1 / (confettiPiece.userData.maxLife * 60); // 60 FPS
                    confettiPiece.material.opacity = confettiPiece.userData.life;
                    
                    // Remove if fallen too far or faded out
                    if (confettiPiece.position.y < -10 || confettiPiece.userData.life <= 0) {
                        scene.remove(confettiPiece);
                    } else {
                        requestAnimationFrame(animateConfetti);
                    }
                }
            };
            
            animateConfetti();
        }, i * 50); // Stagger confetti creation
    }
}

// Space stars function for starry background
function createSpaceStars() {
    const starCount = 1000; // Fewer stars for a sparse effect
    const starGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);

    // White and silver star colors for a classic starry night
    const starColors = [
        { r: 1.0, g: 1.0, b: 1.0 },   // White
        { r: 0.75, g: 0.75, b: 0.75 } // Silver
    ];

    for (let i = 0; i < starCount; i++) {
        // Random positions in a large sphere around the scene
        const radius = 100 + Math.random() * 200;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.cos(phi);
        positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

        // Random star colors
        const colorIndex = Math.floor(Math.random() * starColors.length);
        colors[i * 3] = starColors[colorIndex].r;
        colors[i * 3 + 1] = starColors[colorIndex].g;
        colors[i * 3 + 2] = starColors[colorIndex].b;

        // Random star sizes
        sizes[i] = Math.random() * 3 + 1;
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    starGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const starMaterial = new THREE.PointsMaterial({
        size: 2,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending // Makes stars glow
    });

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
    
    // Store for animation
    scene.userData.stars = stars;
}

function blowOutCandles() {
    candles.forEach((candle, index) => {
        setTimeout(() => {
            if (candle.userData.isLit) {
                // Animate flame going out
                const tween = { scale: 1, opacity: 0.8 };
                const animate = () => {
                    tween.scale *= 0.95;
                    tween.opacity *= 0.9;
                    candle.scale.setScalar(tween.scale);
                    candle.material.opacity = tween.opacity;
                    
                    if (tween.scale > 0.1) {
                        requestAnimationFrame(animate);
                    } else {
                        candle.visible = false;
                        candle.userData.isLit = false;
                        candlesLit--;
                        
                        // Celebrate when all candles are blown out
                        if (candlesLit === 0) {
                            setTimeout(() => {
                                createConfettiExplosion();
                                showBlowMessage("✨ Fabulous! All candles out! Make a glamorous wish! ✨");
                            }, 500);
                        }
                    }
                };
                animate();
            } else {
                // Relight the candle
                candle.visible = true;
                candle.scale.copy(candle.userData.originalScale);
                candle.material.opacity = 0.8;
                candle.userData.isLit = true;
                candlesLit++;
            }
        }, index * 200);
    });
}

// New microphone-based functions
async function setupMicrophone() {
    try {
        console.log("Requesting microphone permission...");
        
        // Request microphone permission with timeout
        const stream = await Promise.race([
            navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: false,
                    autoGainControl: false,
                    noiseSuppression: false,
                    sampleRate: 44100
                }
            }),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Microphone request timeout')), 10000)
            )
        ]);
        
        // Create audio context
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);
        
        // Configure analyser for better breath detection
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.1;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
        
        // Connect microphone to analyser
        microphone.connect(analyser);
        
        console.log("Microphone setup successful!");
        
        // Start baseline calibration and auto-start listening
        calibrateBaseline();
        
    } catch (error) {
        console.error("Microphone setup failed:", error);
        showBlowMessage("💄 Microphone not available - you can still enjoy the party! 💄");
        
        // Continue without microphone - show instructions for manual mode
        setTimeout(() => {
            showBlowMessage("✨ Click 'Sparkle Party' for fireworks! ✨");
        }, 3000);
    }
}

function calibrateBaseline() {
    if (!analyser) return;
    
    // Collect baseline audio data for 2 seconds
    const calibrationTime = 2000;
    const startTime = Date.now();
    const calibrationSamples = [];
    
    const calibrate = () => {
        if (Date.now() - startTime < calibrationTime) {
            analyser.getByteFrequencyData(dataArray);
            
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i];
            }
            calibrationSamples.push(sum / dataArray.length);
            
            requestAnimationFrame(calibrate);
        } else {
            // Calculate baseline
            baselineVolume = calibrationSamples.reduce((a, b) => a + b, 0) / calibrationSamples.length;
            blowThreshold = baselineVolume + 30; // Dynamic threshold
            isCalibrating = false;
            
            // Auto-start blow detection
            isListeningForBlow = true;
            relightAllCandles();
            showVolumeIndicator();
            monitorBlowing();
            
            console.log("Calibration complete. Auto-started blow detection. Baseline:", baselineVolume, "Threshold:", blowThreshold);
            showBlowMessage("💨 BLOW DETECTION ACTIVE! BLOW TO EXTINGUISH CANDLES!");
        }
    };
    
    showBlowMessage("💄 Calibrating mic... Stay quiet for 2 seconds, gorgeous! 💄");
    calibrate();
}

function blowOutNextCandle() {
    // Find the first lit candle and blow it out
    for (let i = 0; i < candles.length; i++) {
        const candle = candles[i];
        if (candle.userData.isLit) {
            // Animate flame going out with wind effect
            const tween = { scale: 1, opacity: 0.8 };
            const animate = () => {
                tween.scale *= 0.9;
                tween.opacity *= 0.85;
                candle.scale.setScalar(tween.scale);
                candle.material.opacity = tween.opacity;
                
                // Add slight movement to simulate wind
                candle.position.x += (Math.random() - 0.5) * 0.01;
                
                if (tween.scale > 0.1) {
                    requestAnimationFrame(animate);
                } else {
                    candle.visible = false;
                    candle.userData.isLit = false;
                    candlesLit--;
                    
                    // Reset position
                    candle.position.x = candle.userData.originalPosition.x;
                    
                    // Show encouragement
                    showBlowMessage(`💖 Gorgeous! ${5 - candlesLit}/5 candles out! 💖`);
                    
                    // Celebrate when all candles are blown out
                    if (candlesLit === 0) {
                        setTimeout(() => {
                            createConfettiExplosion();
                            showBlowMessage("✨ Fabulous! All candles out! Make a glamorous wish! ✨");
                            
                            // Relight candles after celebration for continuous play
                            setTimeout(() => {
                                relightAllCandles();
                                showBlowMessage("🕯️ Candles relit! Keep the party going, doll! 💕");
                            }, 5000);
                        }, 500);
                    }
                }
            };
            animate();
            break; // Only blow out one candle per breath
        }
    }
}

function relightAllCandles() {
    candles.forEach(candle => {
        candle.visible = true;
        candle.scale.copy(candle.userData.originalScale);
        candle.material.opacity = 0.8;
        candle.userData.isLit = true;
    });
    candlesLit = 5;
}

function monitorBlowing() {
    if (!isListeningForBlow || !analyser || isCalibrating) {
        if (isListeningForBlow && !isCalibrating) {
            requestAnimationFrame(monitorBlowing);
        }
        return;
    }
    
    // Get audio data
    analyser.getByteFrequencyData(dataArray);
    
    // Calculate RMS (Root Mean Square) for better volume detection
    let sum = 0;
    for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i] * dataArray[i];
    }
    const rms = Math.sqrt(sum / dataArray.length);
    
    // Also check for sudden spikes in specific frequency ranges (breath sounds)
    let lowFreqSum = 0;
    let midFreqSum = 0;
    const lowEnd = Math.floor(dataArray.length * 0.1);   // 0-10% of frequencies
    const midEnd = Math.floor(dataArray.length * 0.3);   // 10-30% of frequencies
    
    for (let i = 0; i < lowEnd; i++) {
        lowFreqSum += dataArray[i];
    }
    for (let i = lowEnd; i < midEnd; i++) {
        midFreqSum += dataArray[i];
    }
    
    const lowFreqAvg = lowFreqSum / lowEnd;
    const midFreqAvg = midFreqSum / (midEnd - lowEnd);
    const totalAvg = (lowFreqSum + midFreqSum) / midEnd;
    
    // Update volume indicator
    updateVolumeIndicator(totalAvg);
    
    // Keep a rolling history for spike detection
    volumeHistory.push(totalAvg);
    if (volumeHistory.length > 10) {
        volumeHistory.shift();
    }
    
    // Calculate moving average
    const movingAvg = volumeHistory.reduce((a, b) => a + b, 0) / volumeHistory.length;
    
    // Detect blow: significant spike above baseline and moving average
    const currentTime = Date.now();
    const isSpike = totalAvg > (baselineVolume + 25) && totalAvg > (movingAvg * 1.5);
    const hasBlowPattern = lowFreqAvg > 30 || midFreqAvg > 40; // Breath typically in these ranges
    
    // Debug output (remove in production)
    if (currentTime % 100 < 16) { // Log every ~100ms
        console.log(`Volume: ${totalAvg.toFixed(1)}, Baseline: ${baselineVolume.toFixed(1)}, Threshold: ${blowThreshold.toFixed(1)}, Low: ${lowFreqAvg.toFixed(1)}, Mid: ${midFreqAvg.toFixed(1)}`);
    }
    
    // Trigger blow detection
    if ((isSpike || hasBlowPattern) && currentTime - lastBlowTime > 800) {
        console.log("🌬️ BLOW DETECTED!", {
            totalAvg: totalAvg.toFixed(1),
            baseline: baselineVolume.toFixed(1),
            lowFreq: lowFreqAvg.toFixed(1),
            midFreq: midFreqAvg.toFixed(1),
            isSpike,
            hasBlowPattern
        });
        
        lastBlowTime = currentTime;
        blowOutNextCandle();
        
        // Brief pause after detection
        setTimeout(() => {
            if (isListeningForBlow) {
                requestAnimationFrame(monitorBlowing);
            }
        }, 300);
        return;
    }
    
    // Continue monitoring
    if (isListeningForBlow) {
        requestAnimationFrame(monitorBlowing);
    }
}

function showBlowMessage(message) {
    // Create or update a message element
    let messageEl = document.getElementById('blow-message');
    if (!messageEl) {
        messageEl = document.createElement('div');
        messageEl.id = 'blow-message';
        messageEl.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            font-size: 1.2rem;
            text-align: center;
            z-index: 200;
            backdrop-filter: blur(10px);
            border: 2px solid rgba(255, 255, 255, 0.3);
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        document.getElementById('ui-overlay').appendChild(messageEl);
    }
    
    messageEl.textContent = message;
    messageEl.style.opacity = '1';
    
    // Hide after 3 seconds
    setTimeout(() => {
        if (messageEl) {
            messageEl.style.opacity = '0';
        }
    }, 3000);
}

function showVolumeIndicator() {
    let indicator = document.getElementById('volume-indicator');
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'volume-indicator';
        indicator.innerHTML = `
            <div style="color: white; font-size: 0.9rem; margin-bottom: 0.5rem;">🎤 Microphone Level:</div>
            <div id="volume-bar" style="
                width: 200px;
                height: 10px;
                background: rgba(255, 255, 255, 0.2);
                border-radius: 5px;
                overflow: hidden;
                border: 1px solid rgba(255, 255, 255, 0.3);
            ">
                <div id="volume-fill" style="
                    height: 100%;
                    width: 0%;
                    background: linear-gradient(90deg, #4ade80, #fbbf24, #ef4444);
                    transition: width 0.1s ease;
                "></div>
            </div>
            <div style="color: rgba(255, 255, 255, 0.7); font-size: 0.8rem; margin-top: 0.3rem;">Blow to see the level spike!</div>
        `;
        indicator.style.cssText = `
            position: absolute;
            top: 20%;
            right: 2rem;
            background: rgba(0, 0, 0, 0.7);
            padding: 1rem;
            border-radius: 10px;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.3);
            z-index: 150;
            pointer-events: none;
        `;
        document.getElementById('ui-overlay').appendChild(indicator);
    }
    indicator.style.display = 'block';
}

function hideVolumeIndicator() {
    const indicator = document.getElementById('volume-indicator');
    if (indicator) {
        indicator.style.display = 'none';
    }
}

function updateVolumeIndicator(volume) {
    const fill = document.getElementById('volume-fill');
    if (fill) {
        const percentage = Math.min(100, (volume / 150) * 100); // Scale to 0-100%
        fill.style.width = percentage + '%';
    }
}

function animate() {
    requestAnimationFrame(animate);

    // Update controls
    controls.update();

    // Animate cake rotation
    if (cake) {
        cake.rotation.y += 0.005;
    }

    // Animate balloons floating
    balloons.forEach((balloon, index) => {
        balloon.position.y += Math.sin(Date.now() * 0.001 + index) * 0.01;
        balloon.rotation.y += 0.002;
    });

    // Animate candle flames - HUGE DRAMATIC FLAMES!
    candles.forEach((candle, index) => {
        if (candle.userData.isLit) {
            // Much more dramatic scaling and flickering
            candle.scale.y = 1 + Math.sin(Date.now() * 0.008 + index) * 0.3;
            candle.scale.x = 1 + Math.sin(Date.now() * 0.012 + index) * 0.2;
            candle.scale.z = 1 + Math.sin(Date.now() * 0.01 + index) * 0.2;
            
            // More intense color changes - orange to red to yellow
            const hue = 0.05 + Math.sin(Date.now() * 0.015 + index) * 0.03;
            const lightness = 0.6 + Math.sin(Date.now() * 0.02) * 0.2;
            candle.material.color.setHSL(hue, 1, lightness);
        }
    });

    // Animate floating hearts
    confetti.forEach(heart => {
        heart.position.add(heart.userData.velocity);
        heart.rotation.z += heart.userData.rotationSpeed;

        // Reset position if too far
        if (heart.position.y > 20) {
            heart.position.y = -5;
            heart.position.x = (Math.random() - 0.5) * 30;
            heart.position.z = (Math.random() - 0.5) * 30;
        }
    });

    // Animate twinkling stars
    if (scene.userData.stars) {
        scene.userData.stars.rotation.y += 0.0005;
        scene.userData.stars.rotation.x += 0.0002;
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Initialize the scene when the DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎉 DOM Content Loaded - Starting birthday card!');
    
    // Check if Three.js is loaded
    if (typeof THREE === 'undefined') {
        console.error('❌ Three.js not loaded!');
        return;
    }
    console.log('✅ Three.js is available');
    
    // Check if OrbitControls is loaded
    if (typeof THREE.OrbitControls === 'undefined') {
        console.error('❌ OrbitControls not loaded!');
        return;
    }
    console.log('✅ OrbitControls is available');
    
    init();
});

// Add additional safety for when window loads
window.addEventListener('load', function() {
    console.log('🎈 Window fully loaded');
});
