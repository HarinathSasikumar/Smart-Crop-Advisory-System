import { useState, useRef, useEffect } from 'react';
import speechService from '../services/speechService.js';
import translations from '../data/translations.js';
import { useApp } from '../store/appStore.jsx';
import toast from 'react-hot-toast';
import './VoiceAssistant.css';

const QUICK_QUESTIONS = [
  { icon: '🌤️', key: 'askWeather' },
  { icon: '🌾', key: 'askCrop' },
  { icon: '💧', key: 'askIrrigation' },
  { icon: '🐛', key: 'askPest' },
];

const VoiceAssistant = () => {
  const { weather, language, setLanguage } = useApp();
  const [messages, setMessages]   = useState([]);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking]   = useState(false);
  const [inputText, setInputText] = useState('');
  const [waveActive, setWaveActive] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const t = translations[language] || translations.en;

  // Set language on service
  useEffect(() => {
    speechService.setLanguage(language);
  }, [language]);

  // Greeting on mount / language change
  useEffect(() => {
    if (messages.length === 0 || messages[messages.length - 1]?.type !== 'assistant') {
      addMessage('assistant', t.greeting);
      speakText(t.greeting);
    }
  }, [language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const addMessage = (type, text) => {
    setMessages(prev => [...prev, {
      type,
      text,
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    }]);
  };

  const speakText = (text) => {
    if (!speechService.isSynthesisSupported()) return;
    setSpeaking(true);
    setWaveActive(true);
    speechService.speak(text, () => {
      setSpeaking(false);
      setWaveActive(false);
    });
  };

  const handleVoiceInput = () => {
    if (!speechService.isSupported()) {
      toast.error('Voice recognition not supported. Please use Chrome browser.');
      return;
    }
    if (listening) {
      speechService.stopListening();
      setListening(false);
      return;
    }

    setListening(true);
    setWaveActive(true);
    toast('🎤 Listening… speak now', { duration: 2000 });

    speechService.startListening(
      (transcript) => {
        setListening(false);
        setWaveActive(false);
        addMessage('user', transcript);
        handleResponse(transcript);
      },
      (err) => {
        setListening(false);
        setWaveActive(false);
        toast.error(err);
      },
      () => { setListening(false); setWaveActive(false); }
    );
  };

  const handleTextSend = () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText('');
    addMessage('user', text);
    handleResponse(text);
  };

  const handleQuickQuestion = (key) => {
    const question = t[key];
    addMessage('user', question);
    handleResponse(question);
  };

  const handleResponse = (query) => {
    setTimeout(() => {
      const response = speechService.generateResponse(query, weather, language);
      addMessage('assistant', response);
      speakText(response);
    }, 500);
  };

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setMessages([]);
    speechService.stopSpeaking();
    setSpeaking(false);
    setWaveActive(false);
  };

  const handleStopSpeaking = () => {
    speechService.stopSpeaking();
    setSpeaking(false);
    setWaveActive(false);
  };

  return (
    <div className="page-wrapper voice-page">
      <div className="page-header">
        <h1>🤖 Voice Assistant</h1>
        <p>Ask farming questions in your language</p>
      </div>

      {/* Language Selector */}
      <div className="lang-picker">
        {Object.values(translations).map(lang => (
          <button
            key={lang.code}
            id={`lang-${lang.code}`}
            className={`lang-btn ${language === lang.code ? 'active' : ''}`}
            onClick={() => handleLanguageChange(lang.code)}
          >
            <span>{lang.flag}</span>
            <span>{lang.name}</span>
          </button>
        ))}
      </div>

      {/* Voice Orb */}
      <div className="voice-orb-container">
        <div className={`voice-orb ${listening ? 'listening' : ''} ${speaking ? 'speaking' : ''}`}
          onClick={handleVoiceInput}
          id="voice-orb"
          role="button"
          aria-label={listening ? 'Stop Listening' : 'Start Listening'}
        >
          <div className="orb-waves">
            {[1,2,3].map(i => (
              <div
                key={i}
                className={`orb-wave ${waveActive ? 'active' : ''}`}
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
          <div className="orb-core">
            <span className="orb-icon">
              {listening ? '🎤' : speaking ? '🔊' : '🤖'}
            </span>
          </div>
        </div>
        <p className="orb-status">
          {listening ? 'Listening… speak now' : speaking ? 'Speaking…' : 'Tap to speak'}
        </p>
        {speaking && (
          <button className="btn btn-secondary stop-btn" onClick={handleStopSpeaking} id="btn-stop-speaking">
            ⏹️ Stop
          </button>
        )}
      </div>

      {/* Quick Questions */}
      <div className="section-header">
        <h2>⚡ Quick Questions</h2>
      </div>
      <div className="quick-questions">
        {QUICK_QUESTIONS.map(q => (
          <button
            key={q.key}
            id={`quick-${q.key}`}
            className="quick-q-btn glass-card"
            onClick={() => handleQuickQuestion(q.key)}
          >
            <span className="quick-q-icon">{q.icon}</span>
            <span className="quick-q-text">{t[q.key]}</span>
          </button>
        ))}
      </div>

      {/* Chat Messages */}
      {messages.length > 0 && (
        <div className="chat-section">
          <div className="section-header">
            <h2>💬 Conversation</h2>
            <button
              className="btn-icon"
              onClick={() => { setMessages([]); speechService.stopSpeaking(); }}
              id="btn-clear-chat"
              title="Clear conversation"
            >
              🗑️
            </button>
          </div>
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`chat-bubble ${msg.type} fade-in-up`}
                style={{ animationDelay: `${i * 20}ms` }}
              >
                <div className="bubble-avatar">
                  {msg.type === 'user' ? '👨‍🌾' : '🤖'}
                </div>
                <div className="bubble-content">
                  <p className="bubble-text">{msg.text}</p>
                  <span className="bubble-time">{msg.time}</span>
                </div>
                {msg.type === 'assistant' && (
                  <button
                    className="bubble-replay"
                    onClick={() => speakText(msg.text)}
                    title="Replay"
                    aria-label="Replay this message"
                  >
                    🔊
                  </button>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
      )}

      {/* Text Input */}
      <div className="text-input-bar">
        <input
          ref={inputRef}
          type="text"
          id="voice-text-input"
          className="form-input"
          placeholder={`Type in ${t.name}…`}
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleTextSend()}
        />
        <button
          id="btn-text-send"
          className="btn btn-primary"
          onClick={handleTextSend}
          disabled={!inputText.trim()}
        >
          ➤
        </button>
      </div>

      {/* Browser Support Notice */}
      {!speechService.isSupported() && (
        <div className="support-notice">
          ⚠️ Voice recognition works best in Chrome. Text input is always available.
        </div>
      )}
    </div>
  );
};

export default VoiceAssistant;
