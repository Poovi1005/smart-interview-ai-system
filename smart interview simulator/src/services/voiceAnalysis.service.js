// Voice Analysis Service using Web Audio API
import { FILLER_WORDS, AUDIO_CONFIG } from '../utils/constants';

class VoiceAnalysisService {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.dataArray = null;
        this.isAnalyzing = false;
        this.audioData = [];
        this.silenceData = [];
        this.pitchData = [];
    }

    /**
     * Initialize audio context and analyser
     */
    async initialize(stream) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)({
            sampleRate: AUDIO_CONFIG.sampleRate
        });

        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = AUDIO_CONFIG.fftSize;

        this.microphone = this.audioContext.createMediaStreamSource(stream);
        this.microphone.connect(this.analyser);

        this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    }

    /**
     * Start voice analysis
     */
    start() {
        this.isAnalyzing = true;
        this.audioData = [];
        this.silenceData = [];
        this.pitchData = [];
        this.analyze();
    }

    /**
     * Stop voice analysis
     */
    stop() {
        this.isAnalyzing = false;
    }

    /**
     * Continuous analysis loop
     */
    analyze() {
        if (!this.isAnalyzing) return;

        this.analyser.getByteTimeDomainData(this.dataArray);

        // Calculate amplitude
        const amplitude = this.calculateAmplitude(this.dataArray);
        this.audioData.push(amplitude);

        // Detect silence
        const isSilent = amplitude < AUDIO_CONFIG.silenceThreshold;
        this.silenceData.push(isSilent ? 1 : 0);

        // Detect pitch
        const pitch = this.detectPitch(this.dataArray);
        if (pitch > 0) {
            this.pitchData.push(pitch);
        }

        requestAnimationFrame(() => this.analyze());
    }

    /**
     * Calculate amplitude from audio data
     */
    calculateAmplitude(data) {
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
            const normalized = (data[i] - 128) / 128;
            sum += normalized * normalized;
        }
        return Math.sqrt(sum / data.length);
    }

    /**
     * Detect pitch using autocorrelation
     */
    detectPitch(data) {
        const sampleRate = this.audioContext.sampleRate;
        const minFreq = 80; // Minimum human voice frequency
        const maxFreq = 400; // Maximum human voice frequency

        const minPeriod = Math.floor(sampleRate / maxFreq);
        const maxPeriod = Math.floor(sampleRate / minFreq);

        let bestCorrelation = 0;
        let bestPeriod = 0;

        for (let period = minPeriod; period < maxPeriod; period++) {
            let correlation = 0;
            for (let i = 0; i < data.length - period; i++) {
                const val1 = (data[i] - 128) / 128;
                const val2 = (data[i + period] - 128) / 128;
                correlation += val1 * val2;
            }

            if (correlation > bestCorrelation) {
                bestCorrelation = correlation;
                bestPeriod = period;
            }
        }

        if (bestCorrelation > 0.1 && bestPeriod > 0) {
            return sampleRate / bestPeriod;
        }
        return 0;
    }

    /**
     * Calculate pause duration
     */
    calculatePauseDuration() {
        const frameRate = 60; // Assuming 60 fps analysis
        const framesPerSecond = frameRate;

        let pauseFrames = 0;
        let currentPause = 0;

        for (let i = 0; i < this.silenceData.length; i++) {
            if (this.silenceData[i] === 1) {
                currentPause++;
            } else {
                if (currentPause >= AUDIO_CONFIG.minPauseDuration * framesPerSecond) {
                    pauseFrames += currentPause;
                }
                currentPause = 0;
            }
        }

        return pauseFrames / framesPerSecond;
    }

    /**
     * Calculate pitch variation (coefficient of variation)
     */
    calculatePitchVariation() {
        if (this.pitchData.length === 0) return 0;

        const mean = this.pitchData.reduce((a, b) => a + b, 0) / this.pitchData.length;
        const variance = this.pitchData.reduce((sum, pitch) => {
            return sum + Math.pow(pitch - mean, 2);
        }, 0) / this.pitchData.length;

        const stdDev = Math.sqrt(variance);
        return mean > 0 ? stdDev / mean : 0;
    }

    /**
     * Count filler words in transcript
     */
    countFillerWords(transcript) {
        const lowerTranscript = transcript.toLowerCase();
        let count = 0;

        FILLER_WORDS.forEach(filler => {
            const regex = new RegExp(`\\b${filler}\\b`, 'g');
            const matches = lowerTranscript.match(regex);
            count += matches ? matches.length : 0;
        });

        return count;
    }

    /**
     * Calculate speaking rate (words per minute)
     */
    calculateSpeakingRate(transcript, durationSeconds) {
        const words = transcript.split(/\s+/).filter(w => w.length > 0);
        const wordsPerMinute = (words.length / durationSeconds) * 60;
        return Math.round(wordsPerMinute);
    }

    /**
     * Get final metrics
     */
    getMetrics(transcript, durationSeconds) {
        const pauseDuration = this.calculatePauseDuration();
        const pitchVariation = this.calculatePitchVariation();
        const fillerWordCount = this.countFillerWords(transcript);
        const speakingRate = this.calculateSpeakingRate(transcript, durationSeconds);

        // Calculate volume consistency
        const avgAmplitude = this.audioData.reduce((a, b) => a + b, 0) / this.audioData.length;
        const volumeVariance = this.audioData.reduce((sum, amp) => {
            return sum + Math.pow(amp - avgAmplitude, 2);
        }, 0) / this.audioData.length;
        const volumeConsistency = 1 - Math.min(Math.sqrt(volumeVariance), 1);

        return {
            speakingRate,
            pauseDuration: Math.round(pauseDuration * 100) / 100,
            fillerWordCount,
            pitchVariation: Math.round(pitchVariation * 1000) / 1000,
            volumeConsistency: Math.round(volumeConsistency * 100) / 100
        };
    }

    /**
     * Cleanup
     */
    cleanup() {
        this.stop();
        if (this.microphone) {
            this.microphone.disconnect();
        }
        if (this.audioContext) {
            this.audioContext.close();
        }
    }
}

export default VoiceAnalysisService;
