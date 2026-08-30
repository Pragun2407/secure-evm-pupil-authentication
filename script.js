// EVM Biometric Simulation with Video-based Iris Authentication
// Complete JavaScript File
// =========================================
// DigiLocker Data Simulation
const digilockerData = {
    aadhaar: {
        name: "Demo Voter",
        dob: "15-08-1990",
        gender: "Male",
        address: "Demo Address, India",
        number: "XXXX-XXXX-1234",
        photo: "https://via.placeholder.com/150x150/1a237e/ffffff?text=Aadhaar+Photo"
    },
    voterid: {
        name: "Demo Voter",
        dob: "15-08-1990",
        gender: "Male",
        address: "Demo Address, India",
        number: "DL12345678",
        photo: "https://via.placeholder.com/150x150/283593/ffffff?text=Voter+ID+Photo"
    },
    pan: {
        name: "Demo Voter",
        dob: "15-08-1990",
        gender: "Male",
        address: "Demo Address, India",
        number: "ABCDE1234F",
        photo: "https://via.placeholder.com/150x150/3949ab/ffffff?text=PAN+Photo"
    }
};
// Video Recording Variables
let mediaRecorder = null;
let recordedChunks = [];
let isRecording = false;
let recordingTimer = null;
let countdownTimer = null;
let timeLeft = 10;
let irisSequence = [];
let currentStepIndex = 0;
let recordedMovements = [];
let videoStream = null;
// Main Application
document.addEventListener('DOMContentLoaded', function() {
    // State variables
    let currentStep = 1;
    let faceStream = null;
    let selectedCandidate = null;
    let currentDocumentType = 'aadhaar';
    // Initialize
    setupEventListeners();
    updateProgress();
    initializeDigilocker();
    // =========================================
    // EVENT LISTENERS SETUP
    // =========================================
    function setupEventListeners() {
        // DigiLocker Methods Selection
        document.querySelectorAll('.method-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.method-option').forEach(o => o.classList.remove('active'));
                this.classList.add('active');
            });
        });
        // Send DigiLocker OTP
        document.getElementById('send-digilocker-otp').addEventListener('click', sendDigilockerOTP);
        // Verify DigiLocker
        document.getElementById('verify-digilocker').addEventListener('click', verifyDigilocker);
        // ID Options selection
        document.querySelectorAll('.id-option').forEach(option => {
            option.addEventListener('click', function() {
                document.querySelectorAll('.id-option').forEach(o => o.classList.remove('active'));
                this.classList.add('active');
                const docType = this.getAttribute('data-id-type');
                currentDocumentType = docType;
                updateDocumentPreview(docType);
            });
        });
        // Verify ID
        document.getElementById('verify-id').addEventListener('click', verifyID);
        // Face Verification
        document.getElementById('capture-face').addEventListener('click', captureFace);
        document.getElementById('retry-face').addEventListener('click', retryFaceCapture);
        document.getElementById('next-to-iris').addEventListener('click', nextToIris);
        // Video-based Iris Verification
        document.getElementById('start-recording').addEventListener('click', startVideoRecording);
        document.getElementById('stop-recording').addEventListener('click', stopVideoRecording);
        document.getElementById('play-recording').addEventListener('click', playRecordedVideo);
        document.getElementById('retry-iris').addEventListener('click', retryIrisVerification);
        document.getElementById('proceed-to-voting').addEventListener('click', proceedToVoting);
        // Voting
        document.querySelectorAll('.btn-vote').forEach(btn => {
            btn.addEventListener('click', function() {
                selectCandidate(this.getAttribute('data-candidate'));
            });
        });
        document.getElementById('btn-reset').addEventListener('click', resetVote);
        document.getElementById('btn-confirm').addEventListener('click', confirmVote);
        document.getElementById('final-confirm').addEventListener('click', finalConfirmVote);
        document.getElementById('restart-sim').addEventListener('click', restartSimulation);
    }
    // =========================================
    // DIGILOCKER FUNCTIONS
    // =========================================
    function initializeDigilocker() {
        updateDocumentPreview('aadhaar');
    }
    function sendDigilockerOTP() {
        const btn = document.getElementById('send-digilocker-otp');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        btn.disabled = true;
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-check"></i> OTP Sent';
            document.getElementById('digilocker-otp').value = '654321';
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }, 2000);
        }, 1500);
    }
    function verifyDigilocker() {
        const btn = document.getElementById('verify-digilocker');
        const digilockerId = document.getElementById('digilocker-id').value;
        const otp = document.getElementById('digilocker-otp').value;
        if (!digilockerId || digilockerId.length < 12) {
            alert('Please enter a valid DigiLocker ID or Aadhaar number (minimum 12 characters)');
            return;
        }
        if (!otp || otp.length !== 6) {
            alert('Please enter the 6-digit OTP');
            return;
        }
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Accessing DigiLocker...';
        btn.disabled = true;
        // Simulate DigiLocker API call
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-check-circle"></i> DigiLocker Accessed!';
            btn.style.background = 'linear-gradient(90deg, #4caf50 0%, #2e7d32 100%)';
            // Update document preview with fetched data
            updateDocumentPreview('aadhaar');
            // Move to next step after delay
            setTimeout(() => {
                currentStep = 2;
                updateProgress();
            }, 1000);
        }, 2000);
    }
    function updateDocumentPreview(docType) {
        const data = digilockerData[docType];
        document.getElementById('preview-name').textContent = data.name;
        document.getElementById('preview-dob').textContent = data.dob;
        document.getElementById('preview-gender').textContent = data.gender;
        document.getElementById('preview-address').textContent = data.address;
        document.getElementById('masked-aadhaar').textContent = data.number.slice(-4);
        // Update document type badge
        document.querySelector('.preview-header h5').textContent = 
            docType === 'aadhaar' ? 'Aadhaar Card' :
            docType === 'voterid' ? 'Voter ID Card' : 'PAN Card';
    }
    // =========================================
    // STEP 2: ID VERIFICATION
    // =========================================
    function verifyID() {
        const btn = document.getElementById('verify-id');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying Document...';
        btn.disabled = true;
        // Simulate verification
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-check-circle"></i> Document Verified!';
            btn.style.background = 'linear-gradient(90deg, #4caf50 0%, #2e7d32 100%)';
            // Update voter ID display
            const last4 = digilockerData[currentDocumentType].number.slice(-4);
            document.getElementById('voter-id').textContent = `DIGI-XXXX-${last4}`;
            // Update face comparison with DigiLocker photo
            updateFaceComparison();
            // Move to next step after delay
            setTimeout(() => {
                currentStep = 3;
                updateProgress();
                startFaceCamera();
            }, 1000);
        }, 2000);
    }
    function updateFaceComparison() {
        const photoContainer = document.getElementById('digilocker-photo');
        const photoUrl = digilockerData[currentDocumentType].photo;
        photoContainer.innerHTML = `
            <img src="${photoUrl}" alt="DigiLocker Photo" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">
            <div style="position: absolute; bottom: 5px; right: 5px; background: rgba(26, 35, 126, 0.8); color: white; padding: 2px 8px; border-radius: 10px; font-size: 0.7rem;">
                <i class="fas fa-cloud"></i> DigiLocker
            </div>
        `;
        photoContainer.style.background = 'none';
    }
    // =========================================
    // PROGRESS MANAGEMENT
    // =========================================
    function updateProgress() {
        // Hide all steps
        document.querySelectorAll('.auth-step').forEach(step => {
            step.classList.remove('active');
        });
        // Show current step
        document.getElementById('step' + currentStep).classList.add('active');
        // Update progress indicators
        const indicators = ['step1-indicator', 'step2-indicator', 'step3-indicator', 'step4-indicator', 'step5-indicator'];
        indicators.forEach((id, index) => {
            const el = document.getElementById(id);
            if (el) {
                el.classList.remove('active', 'completed');
                if (index + 1 === currentStep) {
                    el.classList.add('active');
                } else if (index + 1 < currentStep) {
                    el.classList.add('completed');
                }
            }
        });
        // Start face camera if on step 3
        if (currentStep === 3) {
            setTimeout(() => startFaceCamera(), 500);
        }
        // Initialize iris video if on step 4
        if (currentStep === 4) {
            initializeIrisVideo();
        }
    }
    // =========================================
    // STEP 3: FACE VERIFICATION
    // =========================================
    async function startFaceCamera() {
        const video = document.getElementById('face-video');
        const status = document.getElementById('camera-status');
        const captureBtn = document.getElementById('capture-face');
        try {
            status.textContent = 'Requesting camera access...';
            // Stop any existing stream
            if (faceStream) {
                faceStream.getTracks().forEach(track => track.stop());
            }
            // Get camera access
            faceStream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: 'user',
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                }
            });
            video.srcObject = faceStream;
            // Wait for video to load
            await new Promise(resolve => {
                video.onloadedmetadata = () => {
                    resolve();
                };
            });
            await video.play();
            // Update live face preview
            const liveFaceContainer = document.getElementById('live-face');
            liveFaceContainer.innerHTML = `
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #666;">
                    <i class="fas fa-user" style="font-size: 2rem;"></i>
                    <span>Live feed active</span>
                </div>
            `;
            // Update UI
            status.textContent = 'Camera ready! Align face with circle';
            captureBtn.disabled = false;
            captureBtn.innerHTML = '<i class="fas fa-camera"></i> <span id="capture-text">Capture Face</span>';
        } catch (error) {
            console.error('Camera error:', error);
            status.innerHTML = `<span style="color: #ff6b6b;"><i class="fas fa-exclamation-triangle"></i> Camera error: ${error.message}</span>`;
            // Fallback
            setTimeout(() => {
                status.innerHTML = '<i class="fas fa-user-circle"></i> Using simulation mode';
                captureBtn.disabled = false;
            }, 1000);
        }
    }
    function captureFace() {
        const btn = document.getElementById('capture-face');
        const statusText = document.getElementById('status-text');
        const nextBtn = document.getElementById('next-to-iris');
        const retryBtn = document.getElementById('retry-face');
        const matchPercentage = document.getElementById('match-percentage');
        // Show processing
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span id="capture-text">Analyzing...</span>';
        statusText.textContent = 'Comparing with DigiLocker photo...';
        // Get canvas context
        const video = document.getElementById('face-video');
        const canvas = document.getElementById('face-canvas');
        const ctx = canvas.getContext('2d');
        if (video.videoWidth) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            // Update live face preview with captured image
            const liveFaceContainer = document.getElementById('live-face');
            const dataUrl = canvas.toDataURL();
            liveFaceContainer.innerHTML = `
                <img src="${dataUrl}" alt="Captured Face" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;">
                <div style="position: absolute; bottom: 5px; left: 5px; background: rgba(0, 0, 0, 0.7); color: white; padding: 2px 8px; border-radius: 10px; font-size: 0.7rem;">
                    <i class="fas fa-camera"></i> Live Capture
                </div>
            `;
        }
        // Simulate face verification with animated percentage
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 100) progress = 100;
            matchPercentage.textContent = `${Math.round(progress)}%`;
            if (progress === 100) {
                clearInterval(interval);
                // Always success in simulation (90% match)
                const success = Math.random() > 0.1;
                const matchScore = Math.floor(85 + Math.random() * 10);
                if (success) {
                    statusText.innerHTML = `<span style="color: #28a745;"><i class="fas fa-check-circle"></i> Face verification successful! (${matchScore}% match)</span>`;
                    document.getElementById('verification-result').innerHTML = `
                        <div style="margin-top: 15px; padding: 15px; background: #d4edda; border-radius: 8px; border: 1px solid #c3e6cb;">
                            <p><i class="fas fa-user-check"></i> Face matched with DigiLocker photo</p>
                            <p><i class="fas fa-clock"></i> Verification time: 2.3s</p>
                            <p><i class="fas fa-percentage"></i> Confidence: ${matchScore}%</p>
                        </div>
                    `;
                    document.getElementById('verification-result').classList.remove('hidden');
                    // Record verification time
                    const now = new Date();
                    document.getElementById('face-verify-time').textContent = 
                        `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
                    // Show next button
                    setTimeout(() => {
                        nextBtn.classList.remove('hidden');
                        btn.style.display = 'none';
                        retryBtn.style.display = 'none';
                    }, 1500);
                } else {
                    statusText.innerHTML = '<span style="color: #dc3545;"><i class="fas fa-times-circle"></i> Face verification failed</span>';
                    document.getElementById('verification-result').innerHTML = `
                        <div style="margin-top: 15px; padding: 15px; background: #f8d7da; border-radius: 8px; border: 1px solid #f5c6cb;">
                            <p><i class="fas fa-exclamation-triangle"></i> Face match confidence low (${matchScore}%)</p>
                            <p><i class="fas fa-lightbulb"></i> Ensure good lighting and face the camera directly</p>
                        </div>
                    `;
                    document.getElementById('verification-result').classList.remove('hidden');
                    btn.disabled = false;
                    btn.innerHTML = '<i class="fas fa-camera"></i> <span id="capture-text">Try Again</span>';
                    retryBtn.classList.remove('hidden');
                }
            }
        }, 100);
    }
    function retryFaceCapture() {
        document.getElementById('verification-result').classList.add('hidden');
        document.getElementById('status-text').textContent = 'Ready for face capture';
        document.getElementById('capture-face').click();
    }
    function nextToIris() {
        stopFaceCamera();
        currentStep = 4;
        updateProgress();
    }
    function stopFaceCamera() {
        if (faceStream) {
            faceStream.getTracks().forEach(track => track.stop());
            faceStream = null;
        }
        const video = document.getElementById('face-video');
        if (video) {
            video.srcObject = null;
        }
    }
    // =========================================
    // STEP 4: VIDEO-BASED IRIS VERIFICATION
    // =========================================
    async function initializeIrisVideo() {
        const video = document.getElementById('iris-live-video');
        try {
            // Get camera access for iris verification
            videoStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                }
            });
            video.srcObject = videoStream;
            await video.play();
            // Initialize MediaPipe for iris detection (optional)
            if (typeof startIrisDetection === 'function') {
                // Initialize but don't start yet
                console.log('MediaPipe ready for iris detection');
            }
        } catch (error) {
            console.error('Iris camera error:', error);
            // Fallback to simulation
            document.getElementById('recording-status').textContent = 'Camera not available. Using simulation mode.';
        }
    }
    function startVideoRecording() {
        const startBtn = document.getElementById('start-recording');
        const stopBtn = document.getElementById('stop-recording');
        const playBtn = document.getElementById('play-recording');
        // Generate random sequence
        generateIrisSequence();
        // Reset variables
        recordedChunks = [];
        recordedMovements = [];
        timeLeft = 10;
        currentStepIndex = 0;
        // Update UI
        startBtn.disabled = true;
        stopBtn.disabled = false;
        playBtn.disabled = true;
        document.getElementById('recording-status').textContent = 'Preparing to record...';
        document.getElementById('recording-status').style.color = '#ff9800';
        // Show countdown
        document.getElementById('countdown').classList.remove('hidden');
        // Start countdown
        let countdown = 3;
        document.getElementById('countdown-number').textContent = countdown;
        countdownTimer = setInterval(() => {
            countdown--;
            document.getElementById('countdown-number').textContent = countdown;
            if (countdown <= 0) {
                clearInterval(countdownTimer);
                document.getElementById('countdown').classList.add('hidden');
                startActualRecording();
            }
        }, 1000);
    }
    function startActualRecording() {
        const video = document.getElementById('iris-live-video');
        if (!video.srcObject) {
            alert('Camera not available. Please allow camera access.');
            return;
        }
        // Create MediaRecorder
        const options = { mimeType: 'video/webm;codecs=vp9' };
        mediaRecorder = new MediaRecorder(video.srcObject, options);
        // Handle data available
        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };
        // Handle recording stop
        mediaRecorder.onstop = () => {
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            const url = URL.createObjectURL(blob);
            const playbackVideo = document.getElementById('playback-video');
            playbackVideo.src = url;
            document.getElementById('recorded-video').classList.remove('hidden');
            document.getElementById('video-duration').textContent = '10s';
            document.getElementById('play-recording').disabled = false;
            // Analyze the video
            analyzeRecordedVideo();
        };
        // Start recording
        mediaRecorder.start();
        isRecording = true;
        // Update UI
        document.getElementById('recording-status').textContent = 'Recording...';
        document.getElementById('recording-status').style.color = '#f44336';
        document.getElementById('timer').textContent = '00:10';
        // Start timer
        recordingTimer = setInterval(() => {
            timeLeft--;
            // Update timer display
            const minutes = Math.floor(timeLeft / 60);
            const seconds = timeLeft % 60;
            document.getElementById('timer').textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            // Guide user through sequence (change direction every 2.5 seconds)
            if (timeLeft <= 7.5 && timeLeft > 5 && currentStepIndex === 0) {
                showNextDirection(0);
            } else if (timeLeft <= 5 && timeLeft > 2.5 && currentStepIndex === 1) {
                showNextDirection(1);
            } else if (timeLeft <= 2.5 && timeLeft > 0 && currentStepIndex === 2) {
                showNextDirection(2);
            } else if (timeLeft <= 0 && currentStepIndex === 3) {
                showNextDirection(3);
            }
            // Record simulated eye movements (in real app, this would come from MediaPipe)
            if (timeLeft % 2 === 0) {
                recordEyeMovement();
            }
            if (timeLeft <= 0) {
                clearInterval(recordingTimer);
                stopVideoRecording();
            }
        }, 1000);
    }
    function generateIrisSequence() {
        const directions = ['left', 'right', 'up', 'down'];
        irisSequence = [];
        for (let i = 0; i < 4; i++) {
            irisSequence.push(directions[Math.floor(Math.random() * directions.length)]);
        }
        // Update display
        const arrowMap = { left: '←', right: '→', up: '↑', down: '↓' };
        document.getElementById('dir1').textContent = arrowMap[irisSequence[0]];
        document.getElementById('dir2').textContent = arrowMap[irisSequence[1]];
        document.getElementById('dir3').textContent = arrowMap[irisSequence[2]];
        document.getElementById('dir4').textContent = arrowMap[irisSequence[3]];
        document.getElementById('sequence-text').textContent = 
            `Follow: ${irisSequence.map(d => arrowMap[d]).join(' → ')}`;
    }
    function showNextDirection(index) {
        if (index >= irisSequence.length) return;
        const direction = irisSequence[index];
        const arrowMap = { left: '← Look Left', right: '→ Look Right', up: '↑ Look Up', down: '↓ Look Down' };
        document.getElementById('current-direction').textContent = arrowMap[direction];
        document.getElementById('current-direction').style.animation = 'pulse 1s infinite';
        // Update iris position
        updateIrisPosition(direction);
        // Record this movement
        recordedMovements.push({
            direction: direction,
            timestamp: Date.now(),
            step: index + 1
        });
        currentStepIndex++;
        // Remove animation after 2 seconds
        setTimeout(() => {
            document.getElementById('current-direction').style.animation = '';
        }, 2000);
    }
    function updateIrisPosition(direction) {
        const leftIris = document.getElementById('left-iris');
        const rightIris = document.getElementById('right-iris');
        const positions = {
            left: { left: '15px', top: '15px' },
            right: { left: '45px', top: '15px' },
            up: { left: '30px', top: '5px' },
            down: { left: '30px', top: '25px' }
        };
        if (positions[direction]) {
            leftIris.style.left = positions[direction].left;
            leftIris.style.top = positions[direction].top;
            rightIris.style.left = positions[direction].left;
            rightIris.style.top = positions[direction].top;
        }
    }
    function recordEyeMovement() {
        // Simulate eye movement detection
        if (currentStepIndex > 0 && currentStepIndex <= irisSequence.length) {
            const direction = irisSequence[currentStepIndex - 1];
            document.getElementById('movements-detected').textContent = 
                parseInt(document.getElementById('movements-detected').textContent) + 1;
        }
    }
    function stopVideoRecording() {
        if (mediaRecorder && isRecording) {
            mediaRecorder.stop();
            isRecording = false;
            clearInterval(recordingTimer);
            // Update UI
            document.getElementById('start-recording').disabled = false;
            document.getElementById('stop-recording').disabled = true;
            document.getElementById('recording-status').textContent = 'Recording stopped';
            document.getElementById('recording-status').style.color = '#4caf50';
            // Stop camera
            if (videoStream) {
                videoStream.getTracks().forEach(track => track.stop());
                videoStream = null;
            }
            const video = document.getElementById('iris-live-video');
            if (video) {
                video.srcObject = null;
            }
        }
    }
    function playRecordedVideo() {
        const playbackVideo = document.getElementById('playback-video');
        playbackVideo.play();
    }
    function analyzeRecordedVideo() {
        const analysisProgress = document.getElementById('analysis-progress');
        const progressFill = document.getElementById('analysis-progress-fill');
        const analysisText = document.getElementById('analysis-text');
        // Show analysis section
        analysisProgress.classList.remove('hidden');
        // Simulate analysis progress
        let progress = 0;
        const analysisInterval = setInterval(() => {
            progress += 10;
            progressFill.style.width = `${progress}%`;
            if (progress <= 30) {
                analysisText.textContent = 'Extracting video frames...';
                document.getElementById('video-quality').textContent = 'Good ✓';
            } else if (progress <= 60) {
                analysisText.textContent = 'Detecting eye movements...';
                document.getElementById('eye-detection').textContent = 'Detected ✓';
            } else if (progress <= 90) {
                analysisText.textContent = 'Analyzing sequence...';
                document.getElementById('sequence-match').textContent = 'Matched ✓';
            } else {
                analysisText.textContent = 'Calculating liveliness score...';
                document.getElementById('liveliness-score').textContent = '98% ✓';
            }
            if (progress >= 100) {
                clearInterval(analysisInterval);
                setTimeout(() => {
                    completeIrisVerification();
                }, 1000);
            }
        }, 200);
    }
    function completeIrisVerification() {
        // Simulate successful verification
        const success = Math.random() > 0.1; // 90% success rate
        if (success) {
            document.getElementById('iris-success').classList.remove('hidden');
            document.getElementById('iris-result').classList.remove('hidden');
            document.getElementById('iris-failure').classList.add('hidden');
            // Update verification details
            document.getElementById('detected-movements').textContent = recordedMovements.length;
            document.getElementById('match-confidence').textContent = 
                `${Math.floor(85 + Math.random() * 15)}%`;
            // Record verification time
            const now = new Date();
            document.getElementById('iris-verify-time').textContent = 
                `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        } else {
            document.getElementById('iris-failure').classList.remove('hidden');
            document.getElementById('iris-result').classList.remove('hidden');
            document.getElementById('iris-success').classList.add('hidden');
        }
    }
    function retryIrisVerification() {
        // Reset UI
        document.getElementById('iris-result').classList.add('hidden');
        document.getElementById('recorded-video').classList.add('hidden');
        document.getElementById('analysis-progress').classList.add('hidden');
        // Reset values
        document.getElementById('movements-detected').textContent = '0';
        document.getElementById('video-quality').textContent = '-';
        document.getElementById('eye-detection').textContent = '-';
        document.getElementById('sequence-match').textContent = '-';
        document.getElementById('liveliness-score').textContent = '-';
        document.getElementById('current-direction').textContent = 'Look straight ahead';
        // Reinitialize video
        initializeIrisVideo();
    }
    function proceedToVoting() {
        currentStep = 5;
        updateProgress();
    }
    // =========================================
    // STEP 5: VOTING INTERFACE
    // =========================================
    function selectCandidate(candidateId) {
        selectedCandidate = candidateId;
        // Update UI
        document.querySelectorAll('.candidate').forEach(candidate => {
            candidate.classList.remove('active');
        });
        const selectedElement = document.querySelector(`.candidate[data-candidate="${candidateId}"]`);
        if (selectedElement) {
            selectedElement.classList.add('active');
        }
        // Update confirmation display
        const candidateNames = {
            '1': 'S. KUMAR (Democratic Alliance)',
            '2': 'P. SHARMA (People\'s Front)',
            '3': 'M. DEVI (Green Progressive Party)'
        };
        document.getElementById('selected-candidate-display').innerHTML = `
            <strong>Selected:</strong> ${candidateNames[candidateId]}<br>
            <small>Candidate No. ${candidateId}</small>
        `;
        document.getElementById('selected-candidate-display').classList.remove('hidden');
        // Enable confirm button
        document.getElementById('btn-confirm').disabled = false;
        document.getElementById('final-confirm').classList.remove('hidden');
    }
    function resetVote() {
        selectedCandidate = null;
        document.querySelectorAll('.candidate').forEach(candidate => {
            candidate.classList.remove('active');
        });
        document.getElementById('selected-candidate-display').classList.add('hidden');
        document.getElementById('btn-confirm').disabled = true;
        document.getElementById('final-confirm').classList.add('hidden');
    }
    function confirmVote() {
        document.getElementById('final-confirm').click();
    }
    function finalConfirmVote() {
        const btn = document.getElementById('final-confirm');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Encrypting Vote...';
        btn.disabled = true;
        document.getElementById('btn-confirm').disabled = true;
        // Record vote time
        const voteTime = new Date();
        document.getElementById('vote-time').textContent = 
            `${voteTime.getHours().toString().padStart(2, '0')}:${voteTime.getMinutes().toString().padStart(2, '0')}:${voteTime.getSeconds().toString().padStart(2, '0')}`;
        // Simulate blockchain recording
        setTimeout(() => {
            const blockchainTime = new Date();
            document.getElementById('blockchain-time').textContent = 
                `${blockchainTime.getHours().toString().padStart(2, '0')}:${blockchainTime.getMinutes().toString().padStart(2, '0')}:${blockchainTime.getSeconds().toString().padStart(2, '0')}`;
            document.getElementById('vote-success').classList.remove('hidden');
            document.querySelector('.voting-container').style.display = 'none';
            // Record DigiLocker access time (simulated earlier times)
            const now = new Date();
            const digilockerTime = new Date(now.getTime() - (4 * 60 * 1000) - (35 * 1000));
            const docVerifyTime = new Date(now.getTime() - (3 * 60 * 1000) - (50 * 1000));
            document.getElementById('digilocker-time').textContent = 
                `${digilockerTime.getHours().toString().padStart(2, '0')}:${digilockerTime.getMinutes().toString().padStart(2, '0')}:${digilockerTime.getSeconds().toString().padStart(2, '0')}`;
            document.getElementById('doc-verify-time').textContent = 
                `${docVerifyTime.getHours().toString().padStart(2, '0')}:${docVerifyTime.getMinutes().toString().padStart(2, '0')}:${docVerifyTime.getSeconds().toString().padStart(2, '0')}`;
            // Generate unique transaction ID
            const txId = 'TX-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
            document.getElementById('session-id').textContent = txId;
            // Stop any running camera streams
            stopFaceCamera();
            if (videoStream) {
                videoStream.getTracks().forEach(track => track.stop());
            }
        }, 3000);
    }
    function restartSimulation() {
        location.reload();
    }
    // =========================================
    // INITIALIZATION
    // =========================================
    console.log('EVM Simulation with Video-based Iris Authentication loaded successfully');
    console.log('Total Steps: 5 (DigiLocker, ID, Face, Video Iris Scan, Voting)');
});
