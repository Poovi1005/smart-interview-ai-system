// Face Analysis Service using MediaPipe Face Mesh
import { FaceMesh } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';

class FaceAnalysisService {
    constructor() {
        this.faceMesh = null;
        this.camera = null;
        this.landmarks = [];
        this.isAnalyzing = false;
        this.metrics = {
            eyeContactFrames: 0,
            totalFrames: 0,
            headMovements: [],
            smileCount: 0,
            emotions: {
                neutral: 0,
                happy: 0,
                confident: 0,
                nervous: 0
            }
        };
    }

    /**
     * Initialize MediaPipe Face Mesh
     */
    async initialize(videoElement, onResults) {
        this.faceMesh = new FaceMesh({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
            }
        });

        this.faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.faceMesh.onResults((results) => {
            this.processResults(results);
            if (onResults) onResults(results);
        });

        if (videoElement) {
            this.camera = new Camera(videoElement, {
                onFrame: async () => {
                    if (this.isAnalyzing) {
                        await this.faceMesh.send({ image: videoElement });
                    }
                },
                width: 640,
                height: 480
            });
        }
    }

    /**
     * Start face analysis
     */
    async start() {
        this.isAnalyzing = true;
        this.resetMetrics();
        if (this.camera) {
            await this.camera.start();
        }
    }

    /**
     * Stop face analysis
     */
    stop() {
        this.isAnalyzing = false;
        if (this.camera) {
            this.camera.stop();
        }
    }

    /**
     * Reset metrics
     */
    resetMetrics() {
        this.metrics = {
            eyeContactFrames: 0,
            totalFrames: 0,
            headMovements: [],
            smileCount: 0,
            emotions: {
                neutral: 0,
                happy: 0,
                confident: 0,
                nervous: 0
            }
        };
        this.landmarks = [];
    }

    /**
     * Process face mesh results
     */
    processResults(results) {
        if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
            return;
        }

        const landmarks = results.multiFaceLandmarks[0];
        this.landmarks.push(landmarks);
        this.metrics.totalFrames++;

        // Analyze eye contact
        if (this.isLookingForward(landmarks)) {
            this.metrics.eyeContactFrames++;
        }

        // Track head movement
        this.trackHeadMovement(landmarks);

        // Detect smile
        if (this.detectSmile(landmarks)) {
            this.metrics.smileCount++;
        }

        // Analyze emotion
        this.analyzeEmotion(landmarks);
    }

    /**
     * Check if user is looking forward (eye contact)
     */
    isLookingForward(landmarks) {
        // Key landmarks: left eye (33), right eye (263), nose tip (1)
        const leftEye = landmarks[33];
        const rightEye = landmarks[263];
        const nose = landmarks[1];

        // Check if eyes are aligned with nose (looking forward)
        const threshold = 0.05;
        const leftEyeZ = Math.abs(leftEye.z - nose.z);
        const rightEyeZ = Math.abs(rightEye.z - nose.z);

        return leftEyeZ < threshold && rightEyeZ < threshold;
    }

    /**
     * Track head movement for stability analysis
     */
    trackHeadMovement(landmarks) {
        if (this.landmarks.length < 2) return;

        const prevLandmarks = this.landmarks[this.landmarks.length - 2];
        const currentNose = landmarks[1];
        const prevNose = prevLandmarks[1];

        const dx = currentNose.x - prevNose.x;
        const dy = currentNose.y - prevNose.y;
        const movement = Math.sqrt(dx * dx + dy * dy);

        this.metrics.headMovements.push(movement);
    }

    /**
     * Detect smile based on mouth landmarks
     */
    detectSmile(landmarks) {
        // Mouth landmarks: left corner (61), right corner (291), top (13)
        const leftMouth = landmarks[61];
        const rightMouth = landmarks[291];
        const topMouth = landmarks[13];
        const bottomMouth = landmarks[14];

        const mouthWidth = Math.abs(rightMouth.x - leftMouth.x);
        const mouthHeight = Math.abs(bottomMouth.y - topMouth.y);

        // Smile ratio threshold
        return mouthWidth / mouthHeight > 2.5;
    }

    /**
     * Analyze emotion based on facial features
     */
    analyzeEmotion(landmarks) {
        const isSmiling = this.detectSmile(landmarks);
        const eyebrowPosition = this.getEyebrowPosition(landmarks);

        if (isSmiling && eyebrowPosition > 0) {
            this.metrics.emotions.happy++;
        } else if (isSmiling) {
            this.metrics.emotions.confident++;
        } else if (eyebrowPosition < -0.01) {
            this.metrics.emotions.nervous++;
        } else {
            this.metrics.emotions.neutral++;
        }
    }

    /**
     * Get eyebrow position (raised = positive, lowered = negative)
     */
    getEyebrowPosition(landmarks) {
        const leftEyebrow = landmarks[70];
        const rightEyebrow = landmarks[300];
        const leftEye = landmarks[33];
        const rightEye = landmarks[263];

        const leftDistance = leftEyebrow.y - leftEye.y;
        const rightDistance = rightEyebrow.y - rightEye.y;

        return (leftDistance + rightDistance) / 2;
    }

    /**
     * Get final metrics for the session
     */
    getMetrics() {
        const eyeContactPercentage = this.metrics.totalFrames > 0
            ? (this.metrics.eyeContactFrames / this.metrics.totalFrames) * 100
            : 0;

        const headStability = this.metrics.headMovements.length > 0
            ? this.metrics.headMovements.reduce((a, b) => a + b, 0) / this.metrics.headMovements.length
            : 0;

        const smileFrequency = this.metrics.totalFrames > 0
            ? (this.metrics.smileCount / this.metrics.totalFrames) * 100
            : 0;

        const totalEmotionFrames = Object.values(this.metrics.emotions).reduce((a, b) => a + b, 0);
        const emotionDistribution = {
            neutral: totalEmotionFrames > 0 ? this.metrics.emotions.neutral / totalEmotionFrames : 0,
            happy: totalEmotionFrames > 0 ? this.metrics.emotions.happy / totalEmotionFrames : 0,
            confident: totalEmotionFrames > 0 ? this.metrics.emotions.confident / totalEmotionFrames : 0,
            nervous: totalEmotionFrames > 0 ? this.metrics.emotions.nervous / totalEmotionFrames : 0
        };

        return {
            eyeContactPercentage: Math.round(eyeContactPercentage * 100) / 100,
            headStability: Math.round(headStability * 10000) / 10000,
            smileFrequency: Math.round(smileFrequency * 100) / 100,
            emotionDistribution
        };
    }
}

export default FaceAnalysisService;
