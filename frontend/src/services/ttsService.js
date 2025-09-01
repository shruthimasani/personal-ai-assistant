class TTSService {
    constructor() {
        this.speechSynthesis = window.speechSynthesis;
        this.isEnabled = true;
        this.voice = null;
        this.rate = 1.0;
        this.pitch = 1.0;
        this.volume = 1.0;
        
        this.init();
    }

    init() {
        // Wait for voices to load
        if (this.speechSynthesis.onvoiceschanged !== undefined) {
            this.speechSynthesis.onvoiceschanged = () => {
                this.setDefaultVoice();
            };
        }
        
        // Set default voice
        this.setDefaultVoice();
    }

    setDefaultVoice() {
        const voices = this.speechSynthesis.getVoices();
        // Prefer English voices
        const englishVoice = voices.find(voice => 
            voice.lang.startsWith('en') && voice.default
        ) || voices.find(voice => 
            voice.lang.startsWith('en')
        ) || voices[0];
        
        if (englishVoice) {
            this.voice = englishVoice;
        }
    }

    speak(text, options = {}) {
        if (!this.isEnabled || !text) return;

        // Stop any current speech
        this.stop();

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Apply voice settings
        utterance.voice = options.voice || this.voice;
        utterance.rate = options.rate || this.rate;
        utterance.pitch = options.pitch || this.pitch;
        utterance.volume = options.volume || this.volume;
        
        // Add event listeners
        utterance.onstart = () => {
            if (options.onStart) options.onStart();
        };
        
        utterance.onend = () => {
            if (options.onEnd) options.onEnd();
        };
        
        utterance.onerror = (event) => {
            console.error('TTS Error:', event);
            if (options.onError) options.onError(event);
        };

        this.speechSynthesis.speak(utterance);
    }

    stop() {
        if (this.speechSynthesis.speaking) {
            this.speechSynthesis.cancel();
        }
    }

    pause() {
        if (this.speechSynthesis.speaking) {
            this.speechSynthesis.pause();
        }
    }

    resume() {
        if (this.speechSynthesis.paused) {
            this.speechSynthesis.resume();
        }
    }

    toggle() {
        this.isEnabled = !this.isEnabled;
        if (!this.isEnabled) {
            this.stop();
        }
        return this.isEnabled;
    }

    setVoice(voice) {
        this.voice = voice;
    }

    setRate(rate) {
        this.rate = Math.max(0.1, Math.min(10, rate));
    }

    setPitch(pitch) {
        this.pitch = Math.max(0, Math.min(2, pitch));
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
    }

    getVoices() {
        return this.speechSynthesis.getVoices();
    }

    isSupported() {
        return 'speechSynthesis' in window;
    }
}

// Create singleton instance
const ttsService = new TTSService();

export default ttsService;
