import { useState, useEffect, useRef, useCallback } from 'react';

export const useSpeechAnalysis = (lang = 'en-IN') => {
    const [transcript, setTranscript] = useState('');
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.lang = lang; // 'en-IN' works fairly well for Tanglish

            recognitionRef.current.onresult = (event) => {
                let finalTranscript = '';
                let interimTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                if (finalTranscript) {
                    setTranscript(prev => (prev + ' ' + finalTranscript).trim());
                }
                // We could also expose interimTranscript to state if we want real-time "live text" effect
            };

            recognitionRef.current.onerror = (event) => {
                console.error("Speech recognition error:", event.error);
                if (event.error !== 'no-speech') {
                    setIsListening(false);
                }
            };

            recognitionRef.current.onend = () => {
                // The browser might shut off continuous listening after a while of silence
                setIsListening(false);
            };
        } else {
            console.warn("Speech Recognition Browser API not supported.");
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [lang]);

    const startListening = useCallback(() => {
        setIsListening(true);
        if (recognitionRef.current) {
            try {
                recognitionRef.current.start();
            } catch (e) {
                // Handle "already started" errors gracefully
            }
        }
    }, []);

    const stopListening = useCallback(() => {
        setIsListening(false);
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
    }, []);

    const resetTranscript = useCallback(() => setTranscript(''), []);

    return { transcript, isListening, startListening, stopListening, resetTranscript };
};
