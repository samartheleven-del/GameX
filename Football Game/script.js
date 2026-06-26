/* ==========================================================================
   AI PENALTY SHOOTOUT - GAME ENGINE
   Features: MediaPipe Hands tracking, Canvas background keyer, Sound Synth
   ========================================================================= */

// --- 1. Sound Synthesizer Class (Web Audio API) ---
class SoundSynth {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setMute(muteState) {
        this.isMuted = muteState;
    }

    // Play low frequency kick sound
    playKick() {
        if (this.isMuted || !this.ctx) return;
        this.init();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        // Low thump sound
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.2);

        gain.gain.setValueAtTime(0.8, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

        // Noise overlay for impact crunch
        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.setValueAtTime(200, this.ctx.currentTime);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        noiseGain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);

        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
        noise.start();
        noise.stop(this.ctx.currentTime + 0.05);
    }

    // Play high impact glove save slap
    playSave() {
        if (this.isMuted || !this.ctx) return;
        this.init();

        const bufferSize = this.ctx.sampleRate * 0.12;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        // Bandpass filter to simulate glove slap
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(700, this.ctx.currentTime);
        filter.Q.setValueAtTime(3.0, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.7, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start();
        noise.stop(this.ctx.currentTime + 0.12);
    }

    // Play Goal whistle and trigger crowd cheer
    playGoal() {
        if (this.isMuted || !this.ctx) return;
        this.init();

        // 1. Dual whistle tones
        const whistleOsc1 = this.ctx.createOscillator();
        const whistleOsc2 = this.ctx.createOscillator();
        const whistleGain = this.ctx.createGain();

        whistleOsc1.type = 'sine';
        whistleOsc1.frequency.setValueAtTime(1800, this.ctx.currentTime);
        whistleOsc2.type = 'sine';
        whistleOsc2.frequency.setValueAtTime(1820, this.ctx.currentTime);

        whistleGain.gain.setValueAtTime(0.25, this.ctx.currentTime);
        whistleGain.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + 0.25);
        whistleGain.gain.setValueAtTime(0.0, this.ctx.currentTime + 0.26);
        whistleGain.gain.setValueAtTime(0.25, this.ctx.currentTime + 0.35);
        whistleGain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 0.6);

        whistleOsc1.connect(whistleGain);
        whistleOsc2.connect(whistleGain);
        whistleGain.connect(this.ctx.destination);

        whistleOsc1.start();
        whistleOsc2.start();
        whistleOsc1.stop(this.ctx.currentTime + 0.6);
        whistleOsc2.stop(this.ctx.currentTime + 0.6);

        // 2. Crowd cheer (stadium swell)
        this.playCrowdCheer();
    }

    // Generate synthesized white noise crowd swell
    playCrowdCheer() {
        if (this.isMuted || !this.ctx) return;
        this.init();

        const bufferSize = this.ctx.sampleRate * 2.5; // 2.5 seconds
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        // White noise generation
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        // Bandpass filter to shape white noise into stadium roar
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(350, this.ctx.currentTime);
        // Sweep frequency up and down for roar effect
        filter.frequency.exponentialRampToValueAtTime(950, this.ctx.currentTime + 0.5);
        filter.frequency.exponentialRampToValueAtTime(450, this.ctx.currentTime + 2.0);
        filter.Q.setValueAtTime(1.2, this.ctx.currentTime);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.65, this.ctx.currentTime + 0.4); // swell up
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 2.4); // fade out

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        source.start();
        source.stop(this.ctx.currentTime + 2.5);
    }
}

const soundSynth = new SoundSynth();


// --- 2. Goalkeeper Sprite Processor Class ---
// Crops the 5 goalie poses from assets/goalkeeper.jpg and chroma-keys the checkerboard.
class GoalkeeperSpriteProcessor {
    constructor() {
        this.originalImage = new Image();
        this.isLoaded = false;
        
        // Target poses coordinate boundaries (x, y, width, height)
        this.spriteMappings = {
            1: { x: 50,  y: 40,  w: 400, h: 280 }, // Top Left
            2: { x: 560, y: 40,  w: 400, h: 280 }, // Top Right
            3: { x: 40,  y: 360, w: 380, h: 300 }, // Bottom Left
            4: { x: 410, y: 440, w: 200, h: 240 }, // Bottom Center (Standing)
            5: { x: 600, y: 360, w: 380, h: 300 }  // Bottom Right
        };
        
        this.processedSprites = {}; // Key: Zone index (1-5), Value: Transparent Offscreen Canvas
    }

    loadAndProcess(callback) {
        this.originalImage.onload = () => {
            console.log("Goalkeeper sprite sheet loaded successfully.");
            this.processAllSprites();
            this.isLoaded = true;
            if (callback) callback();
        };
        this.originalImage.onerror = (err) => {
            console.error("Failed to load goalkeeper sprite sheet from 'assets/goalkeeper.jpg'.", err);
        };
        // Load copied image
        this.originalImage.src = 'assets/goalkeeper.jpg';
    }

    processAllSprites() {
        for (let zoneId in this.spriteMappings) {
            const crop = this.spriteMappings[zoneId];
            
            // Create offscreen canvas for this sprite
            const canvas = document.createElement('canvas');
            canvas.width = crop.w;
            canvas.height = crop.h;
            const ctx = canvas.getContext('2d');
            
            // Draw cropped sprite
            ctx.drawImage(this.originalImage, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
            
            // Apply chroma-key checkerboard removal
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const pixels = imgData.data;
            
            for (let i = 0; i < pixels.length; i += 4) {
                const r = pixels[i];
                const g = pixels[i + 1];
                const b = pixels[i + 2];
                
                // 1. Detect white checkerboard square (R, G, B close to 255)
                const isWhiteSquare = (r > 230 && g > 230 && b > 230);
                
                // 2. Detect gray checkerboard square (R, G, B close to each other in 180-230 range)
                const isGraySquare = (
                    r > 175 && r < 235 &&
                    g > 175 && g < 235 &&
                    b > 175 && b < 235 &&
                    Math.abs(r - g) < 8 &&
                    Math.abs(g - b) < 8 &&
                    Math.abs(r - b) < 8
                );

                if (isWhiteSquare || isGraySquare) {
                    pixels[i + 3] = 0; // Set Alpha to 0 (make transparent)
                }
            }
            
            ctx.putImageData(imgData, 0, 0);
            this.processedSprites[zoneId] = canvas;
        }
        console.log("All goalkeeper sprites processed and transparency keying applied.");
    }

    // Renders the specific goalie sprite on the designated gameplay canvas
    drawSprite(targetCanvas, zoneId) {
        if (!this.isLoaded || !this.processedSprites[zoneId]) return;
        
        const ctx = targetCanvas.getContext('2d');
        ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
        
        const spriteCanvas = this.processedSprites[zoneId];
        
        // Draw the sprite scaled down to fit the target goalkeeper canvas cleanly
        ctx.drawImage(
            spriteCanvas, 
            0, 0, spriteCanvas.width, spriteCanvas.height,
            0, 0, targetCanvas.width, targetCanvas.height
        );
    }
}

const goalieProcessor = new GoalkeeperSpriteProcessor();


// --- 3. Game Engine States & Variables ---
const GAME_CONFIG = {
    totalShotsMax: 20,
    baseBallDuration: 1000,      // ms for ball flight
    baseKickInterval: 3000,      // ms between penalty kick cycles
};

const gameState = {
    saves: 0,
    goals: 0,
    shotsRemaining: GAME_CONFIG.totalShotsMax,
    currentDifficulty: 1,
    highScoreSaves: 0,
    highScorePercent: 0,
    highScoreDifficulty: 1,
    
    // Core engine loops
    goalkeeperZone: 4,           // 1 to 5 (starts standing center)
    ballTargetZone: null,        // 1 to 5 (randomized)
    ballFlightDuration: GAME_CONFIG.baseBallDuration,
    kickTimer: null,
    countdownTimer: null,
    isKicking: false,
    gameActive: false,
    cameraInitialized: false,
    
    // MediaPipe tracking info
    handDetected: false
};

// DOM Cache
const dom = {
    appContainer: document.getElementById('app-container'),
    savesVal: document.getElementById('saves-val'),
    goalsVal: document.getElementById('goals-val'),
    shotsLeftVal: document.getElementById('shots-left-val'),
    difficultyVal: document.getElementById('difficulty-val'),
    muteBtn: document.getElementById('mute-btn'),
    pauseBtn: document.getElementById('pause-btn'),
    
    // Goal & elements
    goalkeeperWrapper: document.getElementById('goalkeeper-wrapper'),
    goalkeeperCanvas: document.getElementById('goalkeeper-canvas'),
    football: document.getElementById('football'),
    kickCountdown: document.getElementById('kick-countdown'),
    matchToast: document.getElementById('match-toast'),
    
    // Zones
    zones: {
        1: document.getElementById('zone-top-left'),
        2: document.getElementById('zone-top-right'),
        3: document.getElementById('zone-bottom-left'),
        4: document.getElementById('zone-bottom-center'),
        5: document.getElementById('zone-bottom-right')
    },
    
    // Camera
    video: document.getElementById('webcam-video'),
    trackerCanvas: document.getElementById('tracker-canvas'),
    trackerDot: document.getElementById('tracker-dot'),
    trackerStatus: document.getElementById('tracker-status'),
    gestureZone: document.getElementById('current-gesture-zone'),
    cameraOverlayMsg: document.getElementById('camera-overlay-message'),
    
    // Screens / Modals
    startOverlay: document.getElementById('start-overlay'),
    startGameBtn: document.getElementById('start-game-btn'),
    cameraErrorMsg: document.getElementById('camera-error-message'),
    pbSaves: document.getElementById('pb-saves'),
    pbPercentage: document.getElementById('pb-percentage'),
    pbDifficulty: document.getElementById('pb-difficulty'),
    
    gameOverOverlay: document.getElementById('game-over-overlay'),
    gameOverTitle: document.getElementById('game-over-title'),
    gameOverFeedback: document.getElementById('game-over-feedback'),
    resSaves: document.getElementById('res-saves'),
    resGoals: document.getElementById('res-goals'),
    resPercentage: document.getElementById('res-percentage'),
    resDifficulty: document.getElementById('res-difficulty'),
    pbCelebration: document.getElementById('pb-celebration'),
    playAgainBtn: document.getElementById('play-again-btn')
};


// --- 4. Initialization & Event Listeners ---
window.addEventListener('DOMContentLoaded', () => {
    // Load high scores from localStorage
    loadHighScores();
    
    // Pre-load and process goalkeeper images
    goalieProcessor.loadAndProcess(() => {
        // Draw standing sprite once image processes
        goalieProcessor.drawSprite(dom.goalkeeperCanvas, 4);
    });

    // Mute/Unmute listener
    dom.muteBtn.addEventListener('click', toggleMute);
    
    // Start game button trigger
    dom.startGameBtn.addEventListener('click', startWebcamAndGame);
    
    // Play again buttons reset stats
    dom.playAgainBtn.addEventListener('click', resetAndRestartGame);

    // Make target zones clickable in mouse debugging mode (optional fallback)
    for (let zoneId in dom.zones) {
        dom.zones[zoneId].addEventListener('mouseover', () => {
            if (!gameState.cameraInitialized && gameState.gameActive) {
                updateGoalkeeperPosition(parseInt(zoneId));
            }
        });
    }
});


// --- 5. MediaPipe Hands Integration & Gesture Mapping ---
let cameraUtility = null;
let handsDetector = null;

async function startWebcamAndGame() {
    dom.startGameBtn.disabled = true;
    dom.cameraOverlayMsg.textContent = "Requesting camera...";
    
    soundSynth.init(); // Initialize Web Audio Context

    // Verify camera access first
    const allowed = await requestCameraPermission();
    if (!allowed) {
        dom.cameraErrorMsg.classList.remove('hidden');
        dom.startGameBtn.disabled = false;
        dom.cameraOverlayMsg.textContent = "Camera access denied";
        return;
    }
    
    // Hide start overlay, prepare UI
    dom.startOverlay.classList.add('hidden');
    dom.cameraOverlayMsg.textContent = "Starting tracker...";
    
    initializeTracker();
}

async function requestCameraPermission() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach(track => track.stop());
        return true;
    } catch (err) {
        console.error("Camera access failed:", err);
        return false;
    }
}

function initializeTracker() {
    handsDetector = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
    });

    handsDetector.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.55,
        minTrackingConfidence: 0.55
    });

    handsDetector.onResults(onTrackingResults);

    cameraUtility = new Camera(dom.video, {
        onFrame: async () => {
            await handsDetector.send({ image: dom.video });
        },
        width: 320,
        height: 240
    });

    cameraUtility.start()
        .then(() => {
            console.log("MediaPipe camera session established.");
            gameState.cameraInitialized = true;
            dom.cameraOverlayMsg.classList.add('hidden');
            dom.trackerDot.className = "status-indicator-dot tracking";
            dom.trackerStatus.textContent = "Active";
            dom.trackerStatus.className = "value text-success";
            
            // Kick off game loop
            startGameFlow();
        })
        .catch(err => {
            console.error("Error launching MediaPipe camera utility:", err);
            dom.cameraOverlayMsg.textContent = "Camera error!";
            alert("Could not load webcam tracking. Falling back to mouse controls!");
            // Fallback play loop
            gameState.cameraInitialized = false;
            startGameFlow();
        });
}

// Draw skeleton and map coordinate points
function onTrackingResults(results) {
    const canvasCtx = dom.trackerCanvas.getContext('2d');
    
    // Clear landmarks canvas
    canvasCtx.clearRect(0, 0, dom.trackerCanvas.width, dom.trackerCanvas.height);
    
    // Resize coordinates appropriately if canvas bounds changed
    if (dom.trackerCanvas.width !== dom.trackerCanvas.clientWidth || dom.trackerCanvas.height !== dom.trackerCanvas.clientHeight) {
        dom.trackerCanvas.width = dom.trackerCanvas.clientWidth;
        dom.trackerCanvas.height = dom.trackerCanvas.clientHeight;
    }

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        // Hand detected
        if (!gameState.handDetected) {
            gameState.handDetected = true;
            dom.trackerDot.className = "status-indicator-dot tracking";
            document.getElementById('webcam-panel').className = "glass-panel hand-detected";
        }
        
        const landmarks = results.multiHandLandmarks[0];
        
        // Draw MediaPipe skeleton connectors/points
        drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {color: '#38bdf8', lineWidth: 2});
        drawLandmarks(canvasCtx, landmarks, {color: '#f59e0b', lineWidth: 1, radius: 2.5});
        
        // Grab middle finger MCP joint (landmark 9) as the palm center representative
        const trackPoint = landmarks[9];
        
        // Map camera coordinates (raw X is mirrored horizontally relative to screen visual)
        const xScreen = 1.0 - trackPoint.x; // Mirror it back to match screen position
        const yScreen = trackPoint.y;
        
        // Determine zone mapping based on screen segments
        let zone = 4; // default Center
        
        if (yScreen < 0.45) {
            // Upper row: Top Left or Top Right
            if (xScreen < 0.38) {
                zone = 1; // Top Left
            } else if (xScreen > 0.62) {
                zone = 2; // Top Right
            } else {
                // If in center horizontally but high up, map to closest upper corner
                zone = xScreen < 0.5 ? 1 : 2;
            }
        } else {
            // Lower row: Bottom Left, Bottom Center, Bottom Right
            if (xScreen < 0.38) {
                zone = 3; // Bottom Left
            } else if (xScreen > 0.62) {
                zone = 5; // Bottom Right
            } else {
                zone = 4; // Bottom Center
            }
        }
        
        // Update detected UI states
        updateGoalkeeperPosition(zone);
        
        // Display detected zone name
        const zoneNames = { 1: "Top Left", 2: "Top Right", 3: "Bottom Left", 4: "Bottom Center", 5: "Bottom Right" };
        dom.gestureZone.textContent = zoneNames[zone];
        dom.trackerStatus.textContent = "Hand Detected";
        dom.trackerStatus.className = "value text-success";
    } else {
        // No hand visible
        if (gameState.handDetected) {
            gameState.handDetected = false;
            dom.trackerDot.className = "status-indicator-dot active"; // camera active, but no track
            document.getElementById('webcam-panel').className = "glass-panel no-hand-detected";
            dom.gestureZone.textContent = "None";
            dom.trackerStatus.textContent = "No Hand Detected";
            dom.trackerStatus.className = "value text-warning";
        }
    }
}


// --- 6. Goalkeeper Visual Positioning Handler ---
function updateGoalkeeperPosition(zoneId) {
    if (!gameState.gameActive || gameState.goalkeeperZone === zoneId) return;
    
    // Clear old positioning classes
    dom.goalkeeperWrapper.className = "";
    
    // Assign position offset coordinates class
    const positionClasses = {
        1: "pos-top-left",
        2: "pos-top-right",
        3: "pos-bottom-left",
        4: "pos-center",
        5: "pos-bottom-right"
    };
    
    dom.goalkeeperWrapper.classList.add(positionClasses[zoneId]);
    gameState.goalkeeperZone = zoneId;
    
    // Draw appropriate cropped sprite
    goalieProcessor.drawSprite(dom.goalkeeperCanvas, zoneId);
}


// --- 7. Game Loop & Penalty Shootout Flow ---
function startGameFlow() {
    gameState.gameActive = true;
    gameState.saves = 0;
    gameState.goals = 0;
    gameState.shotsRemaining = GAME_CONFIG.totalShotsMax;
    gameState.currentDifficulty = 1;
    gameState.ballFlightDuration = GAME_CONFIG.baseBallDuration;
    
    updateScoreboardUI();
    
    // Clear any active timers
    clearTimeout(gameState.kickTimer);
    clearInterval(gameState.countdownTimer);
    
    // Start first penalty kick loop
    triggerNextKickCycle();
}

function triggerNextKickCycle() {
    if (!gameState.gameActive) return;
    
    // Reset ball positions, clear visual target highlights
    resetBallToSpot();
    clearZoneHighlights();
    
    // Start 3-second visual countdown
    let secondsLeft = 3;
    dom.kickCountdown.textContent = secondsLeft;
    dom.kickCountdown.className = "countdown-animated";
    
    gameState.countdownTimer = setInterval(() => {
        secondsLeft--;
        if (secondsLeft > 0) {
            dom.kickCountdown.textContent = secondsLeft;
            // Force animation reset by re-triggering class
            dom.kickCountdown.className = "";
            void dom.kickCountdown.offsetWidth; // Reflow
            dom.kickCountdown.className = "countdown-animated";
        } else {
            clearInterval(gameState.countdownTimer);
            dom.kickCountdown.className = "countdown-hidden";
            
            // Kick!
            executePenaltyKick();
        }
    }, 1000);
}

function executePenaltyKick() {
    if (!gameState.gameActive || gameState.isKicking) return;
    
    gameState.isKicking = true;
    
    // 1. Pick a random goal zone (1-5)
    gameState.ballTargetZone = Math.floor(Math.random() * 5) + 1;
    
    // Highlight the target zone for warning indicator
    dom.zones[gameState.ballTargetZone].classList.add('active-target');
    
    // Play synthetic kick audio thump
    soundSynth.playKick();
    
    // 2. Animate the ball from penalty spot to target zone
    animateBallFlight(gameState.ballTargetZone);
}

function animateBallFlight(targetZoneId) {
    // Get target zone coordinates relative to the pitch container
    const zoneElem = dom.zones[targetZoneId];
    const zoneRect = zoneElem.getBoundingClientRect();
    const pitchRect = document.querySelector('.pitch-container').getBoundingClientRect();
    
    // Calculate ending positions (center of target zone) relative to pitch container
    const endLeftVal = (zoneRect.left + zoneRect.width / 2) - pitchRect.left;
    const endBottomVal = pitchRect.bottom - (zoneRect.top + zoneRect.height / 2);
    
    // Animation frame values
    const startTime = performance.now();
    const startLeft = pitchRect.width / 2; // Penalty spot center
    const startBottom = 50;                // Penalty spot bottom
    const duration = gameState.ballFlightDuration;
    
    // Add spinning visual class to ball
    dom.football.className = "ball-spin";
    const ballShadow = dom.football.querySelector('.football-shadow');

    function frame(now) {
        if (!gameState.gameActive) return;
        
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1.0);
        
        // Quad-ease-out curve to make kick look speedy initially then slow slightly at the end
        const easeVal = 1 - (1 - progress) * (1 - progress);
        
        // Calculate dynamic values
        const currentLeft = startLeft + (endLeftVal - startLeft) * easeVal;
        const currentBottom = startBottom + (endBottomVal - startBottom) * easeVal;
        
        // Add parabolical arc (height swell in the middle of flight for realistic ball path)
        const heightArc = Math.sin(progress * Math.PI) * 60; // Peaks at 60px height
        
        // Shrink ball scale as it flies further away (3D perspective)
        const scaleVal = 1.0 - (0.65 * easeVal); // shrinks to 35% size at net
        
        // Apply coordinate translations
        dom.football.style.left = `${currentLeft}px`;
        dom.football.style.bottom = `${currentBottom + heightArc}px`;
        dom.football.style.transform = `translate(-50%, 0) scale(${scaleVal})`;
        
        // Adjust ball shadow size and opacity based on flight height
        if (ballShadow) {
            const shadowScale = 1.0 - (0.5 * easeVal);
            const shadowOpacity = 1.0 - (heightArc / 70); // fades as ball is high in air
            ballShadow.style.transform = `translateX(-50%) scale(${shadowScale})`;
            ballShadow.style.opacity = Math.max(shadowOpacity, 0.1);
            ballShadow.style.bottom = `-${heightArc + 10}px`; // shadow stays flat on grass ground
        }
        
        if (progress < 1.0) {
            requestAnimationFrame(frame);
        } else {
            // Ball reached destination: run collision check
            handleBallArrival();
        }
    }
    
    requestAnimationFrame(frame);
}

function handleBallArrival() {
    gameState.isKicking = false;
    
    // Stop ball rotation spin animation
    dom.football.className = "";
    
    const isSaved = (gameState.goalkeeperZone === gameState.ballTargetZone);
    const targetZoneElem = dom.zones[gameState.ballTargetZone];
    
    // Clear warning glow target
    targetZoneElem.classList.remove('active-target');
    
    if (isSaved) {
        // --- SAVE ---
        gameState.saves++;
        
        // Glow save green
        targetZoneElem.classList.add('zone-saved');
        
        // Display toast text
        triggerMatchToast("SAVE!", "toast-save");
        
        // Play save glove impact sound
        soundSynth.playSave();
    } else {
        // --- GOAL ---
        gameState.goals++;
        
        // Flash goal red
        targetZoneElem.classList.add('zone-goaled');
        
        // Display toast text
        triggerMatchToast("GOAL!", "toast-goal");
        
        // Add screen shake effect on goal pitch
        dom.appContainer.classList.add('screen-shake');
        setTimeout(() => dom.appContainer.classList.remove('screen-shake'), 400);
        
        // Play whistle + crowd cheering
        soundSynth.playGoal();
    }
    
    // Decrement remaining count
    gameState.shotsRemaining--;
    
    // Update score display
    updateScoreboardUI();
    
    // Check difficulty level increment (every 5 shots)
    const shotsTaken = GAME_CONFIG.totalShotsMax - gameState.shotsRemaining;
    if (shotsTaken > 0 && shotsTaken % 5 === 0) {
        increaseDifficulty();
    }
    
    // Check for game end criteria
    if (gameState.shotsRemaining <= 0) {
        setTimeout(endGameSession, 1200);
    } else {
        // Schedule next penalty kick cycle
        const delayBetweenKicks = Math.max(GAME_CONFIG.baseKickInterval - (gameState.currentDifficulty * 300), 1600);
        gameState.kickTimer = setTimeout(triggerNextKickCycle, delayBetweenKicks);
    }
}

function triggerMatchToast(message, className) {
    dom.matchToast.textContent = message;
    dom.matchToast.className = `toast-hidden`;
    void dom.matchToast.offsetWidth; // force reflow reset
    dom.matchToast.className = className;
}

function resetBallToSpot() {
    dom.football.style.left = '50%';
    dom.football.style.bottom = '50px';
    dom.football.style.transform = 'translate(-50%, 0) scale(1.0)';
    
    const ballShadow = dom.football.querySelector('.football-shadow');
    if (ballShadow) {
        ballShadow.style.transform = 'translateX(-50%) scale(1.0)';
        ballShadow.style.opacity = '1.0';
        ballShadow.style.bottom = '-10px';
    }
}

function clearZoneHighlights() {
    for (let zoneId in dom.zones) {
        dom.zones[zoneId].classList.remove('active-target', 'zone-saved', 'zone-goaled');
    }
}


// --- 8. Scoreboard & Difficulty Management ---
function updateScoreboardUI() {
    // Pulse numbers when updated
    animateValueUpdate(dom.savesVal, gameState.saves);
    animateValueUpdate(dom.goalsVal, gameState.goals);
    
    dom.shotsLeftVal.textContent = gameState.shotsRemaining;
    dom.difficultyVal.textContent = `Level ${gameState.currentDifficulty}`;
}

function animateValueUpdate(element, newValue) {
    const currentVal = parseInt(element.textContent);
    if (currentVal !== newValue) {
        element.textContent = newValue;
        element.classList.add('pulse-up');
        setTimeout(() => element.classList.remove('pulse-up'), 400);
    }
}

function increaseDifficulty() {
    gameState.currentDifficulty++;
    
    // Scale ball flight speed (reduce animation time)
    // Level 1: 1000ms, Level 2: 850ms, Level 3: 720ms, Level 4: 600ms, etc.
    gameState.ballFlightDuration = Math.max(GAME_CONFIG.baseBallDuration - (gameState.currentDifficulty * 130), 400);
    
    // Show mini visual announcement
    triggerMatchToast(`LEVEL UP!`, "toast-save");
    
    // Play crowd roar to reward level up
    soundSynth.playCrowdCheer();
    
    // Update difficulty layout color or add pulsing highlights
    dom.difficultyVal.classList.add('pulse-up');
    setTimeout(() => dom.difficultyVal.classList.remove('pulse-up'), 500);
}


// --- 9. Game Over & High Score Management (Local Storage) ---
function endGameSession() {
    gameState.gameActive = false;
    clearTimeout(gameState.kickTimer);
    clearInterval(gameState.countdownTimer);
    
    // Calculate metrics
    const totalShots = GAME_CONFIG.totalShotsMax;
    const savePercentage = totalShots > 0 ? Math.round((gameState.saves / totalShots) * 100) : 0;
    
    // Prepare feedback messages
    let feedback = "";
    if (gameState.saves > gameState.goals) {
        feedback = "Champion Goalkeeper!";
        dom.gameOverTitle.style.color = "var(--save-green)";
    } else if (gameState.saves === gameState.goals) {
        feedback = "Draw!";
        dom.gameOverTitle.style.color = "var(--accent-gold)";
    } else {
        feedback = "Better Luck Next Time!";
        dom.gameOverTitle.style.color = "var(--goal-red)";
    }
    
    // Check if new personal record established
    let isNewRecord = false;
    if (gameState.saves > gameState.highScoreSaves) {
        gameState.highScoreSaves = gameState.saves;
        gameState.highScorePercent = savePercentage;
        isNewRecord = true;
    }
    if (gameState.currentDifficulty > gameState.highScoreDifficulty) {
        gameState.highScoreDifficulty = gameState.currentDifficulty;
        isNewRecord = true;
    }
    
    if (isNewRecord) {
        saveHighScores();
        dom.pbCelebration.classList.remove('hidden');
    } else {
        dom.pbCelebration.classList.add('hidden');
    }
    
    // Update modal screen DOM values
    dom.resSaves.textContent = gameState.saves;
    dom.resGoals.textContent = gameState.goals;
    dom.resPercentage.textContent = `${savePercentage}%`;
    dom.resDifficulty.textContent = `Level ${gameState.currentDifficulty}`;
    dom.gameOverFeedback.textContent = feedback;
    
    // Render Modal display
    dom.gameOverOverlay.classList.remove('hidden');
}

function resetAndRestartGame() {
    dom.gameOverOverlay.classList.add('hidden');
    
    // Recalibrate score values and restart
    startGameFlow();
}

function loadHighScores() {
    try {
        gameState.highScoreSaves = parseInt(localStorage.getItem('penalty_pb_saves')) || 0;
        gameState.highScorePercent = parseInt(localStorage.getItem('penalty_pb_percent')) || 0;
        gameState.highScoreDifficulty = parseInt(localStorage.getItem('penalty_pb_difficulty')) || 1;
        
        // Inject into start overlay pb stats banner
        dom.pbSaves.textContent = gameState.highScoreSaves;
        dom.pbPercentage.textContent = `${gameState.highScorePercent}%`;
        dom.pbDifficulty.textContent = `Level ${gameState.highScoreDifficulty}`;
    } catch (e) {
        console.warn("Local storage scores not available.", e);
    }
}

function saveHighScores() {
    try {
        localStorage.setItem('penalty_pb_saves', gameState.highScoreSaves);
        localStorage.setItem('penalty_pb_percent', gameState.highScorePercent);
        localStorage.setItem('penalty_pb_difficulty', gameState.highScoreDifficulty);
        
        // Update start menu labels in background
        dom.pbSaves.textContent = gameState.highScoreSaves;
        dom.pbPercentage.textContent = `${gameState.highScorePercent}%`;
        dom.pbDifficulty.textContent = `Level ${gameState.highScoreDifficulty}`;
    } catch (e) {
        console.warn("Failed saving high scores to local storage.", e);
    }
}


// --- 10. Sound Mute Control ---
function toggleMute() {
    const isCurrentlyMuted = !soundSynth.isMuted;
    soundSynth.setMute(isCurrentlyMuted);
    
    // Update button icon states
    const icon = dom.muteBtn.querySelector('i');
    if (isCurrentlyMuted) {
        icon.className = "fa-solid fa-volume-xmark";
        dom.muteBtn.title = "Unmute Sound";
        dom.muteBtn.style.color = "var(--goal-red)";
    } else {
        icon.className = "fa-solid fa-volume-high";
        dom.muteBtn.title = "Mute Sound";
        dom.muteBtn.style.color = "";
    }
}
