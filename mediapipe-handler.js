// MediaPipe Face Mesh Implementation (Optional)
let faceMesh = null;
let isIrisDetectionActive = false;
let currentSequence = [];
let userSequence = [];
// Generate random sequence
function generateRandomSequence() {
    const directions = ['left', 'right', 'up', 'down'];
    currentSequence = [];
    for (let i = 0; i < 4; i++) {
        currentSequence.push(directions[Math.floor(Math.random() * directions.length)]);
    }
    updateSequenceDisplay();
    return currentSequence;
}
// Update sequence display
function updateSequenceDisplay() {
    const sequenceDisplay = document.getElementById('sequence-display');
    const sequenceText = document.getElementById('sequence-text');
    const arrowMap = { left: '←', right: '→', up: '↑', down: '↓' };
    if (sequenceDisplay) {
        const directionElements = sequenceDisplay.querySelectorAll('.direction');
        directionElements.forEach((el, index) => {
            if (index < currentSequence.length) {
                el.textContent = arrowMap[currentSequence[index]];
            }
        });
    }
    if (sequenceText) {
        sequenceText.textContent = currentSequence.join(' → ');
    }
}
// Start iris authentication (Camera Mode)
async function startIrisAuthentication() {
    console.log("Starting iris authentication with camera...");
    // Generate random sequence
    generateRandomSequence();
    // Reset state
    userSequence = [];
    isIrisDetectionActive = true;
    // Update UI
    const feedback = document.getElementById('iris-feedback');
    if (feedback) {
        feedback.innerHTML = '<i class="fas fa-info-circle"></i> Camera detection active. Follow the sequence with your eyes.';
        feedback.style.color = '#1e3c72';
    }
    // Reset user sequence display
    const userSequenceDisplay = document.getElementById('user-sequence');
    if (userSequenceDisplay) {
        userSequenceDisplay.innerHTML = '';
        for (let i = 0; i < 4; i++) {
            const slot = document.createElement('div');
            slot.className = 'empty-slot';
            slot.textContent = '?';
            userSequenceDisplay.appendChild(slot);
        }
    }
    // Hide previous results
    document.getElementById('iris-success')?.classList.add('hidden');
    document.getElementById('iris-failure')?.classList.add('hidden');
    document.getElementById('proceed-to-voting')?.classList.add('hidden');
    // Try to initialize MediaPipe
    try {
        if (typeof FaceMesh === 'undefined') {
            throw new Error("MediaPipe not loaded");
        }
        const videoElement = document.getElementById('iris-live-video');
        if (!videoElement) {
            throw new Error("Video element not found");
        }
        // Get camera access
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: {
                width: { ideal: 640 },
                height: { ideal: 480 },
                facingMode: 'user'
            } 
        });
        videoElement.srcObject = stream;
        // Initialize MediaPipe
        faceMesh = new FaceMesh({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
            }
        });
        faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });
        faceMesh.onResults(onFaceMeshResults);
        // Start processing
        const camera = new Camera(videoElement, {
            onFrame: async () => {
                if (faceMesh && isIrisDetectionActive) {
                    await faceMesh.send({ image: videoElement });
                }
            },
            width: 640,
            height: 480
        });
        await camera.start();
        console.log("MediaPipe camera detection started");
    } catch (error) {
        console.error("MediaPipe camera error:", error);
        alert("Camera detection failed. Switching to simulation mode.");
        // Fallback to simulation
        const mode = document.getElementById('detection-mode');
        if (mode) mode.textContent = 'Simulation';
        const stopButton = document.getElementById('stop-iris-auth');
        if (stopButton) stopButton.click(); else stopIrisDetection();
        // Simulate iris movement
        simulateIrisMovement();
    }
}
// Process Face Mesh results
function onFaceMeshResults(results) {
    if (!isIrisDetectionActive) return;
    const canvasElement = document.getElementById('iris-canvas');
    if (!canvasElement) return;
    const canvasCtx = canvasElement.getContext('2d');
    // Set canvas dimensions
    canvasElement.width = canvasElement.offsetWidth;
    canvasElement.height = canvasElement.offsetHeight;
    // Clear canvas
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    // Draw video frame
    if (results.image) {
        canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);
    }
    // Process landmarks
    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
        const landmarks = results.multiFaceLandmarks[0];
        // Get iris landmarks
        const leftIris = landmarks[468];
        const rightIris = landmarks[473];
        if (leftIris && rightIris) {
            // Calculate gaze direction
            const avgX = (leftIris.x + rightIris.x) / 2;
            const avgY = (leftIris.y + rightIris.y) / 2;
            let direction = 'center';
            if (avgX < 0.4) direction = 'left';
            else if (avgX > 0.6) direction = 'right';
            else if (avgY < 0.4) direction = 'up';
            else if (avgY > 0.6) direction = 'down';
            // Update UI
            const gaze = document.getElementById('current-gaze');
            if (gaze) gaze.textContent = direction;
            document.getElementById('current-direction').textContent = direction.toUpperCase();
            // Update iris position indicators
            updateIrisIndicators(avgX, avgY);
            // Process for sequence matching
            processDetectedDirection(direction);
        }
    }
    canvasCtx.restore();
}
// Update iris position indicators
function updateIrisIndicators(avgX, avgY) {
    const leftIris = document.getElementById('left-iris');
    const rightIris = document.getElementById('right-iris');
    if (!leftIris || !rightIris) return;
    // Map position to pixel coordinates
    const pixelX = Math.max(10, Math.min(50, avgX * 80));
    const pixelY = Math.max(5, Math.min(25, avgY * 50));
    leftIris.style.left = `${pixelX}px`;
    leftIris.style.top = `${pixelY}px`;
    rightIris.style.left = `${pixelX}px`;
    rightIris.style.top = `${pixelY}px`;
}
// Process detected gaze direction
function processDetectedDirection(direction) {
    if (userSequence.length >= currentSequence.length) return;
    // Don't count 'center' as part of sequence
    if (direction === 'center') return;
    // Avoid duplicates
    if (userSequence.length > 0 && userSequence[userSequence.length - 1] === direction) {
        return;
    }
    userSequence.push(direction);
    // Update UI
    updateUserSequenceDisplay();
    const progress = document.getElementById('progress-status');
    if (progress) progress.textContent = `${userSequence.length}/4`;
    // Check if correct
    const expectedDirection = currentSequence[userSequence.length - 1];
    const isCorrect = direction === expectedDirection;
    // Update feedback
    const feedback = document.getElementById('iris-feedback');
    const arrowMap = { left: '←', right: '→', up: '↑', down: '↓' };
    if (isCorrect) {
        feedback.innerHTML = `<i class="fas fa-check-circle"></i> Correct! Detected: ${arrowMap[direction]}`;
        feedback.style.color = '#28a745';
        // Check completion
        if (userSequence.length === currentSequence.length) {
            const success = JSON.stringify(userSequence) === JSON.stringify(currentSequence);
            if (success) {
                feedback.innerHTML = '<i class="fas fa-check-circle"></i> ✅ Sequence verified successfully!';
                feedback.style.color = '#28a745';
                if (typeof irisAuthenticationSuccess === 'function') {
                    setTimeout(() => irisAuthenticationSuccess(), 1000);
                }
            } else {
                feedback.innerHTML = '<i class="fas fa-times-circle"></i> ❌ Sequence mismatch. Please try again.';
                feedback.style.color = '#dc3545';
                if (typeof irisAuthenticationFailure === 'function') {
                    setTimeout(() => irisAuthenticationFailure(), 1000);
                }
            }
        }
    } else {
        feedback.innerHTML = `<i class="fas fa-times-circle"></i> Wrong direction. Expected: ${arrowMap[expectedDirection]}, Got: ${arrowMap[direction]}`;
        feedback.style.color = '#dc3545';
        if (typeof irisAuthenticationFailure === 'function') {
            setTimeout(() => irisAuthenticationFailure(), 1000);
        }
    }
}
// Update user sequence display
function updateUserSequenceDisplay() {
    const userSequenceDisplay = document.getElementById('user-sequence');
    if (!userSequenceDisplay) return;
    userSequenceDisplay.innerHTML = '';
    const arrowMap = { left: '←', right: '→', up: '↑', down: '↓' };
    for (let i = 0; i < currentSequence.length; i++) {
        if (i < userSequence.length) {
            const direction = userSequence[i];
            const isCorrect = direction === currentSequence[i];
            const slot = document.createElement('div');
            slot.className = 'filled-slot';
            slot.textContent = arrowMap[direction];
            slot.style.background = isCorrect ? '#28a745' : '#dc3545';
            userSequenceDisplay.appendChild(slot);
        } else {
            const slot = document.createElement('div');
            slot.className = 'empty-slot';
            slot.textContent = '?';
            userSequenceDisplay.appendChild(slot);
        }
    }
}
// Simulate iris movement (fallback)
function simulateIrisMovement() {
    const directions = ['left', 'right', 'up', 'down', 'center'];
    let interval = setInterval(() => {
        if (!isIrisDetectionActive) {
            clearInterval(interval);
            return;
        }
        const randomDirection = directions[Math.floor(Math.random() * directions.length)];
        updateIrisIndicators(
            randomDirection === 'left' ? 0.3 : randomDirection === 'right' ? 0.7 : 0.5,
            randomDirection === 'up' ? 0.3 : randomDirection === 'down' ? 0.7 : 0.5
        );
    }, 1000);
}
// Stop iris detection
function stopIrisDetection() {
    isIrisDetectionActive = false;
    // Stop camera stream
    const videoElement = document.getElementById('iris-live-video');
    if (videoElement && videoElement.srcObject) {
        videoElement.srcObject.getTracks().forEach(track => track.stop());
        videoElement.srcObject = null;
    }
    // Stop MediaPipe
    if (faceMesh) {
        faceMesh = null;
    }
}
// Expose functions
window.startIrisAuthentication = startIrisAuthentication;
window.stopIrisDetection = stopIrisDetection;
window.generateRandomSequence = generateRandomSequence;
