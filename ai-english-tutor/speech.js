// speech.js — Speech-to-Text (STT) and Text-to-Speech (TTS) Browser Wrappers

class SpeechService {
    constructor() {
        this.synth = window.speechSynthesis;
        this.Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognitionInstance = null;
        this.isSpeaking = false;
        this.isListening = false;
        this.preferredVoice = null;

        // Load voices asynchronously
        if (this.synth) {
            this.loadVoices();
            if (this.synth.onvoiceschanged !== undefined) {
                this.synth.onvoiceschanged = () => this.loadVoices();
            }
        }
    }

    loadVoices() {
        const voices = this.synth.getVoices();
        // Look for Google US English or natural-sounding English voice
        this.preferredVoice = voices.find(voice => 
            voice.lang.includes("en-US") && voice.name.toLowerCase().includes("google")
        ) || voices.find(voice => 
            voice.lang.includes("en-") && (voice.name.toLowerCase().includes("natural") || voice.name.toLowerCase().includes("aria") || voice.name.toLowerCase().includes("zira"))
        ) || voices.find(voice => 
            voice.lang.startsWith("en")
        ) || voices[0];
    }

    /**
     * Text to Speech
     * @param {string} text The text to read aloud
     * @param {function} onStart Triggered when speech starts
     * @param {function} onEnd Triggered when speech ends
     */
    speak(text, onStart, onEnd) {
        if (!this.synth) {
            console.warn("Speech synthesis not supported in this browser.");
            if (onEnd) onEnd();
            return;
        }

        this.stopSpeaking();

        let cleanText = text;

        // Extract and format grammar correction for speaking out loud
        const correctionMatch = cleanText.match(/\[CORRECTION:\s*(.*?)\]/i);
        if (correctionMatch) {
            let correctionText = correctionMatch[1];
            // Strip the native hint from the spoken text so it doesn't try to synthesize non-English text
            correctionText = correctionText.replace(/\[HINT:\s*.*?\]/i, "").trim();
            cleanText = cleanText.replace(/\[CORRECTION:\s*.*?\]/i, `Let's make a quick grammar correction. ${correctionText}. `);
        } else {
            const smallFixMatch = cleanText.match(/\[💬\s*Small fix:\s*(.*?)\]/i) || cleanText.match(/\[Small fix:\s*(.*?)\]/i);
            if (smallFixMatch) {
                const fixText = smallFixMatch[1];
                cleanText = cleanText.replace(/\[(?:💬\s*)?Small fix:\s*.*?\]/i, `Let's make a quick grammar correction. ${fixText}. `);
            }
        }

        // Strip other bracket tags and double asterisks
        cleanText = cleanText.replace(/\[✓.*?\]|\[💬.*?\]|\[.*?\]/g, "")
                             .replace(/\*\*/g, "")
                             .trim();

        const utterance = new SpeechSynthesisUtterance(cleanText);
        if (this.preferredVoice) {
            utterance.voice = this.preferredVoice;
        }
        utterance.rate = 1.0; // natural speed
        utterance.pitch = 1.0;

        utterance.onstart = () => {
            this.isSpeaking = true;
            if (onStart) onStart();
        };

        utterance.onend = () => {
            this.isSpeaking = false;
            if (onEnd) onEnd();
        };

        utterance.onerror = (event) => {
            console.error("SpeechSynthesis error:", event);
            this.isSpeaking = false;
            if (onEnd) onEnd();
        };

        this.synth.speak(utterance);
    }

    stopSpeaking() {
        if (this.synth) {
            this.synth.cancel();
            this.isSpeaking = false;
        }
    }

    /**
     * Speech to Text
     * @param {function} onResult Callback for final transcript text
     * @param {function} onEnd Callback when recognition stops
     * @param {function} onError Callback for speech errors
     * @param {function} onIntermediate Callback for real-time speech hypotheses
     */
    startListening(onResult, onEnd, onError, onIntermediate) {
        if (!this.Recognition) {
            console.warn("Speech recognition not supported in this browser.");
            if (onError) onError("Not supported");
            return;
        }

        if (this.isListening) {
            this.stopListening();
        }

        this.recognitionInstance = new this.Recognition();
        this.recognitionInstance.lang = "en-US";
        this.recognitionInstance.interimResults = true;
        this.recognitionInstance.maxAlternatives = 1;
        this.recognitionInstance.continuous = false;

        this.recognitionInstance.onstart = () => {
            this.isListening = true;
        };

        this.recognitionInstance.onresult = (event) => {
            let interimTranscript = "";
            let finalTranscript = "";

            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                } else {
                    interimTranscript += event.results[i][0].transcript;
                }
            }

            if (onIntermediate && interimTranscript) {
                onIntermediate(interimTranscript);
            }

            if (finalTranscript && onResult) {
                onResult(finalTranscript.trim());
            }
        };

        this.recognitionInstance.onerror = (event) => {
            console.error("Speech recognition error:", event.error);
            this.isListening = false;
            if (onError) onError(event.error);
        };

        this.recognitionInstance.onend = () => {
            this.isListening = false;
            if (onEnd) onEnd();
        };

        try {
            this.recognitionInstance.start();
        } catch (e) {
            console.error("Failed to start speech recognition:", e);
            if (onError) onError(e.message);
        }
    }

    stopListening() {
        if (this.recognitionInstance && this.isListening) {
            this.recognitionInstance.stop();
            this.isListening = false;
        }
    }

    get isSTTSupported() {
        return !!this.Recognition;
    }

    get isTTSSupported() {
        return !!this.synth;
    }
}

export const speechService = new SpeechService();
export default speechService;
