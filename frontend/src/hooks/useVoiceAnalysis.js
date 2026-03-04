import { useState, useEffect, useRef } from 'react';

export const useVoiceAnalysis = (stream) => {
    const [voiceMetrics, setVoiceMetrics] = useState({
        volume: 0,
        isSpeaking: false,
        wordsPerMinuteEstimation: 0, // Mock calculation for now
    });

    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const sourceRef = useRef(null);
    const requestRef = useRef(null);

    // Track speaking chunks
    const speakingChunksRef = useRef(0);
    const lastTimeRef = useRef(Date.now());

    useEffect(() => {
        if (!stream) return;

        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();

        // Smoothness and FFT size
        analyserRef.current.smoothingTimeConstant = 0.8;
        analyserRef.current.fftSize = 1024;

        sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
        sourceRef.current.connect(analyserRef.current);

        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

        const updateMetrics = () => {
            analyserRef.current.getByteFrequencyData(dataArray);

            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i];
            }
            const averageVolume = sum / dataArray.length;
            const isSpeakingNow = averageVolume > 15; // Threshold

            // Basic WPM estimation tracking pulses
            if (isSpeakingNow) {
                speakingChunksRef.current += 1;
            }

            const now = Date.now();
            // Every 5 seconds, recalculate arbitrary WPM metric
            if (now - lastTimeRef.current > 5000) {
                const estimatedWPM = (speakingChunksRef.current / 50) * 120; // Heuristic
                setVoiceMetrics(prev => ({ ...prev, wordsPerMinuteEstimation: Math.min(Math.round(estimatedWPM), 200) }));
                speakingChunksRef.current = 0;
                lastTimeRef.current = now;
            }

            setVoiceMetrics(prev => ({
                ...prev,
                volume: averageVolume,
                isSpeaking: isSpeakingNow
            }));

            requestRef.current = requestAnimationFrame(updateMetrics);
        };

        updateMetrics();

        return () => {
            cancelAnimationFrame(requestRef.current);
            if (sourceRef.current) sourceRef.current.disconnect();
            if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
                audioContextRef.current.close();
            }
        };
    }, [stream]);

    return voiceMetrics;
};
