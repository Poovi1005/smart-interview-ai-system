// Speech to Text Service using Web Speech API

class SpeechToTextService {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.transcript = '';
        this.interimTranscript = '';
        this.onTranscriptUpdate = null;
        this.onFinalTranscript = null;
    }

    /**
     * Initialize speech recognition
     */
    initialize() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.error('Speech Recognition not supported in this browser');
            return false;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        this.recognition.maxAlternatives = 1;

        this.recognition.onresult = (event) => {
            let interim = '';
            let final = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;

                if (event.results[i].isFinal) {
                    final += transcript + ' ';
                } else {
                    interim += transcript;
                }
            }

            if (final) {
                this.transcript += final;
                if (this.onFinalTranscript) {
                    this.onFinalTranscript(final.trim());
                }
            }

            this.interimTranscript = interim;

            if (this.onTranscriptUpdate) {
                this.onTranscriptUpdate({
                    final: this.transcript,
                    interim: this.interimTranscript
                });
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            if (event.error === 'no-speech') {
                // Restart if no speech detected
                if (this.isListening) {
                    this.recognition.start();
                }
            }
        };

        this.recognition.onend = () => {
            // Restart if still supposed to be listening
            if (this.isListening) {
                this.recognition.start();
            }
        };

        return true;
    }

    /**
     * Start listening
     */
    start(onTranscriptUpdate, onFinalTranscript) {
        if (!this.recognition) {
            const initialized = this.initialize();
            if (!initialized) return false;
        }

        this.onTranscriptUpdate = onTranscriptUpdate;
        this.onFinalTranscript = onFinalTranscript;
        this.transcript = '';
        this.interimTranscript = '';
        this.isListening = true;

        try {
            this.recognition.start();
            return true;
        } catch (error) {
            console.error('Error starting speech recognition:', error);
            return false;
        }
    }

    /**
     * Stop listening
     */
    stop() {
        this.isListening = false;
        if (this.recognition) {
            this.recognition.stop();
        }
        return this.transcript;
    }

    /**
     * Get current transcript
     */
    getTranscript() {
        return this.transcript;
    }

    /**
     * Get interim transcript
     */
    getInterimTranscript() {
        return this.interimTranscript;
    }

    /**
     * Reset transcript
     */
    reset() {
        this.transcript = '';
        this.interimTranscript = '';
    }
}

export default SpeechToTextService;
