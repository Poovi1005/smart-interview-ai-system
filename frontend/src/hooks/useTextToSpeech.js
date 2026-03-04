export const useTextToSpeech = () => {
    const speak = (text, onEnd) => {
        if (!('speechSynthesis' in window)) {
            console.warn("Text-to-Speech API not supported.");
            if (onEnd) onEnd();
            return;
        }

        // Clear the queue to prioritize the new text
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        // Initialize voices, select a premium sounding English voice if possible
        const voices = window.speechSynthesis.getVoices();
        const premiumVoice = voices.find(v => v.lang.includes('en-GB') || v.lang.includes('en-US')) || voices[0];

        if (premiumVoice) {
            utterance.voice = premiumVoice;
        }

        utterance.rate = 1.0;
        utterance.pitch = 1.0;

        if (onEnd) {
            utterance.onend = onEnd;
        }

        window.speechSynthesis.speak(utterance);
    };

    const stop = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    };

    return { speak, stop };
};
