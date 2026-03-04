// Text to Speech Service using Web Speech API

class TextToSpeechService {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voices = [];
        this.selectedVoice = null;
    }

    /**
     * Initialize voices
     */
    init() {
        return new Promise((resolve) => {
            const loadVoices = () => {
                this.voices = this.synth.getVoices();
                if (this.voices.length > 0) {
                    // Try to find a good English voice
                    // Priority: Google US English -> Microsoft Zira -> First English voice
                    this.selectedVoice = this.voices.find(v => v.name.includes('Google US English')) ||
                        this.voices.find(v => v.name.includes('Zira')) ||
                        this.voices.find(v => v.lang.startsWith('en')) ||
                        this.voices[0];
                    resolve(true);
                }
            };

            if (this.synth.onvoiceschanged !== undefined) {
                this.synth.onvoiceschanged = loadVoices;
            }
            loadVoices();
        });
    }

    /**
     * Speak text
     */
    speak(text, onStart, onEnd) {
        if (this.synth.speaking) {
            console.warn('Already speaking. Cancelling current speech.');
            this.cancel();
        }

        const utterance = new SpeechSynthesisUtterance(text);

        if (this.selectedVoice) {
            utterance.voice = this.selectedVoice;
        }

        // Tweak properties for more natural sound
        utterance.rate = 0.95; // Slightly slower
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        utterance.onstart = () => {
            if (onStart) onStart();
        };

        utterance.onend = () => {
            if (onEnd) onEnd();
        };

        utterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            if (onEnd) onEnd(); // Ensure flow continues even on error
        };

        this.synth.speak(utterance);
    }

    /**
     * Stop speaking
     */
    stop() {
        if (this.synth.speaking) {
            this.synth.pause();
        }
    }

    /**
     * Cancel speech
     */
    cancel() {
        this.synth.cancel();
    }
}

export default new TextToSpeechService();
