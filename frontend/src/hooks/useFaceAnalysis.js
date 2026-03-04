import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export const useFaceAnalysis = (videoElement) => {
    const [isModelLoaded, setIsModelLoaded] = useState(false);
    const [faceData, setFaceData] = useState(null);
    const faceLandmarkerRef = useRef(null);
    const requestRef = useRef();

    useEffect(() => {
        const initFaceLandmarker = async () => {
            try {
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
                );

                faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
                        delegate: "GPU"
                    },
                    outputFaceBlendshapes: true,
                    runningMode: "VIDEO",
                    numFaces: 1
                });
                setIsModelLoaded(true);
            } catch (error) {
                console.error("Error loading MediaPipe FaceLandmarker:", error);
            }
        };

        initFaceLandmarker();

        return () => {
            if (faceLandmarkerRef.current) {
                faceLandmarkerRef.current.close();
            }
            cancelAnimationFrame(requestRef.current);
        };
    }, []);

    useEffect(() => {
        if (!isModelLoaded || !videoElement) return;

        let lastVideoTime = -1;

        const predictWebcam = () => {
            const startTimeMs = performance.now();

            if (videoElement.currentTime !== lastVideoTime) {
                lastVideoTime = videoElement.currentTime;
                if (faceLandmarkerRef.current) {
                    const results = faceLandmarkerRef.current.detectForVideo(videoElement, startTimeMs);

                    if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
                        // Process blendshapes for emotion/eye-contact approximations
                        const shapes = results.faceBlendshapes[0].categories;

                        // Very basic heuristic for eye contact: look left/right/up/down
                        const eyeLookDownLeft = shapes.find(s => s.categoryName === 'eyeLookDownLeft')?.score || 0;
                        const eyeLookDownRight = shapes.find(s => s.categoryName === 'eyeLookDownRight')?.score || 0;
                        const eyeLookUpLeft = shapes.find(s => s.categoryName === 'eyeLookUpLeft')?.score || 0;
                        const eyeLookUpRight = shapes.find(s => s.categoryName === 'eyeLookUpRight')?.score || 0;
                        const eyeLookInLeft = shapes.find(s => s.categoryName === 'eyeLookInLeft')?.score || 0;
                        const eyeLookInRight = shapes.find(s => s.categoryName === 'eyeLookInRight')?.score || 0;

                        // If all 'looking away' scores are low, user is likely looking at camera (eye contact)
                        const lookingAwayScore = eyeLookDownLeft + eyeLookDownRight + eyeLookUpLeft + eyeLookUpRight + eyeLookInLeft + eyeLookInRight;
                        const isEyeContact = lookingAwayScore < 0.6; // Threshold tuning needed

                        setFaceData({
                            isEyeContact,
                            lookingAwayScore,
                            timestamp: startTimeMs
                        });
                    } else {
                        setFaceData({ isFaceDetected: false });
                    }
                }
            }
            requestRef.current = requestAnimationFrame(predictWebcam);
        };

        // Wait until video is playing
        videoElement.addEventListener("loadeddata", predictWebcam);

        return () => {
            videoElement.removeEventListener("loadeddata", predictWebcam);
        };
    }, [isModelLoaded, videoElement]);

    return { isModelLoaded, faceData };
};
