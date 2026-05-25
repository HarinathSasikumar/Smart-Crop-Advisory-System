// Speech Service — Web Speech API wrapper for voice assistant
import translations from '../data/translations.js';

class SpeechService {
  constructor() {
    this.synthesis = window.speechSynthesis || null;
    this.recognition = null;
    this.currentLang = 'en';
    this.isListening = false;
    this.voices = [];
    this._loadVoices();
  }

  _loadVoices() {
    if (!this.synthesis) return;
    this.voices = this.synthesis.getVoices();
    if (this.voices.length === 0) {
      this.synthesis.addEventListener('voiceschanged', () => {
        this.voices = this.synthesis.getVoices();
      });
    }
  }

  setLanguage(langCode) {
    this.currentLang = langCode;
  }

  /**
   * Speak text in the current language
   */
  speak(text, onEnd) {
    if (!this.synthesis) {
      console.warn('Speech synthesis not supported');
      onEnd?.();
      return;
    }

    this.synthesis.cancel(); // Stop any ongoing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = this._getBCP47(this.currentLang);
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try to find a preferred voice
    const preferred = this.voices.find(v =>
      v.lang.startsWith(this._getBCP47(this.currentLang).split('-')[0])
    );
    if (preferred) utterance.voice = preferred;

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    this.synthesis.speak(utterance);
  }

  /**
   * Stop speaking
   */
  stopSpeaking() {
    this.synthesis?.cancel();
  }

  /**
   * Start voice recognition
   */
  startListening(onResult, onError, onEnd) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      onError?.('Speech recognition not supported in this browser. Please use Chrome.');
      return;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.lang = this._getBCP47(this.currentLang);
    this.recognition.interimResults = false;
    this.recognition.maxAlternatives = 1;
    this.isListening = true;

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      this.isListening = false;
      onResult?.(transcript);
    };

    this.recognition.onerror = (event) => {
      this.isListening = false;
      onError?.(event.error === 'not-allowed'
        ? 'Microphone access denied. Please allow microphone permission.'
        : 'Could not understand. Please try again.');
    };

    this.recognition.onend = () => {
      this.isListening = false;
      onEnd?.();
    };

    this.recognition.start();
  }

  /**
   * Stop listening
   */
  stopListening() {
    this.recognition?.stop();
    this.isListening = false;
  }

  /**
   * Generate contextual farming response
   */
  generateResponse(query, weatherData, lang = 'en') {
    const t = translations[lang] || translations.en;
    const q = query.toLowerCase();

    if (q.includes('weather') || q.includes('मौसम') || q.includes('வானிலை') || q.includes('వాతావరణ') || q.includes('ಹವಾಮಾನ')) {
      if (!weatherData) return this._t(lang, 'no_weather');
      return t.responses.weather
        .replace('{temp}', weatherData.temperature)
        .replace('{desc}', weatherData.description)
        .replace('{humidity}', weatherData.humidity)
        .replace('{rating}', weatherData.farmingRating);
    }

    if (q.includes('crop') || q.includes('grow') || q.includes('फसल') || q.includes('பயிர்') || q.includes('పంట') || q.includes('ಬೆಳೆ')) {
      return t.responses.crop
        .replace('{soil}', 'loam')
        .replace('{season}', 'kharif')
        .replace('{crops}', 'Rice, Maize, and Soybean');
    }

    if (q.includes('water') || q.includes('irrigat') || q.includes('पानी') || q.includes('தண்ணீர்') || q.includes('నీర') || q.includes('ನೀರ')) {
      return t.responses.irrigation
        .replace('{crop}', 'rice')
        .replace('{water}', '150')
        .replace('{weather}', weatherData?.description || 'current')
        .replace('{advice}', 'reduce irrigation by 20% as recent rainfall has been noted.');
    }

    if (q.includes('pest') || q.includes('insect') || q.includes('कीट') || q.includes('பூச்சி') || q.includes('చీడ') || q.includes('ಕೀಟ')) {
      return t.responses.pest
        .replace('{level}', 'moderate')
        .replace('{pests}', 'aphids and stem borers');
    }

    if (q.includes('hello') || q.includes('hi') || q.includes('नमस्') || q.includes('வணக்கம்')) {
      return t.greeting;
    }

    return `${t.greeting} You asked: "${query}". For detailed advice, please check the specific advisory sections.`;
  }

  _t(lang, key) {
    const msgs = {
      no_weather: {
        en: 'Weather data is not available yet. Please allow location access.',
        hi: 'मौसम डेटा अभी उपलब्ध नहीं है। कृपया स्थान अनुमति दें।',
        ta: 'வானிலை தரவு இன்னும் இல்லை. தயவுசெய்து இருப்பிட அணுகலை அனுமதிக்கவும்.',
        te: 'వాతావరణ డేటా ఇంకా అందుబాటులో లేదు.',
        kn: 'ಹವಾಮಾನ ಡೇಟಾ ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ.',
      }
    };
    return msgs[key]?.[lang] || msgs[key]?.en || '';
  }

  _getBCP47(code) {
    const map = { en: 'en-IN', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN', kn: 'kn-IN' };
    return map[code] || 'en-IN';
  }

  isSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  isSynthesisSupported() {
    return !!window.speechSynthesis;
  }
}

export const speechService = new SpeechService();
export default speechService;
