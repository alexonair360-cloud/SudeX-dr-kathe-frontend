import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import './App.css';
import Login from './auth/Login';
import Register from './auth/Register';
import api, { API_BASE_URL } from './api/axios';
import SplashScreenComponent from './components/SplashScreen';
import { SplashScreen } from '@capacitor/splash-screen';

const AudioPlayerModal = ({ audio, onClose, onNext, onPrev, hasNext, hasPrev }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const audioRef = useRef(new Audio(`${API_BASE_URL}/outputs/${audio.audio_path.split(/[\\/]/).pop()}`));

  useEffect(() => {
    const currentAudio = audioRef.current;

    // Reset and load new audio file when audio prop changes
    currentAudio.pause();
    currentAudio.src = `${API_BASE_URL}/outputs/${audio.audio_path.split(/[\\/]/).pop()}`;
    currentAudio.playbackRate = playbackRate;
    currentAudio.load();
    if (isPlaying) currentAudio.play();

    const onEnded = () => setIsPlaying(false);
    const onTimeUpdate = () => setCurrentTime(currentAudio.currentTime);
    const onLoadedMetadata = () => setDuration(currentAudio.duration);

    currentAudio.addEventListener('ended', onEnded);
    currentAudio.addEventListener('timeupdate', onTimeUpdate);
    currentAudio.addEventListener('loadedmetadata', onLoadedMetadata);

    return () => {
      currentAudio.pause();
      currentAudio.removeEventListener('ended', onEnded);
      currentAudio.removeEventListener('timeupdate', onTimeUpdate);
      currentAudio.removeEventListener('loadedmetadata', onLoadedMetadata);
    };
  }, [audio]);

  useEffect(() => {
    audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  const togglePlay = () => {
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const handlePlaybackRateChange = (e) => {
    setPlaybackRate(parseFloat(e.target.value));
  };

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button className="icon-button close-modal" onClick={onClose}>
          <span className="material-icons-round">close</span>
        </button>

        <div className="ai-player-header">
          <div className="artwork-large">
            <span className="material-icons-round">mic_external_on</span>
          </div>
          <h2 className="ai-player-title">Now Narrating</h2>
          <p className="ai-player-text">"{audio.text.length > 80 ? audio.text.substring(0, 80) + '...' : audio.text}"</p>
        </div>

        <div className="player-progress-area">
          <input
            type="range"
            className="player-seeker"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
          />
          <div className="time-labels">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="player-controls">
          <div className="main-controls">
            <button className="prev-next-btn" onClick={onPrev} disabled={!hasPrev}>
              <span className="material-icons-round">skip_previous</span>
            </button>
            <button className="control-btn-large" onClick={togglePlay}>
              <span className="material-icons-round">
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>
            <button className="prev-next-btn" onClick={onNext} disabled={!hasNext}>
              <span className="material-icons-round">skip_next</span>
            </button>
          </div>

          <div className="player-settings">
            <div className="player-setting-item">
              <span className="setting-label">VOICE</span>
              <span className="setting-value">{audio.settings.persona}</span>
            </div>
            <div className="player-setting-item">
              <span className="setting-label">LANGUAGE</span>
              <span className="setting-value">{audio.settings.language}</span>
            </div>
            <div className="player-setting-item">
              <span className="setting-label">SPEED</span>
              <div className="speed-control-slider" style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-end', flex: 1 }}>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={playbackRate}
                  onChange={handlePlaybackRateChange}
                  className="mini-slider"
                  style={{ height: '4px', accentColor: 'var(--primary)', cursor: 'pointer' }}
                />
                <span className="setting-value" style={{ width: '35px', textAlign: 'right' }}>{playbackRate.toFixed(1)}x</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const LANGUAGES_CONFIG = {
  "English (US)": ["The Narrator", "Dr. Kathe", "Soft Whisper"],
  "English (UK)": ["Deep Mystery"],
  "Hindi": ["Swara (Female)", "Neerja (Female)", "Madhur (Male)", "Arjun (Male - Expressive)", "Aarti (Female - Expressive)"],
  "English (India)": ["Neerja (IN - Female)", "Prabhat (IN - Male)", "Aashi (IN - Female)", "Arjun (IN - Male Expressive)", "Aarti (IN - Female Expressive)"],
  "Bengali": ["Bashkar (Bengali - Male)", "Tanishaa (Bengali - Female)"],
  "Kannada": ["Sapna (Kannada - Female)", "Gagan (Kannada - Male)"],
  "Malayalam": ["Sobhana (Malayalam - Female)", "Midhun (Malayalam - Male)"],
  "Marathi": ["Aarohi (Marathi - Female)", "Manohar (Marathi - Male)"],
  "Assamese": ["Yashica (Assamese - Female)"],
  "Punjabi": ["Punjabi (Female)", "Punjabi (Male)"],
  "Odia": ["Odia (Female)"]
};

// Premium Config Placeholder (Will be fetched from API)
const PREMIUM_LANGUAGES_DEFAULT = {
  "Hindi": ["Indrani (Female)", "Dhruv (Male)"],
  "Kannada": ["Meera (Female)", "Pratham (Male)"],
  // ... others fetched dynamically
};

const TTSTool = ({ isDarkMode, toggleDarkMode, onLogout }) => {
  const [activeTab, setActiveTab] = useState('create');
  const [text, setText] = useState('');
  const [language, setLanguage] = useState('English (US)');
  const [persona, setPersona] = useState(LANGUAGES_CONFIG['English (US)'][0]);
  const [speed, setSpeed] = useState(1.0);
  const [pitch, setPitch] = useState(0);
  const [styleInstruction, setStyleInstruction] = useState('');
  const [voiceStyle, setVoiceStyle] = useState('Neutral'); // NEW: Voice style for Bhashini
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [isPremium, setIsPremium] = useState(false); // PREMIUM STATE
  const [availableLanguages, setAvailableLanguages] = useState(LANGUAGES_CONFIG); // DYNAMIC LANGUAGES
  const [availableStyles, setAvailableStyles] = useState(['Neutral', 'Book', 'Conversational']); // NEW: Available styles
  const [voiceStyles, setVoiceStyles] = useState({}); // NEW: Maps voice name to supported styles

  // New States for Multi-Narration
  const [narrationMode, setNarrationMode] = useState('story'); // 'story' or 'dialogue'
  const [segments, setSegments] = useState([
    { id: Date.now(), text: '', persona: 'The Narrator', language: 'English (US)', speed: 1.0, pitch: 0, style_instruction: '', voice_style: 'Neutral' }
  ]);
  const [audioUrl, setAudioUrl] = useState(null);
  const [history, setHistory] = useState([]);
  const [selectedAudio, setSelectedAudio] = useState(null);
  const [publicStories, setPublicStories] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false); // New State
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadName, setUploadName] = useState('');
  const [generationName, setGenerationName] = useState(''); // New State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    if (activeTab === 'history') fetchHistory();
    if (activeTab === 'public') fetchPublicStories();
  }, [activeTab]);

  // Effect to toggle theme and languages based on Premium Mode
  useEffect(() => {
    if (isPremium) {
      // 1. Fetch Premium Config
      const fetchPremiumConfig = async () => {
        try {
          const res = await api.get('/tts/bhashini/config');
          // Transform API response to our format { Lang: [Voices] }
          const backendConfig = res.data;
          const newConfig = {};

          // If backend returns simple dict like our mock
          if (backendConfig.languages && backendConfig.voices) {
            backendConfig.languages.forEach(lang => {
              newConfig[lang.name] = backendConfig.voices[lang.name] || backendConfig.voices[lang.code] || [];
            });
          } else {
            // Fallback or different structure handling
            setAvailableLanguages(PREMIUM_LANGUAGES_DEFAULT);
            return;
          }
          setAvailableLanguages(newConfig);

          // Store voice-specific styles
          if (backendConfig.styles) {
            setVoiceStyles(backendConfig.styles);
          }

          // Reset selection to first available
          const firstLang = Object.keys(newConfig)[0];
          if (firstLang) {
            const firstVoice = newConfig[firstLang][0];
            setLanguage(firstLang);
            setPersona(firstVoice);

            // Set styles for the first voice
            const stylesForVoice = backendConfig.styles?.[firstVoice] || ['Neutral'];
            setAvailableStyles(stylesForVoice);
            // Ensure selected style is valid
            if (!stylesForVoice.includes(voiceStyle)) {
              setVoiceStyle(stylesForVoice[0]);
            }
          }

        } catch (e) {
          console.error("Failed to fetch Bhashini config", e);
          setAvailableLanguages(PREMIUM_LANGUAGES_DEFAULT);
          setAvailableStyles(['Neutral', 'Book', 'Conversational']);
        }
      };

      fetchPremiumConfig();

    } else {
      // Revert to Standard
      setAvailableLanguages(LANGUAGES_CONFIG);
      setLanguage('English (US)');
      setPersona(LANGUAGES_CONFIG['English (US)'][0]);
    }
  }, [isPremium]);

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setLanguage(newLang);
    const newPersona = availableLanguages[newLang][0];
    setPersona(newPersona);

    // Update styles for the new persona (if in premium mode)
    if (isPremium && voiceStyles[newPersona]) {
      setAvailableStyles(voiceStyles[newPersona]);
      // Ensure selected style is valid for new voice
      if (!voiceStyles[newPersona].includes(voiceStyle)) {
        setVoiceStyle(voiceStyles[newPersona][0]);
      }
    }
  };

  const handlePersonaChange = (newPersona) => {
    setPersona(newPersona);

    // Update styles for the new persona (if in premium mode)
    if (isPremium && voiceStyles[newPersona]) {
      setAvailableStyles(voiceStyles[newPersona]);
      // Ensure selected style is valid for new voice
      if (!voiceStyles[newPersona].includes(voiceStyle)) {
        setVoiceStyle(voiceStyles[newPersona][0]);
      }
    }
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const response = await api.get('/tts/history');
      setHistory(response.data);
    } catch (err) {
      console.error('Failed to fetch history', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const fetchPublicStories = async () => {
    setLoadingHistory(true);
    try {
      const response = await api.get('/tts/public');
      setPublicStories(response.data);
    } catch (err) {
      console.error('Failed to fetch public stories', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleTogglePublic = async (id, e) => {
    e.stopPropagation();
    try {
      await api.post(`/tts/public/${id}`);
      fetchHistory(); // Refresh history to see button changes
    } catch (err) {
      console.error('Failed to toggle public status', err);
      const errorMessage = err.response?.data?.detail || 'Failed to update public status';
      alert(errorMessage);
    }
  };

  const handlePreview = async (customTitle = null) => {
    if (narrationMode === 'story' && !text.trim()) return;
    if (narrationMode === 'dialogue' && segments.every(s => !s.text.trim())) return;

    setLoading(true);
    try {
      const payload = narrationMode === 'story'
        ? {
          text,
          settings: {
            language,
            persona,
            speed,
            pitch,
            style_instruction: styleInstruction,
            voice_style: isPremium ? voiceStyle : undefined,
            is_premium: isPremium
          },
          title: customTitle,
          is_premium: isPremium
        }
        : {
          segments: segments.filter(s => s.text.trim() !== ''),
          title: customTitle,
          is_premium: isPremium
        };

      const response = await api.post('/tts/generate', payload);
      setAudioUrl(`${API_BASE_URL}${response.data.audio_url}`);
      fetchHistory(); // Refresh history
      setActiveTab('history'); // Switch to history to see the new generation
    } catch (err) {
      console.error('TTS failed', err);
      alert('Failed to generate audio');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile || !uploadName) return;

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('name', uploadName);

    setLoading(true);
    try {
      await api.post('/tts/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowUploadModal(false);
      setUploadFile(null);
      setUploadName('');
      fetchHistory(); // Refresh history to show uploaded file
    } catch (err) {
      console.error('Upload failed', err);
      alert('Failed to upload audio');
    } finally {
      setLoading(false);
    }
  };

  const triggerDownload = (url, filename = 'story.mp3') => {
    if (!url) return;
    const absoluteUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;
    const link = document.createElement('a');
    link.href = absoluteUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownload = () => {
    triggerDownload(audioUrl);
  };

  const filteredHistory = history.filter(item =>
    (item.title && item.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase())) ||
    item.text.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
    item.settings.persona.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
  );

  const filteredPublicStories = publicStories.filter(item =>
    (item.title && item.title.toLowerCase().includes(debouncedSearchQuery.toLowerCase())) ||
    item.text.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
    item.settings.persona.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
  );

  const handleNextStory = () => {
    const currentIndex = history.findIndex(item => item._id === selectedAudio._id);
    if (currentIndex > 0) {
      setSelectedAudio(history[currentIndex - 1]);
    }
  };

  const handlePrevStory = () => {
    const currentIndex = history.findIndex(item => item._id === selectedAudio._id);
    if (currentIndex < history.length - 1) {
      setSelectedAudio(history[currentIndex + 1]);
    }
  };

  const handleDeleteStory = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this story?')) return;

    try {
      await api.delete(`/tts/history/${id}`);
      fetchHistory();
    } catch (error) {
      console.error('Delete failed', error);
      alert('Failed to delete story');
    }
  };

  const addSegment = () => {
    setSegments([...segments, {
      id: Date.now(),
      text: '',
      persona: 'The Narrator',
      language: 'English (US)',
      speed: 1.0,
      pitch: 0,
      style_instruction: '',
      voice_style: 'Neutral'
    }]);
  };

  const removeSegment = (id) => {
    if (segments.length > 1) {
      setSegments(segments.filter(s => s.id !== id));
    }
  };

  const updateSegment = (id, field, value) => {
    setSegments(segments.map(s => {
      if (s.id === id) {
        if (field === 'language') {
          // Reset persona to the first available for the new language
          const firstPersona = availableLanguages[value]?.[0] || '';
          // Reset voice style for the new persona
          let defaultStyle = 'Neutral';
          if (isPremium && voiceStyles[firstPersona]) {
            defaultStyle = voiceStyles[firstPersona][0];
          }
          return { ...s, language: value, persona: firstPersona, voice_style: defaultStyle };
        }
        if (field === 'persona') {
          // Reset voice style for the new persona
          let defaultStyle = 'Neutral';
          if (isPremium && voiceStyles[value]) {
            defaultStyle = voiceStyles[value][0];
          }
          return { ...s, persona: value, voice_style: defaultStyle };
        }
        return { ...s, [field]: value };
      }
      return s;
    }));
  };

  const ActionButtons = ({ className = "" }) => (
    <div className={`button-group ${className}`}>
      <button
        className="btn btn-secondary"
        onClick={() => setShowNameModal(true)}
        disabled={loading}
      >
        <span className="material-icons-round">
          {loading ? 'sync' : 'auto_fix_high'}
        </span>
        {loading ? 'Generating...' : 'Generate Story'}
      </button>
    </div>
  );

  return (
    <div className={`app-container ${isDarkMode ? 'dark' : 'light'} ${isPremium ? 'theme-premium' : ''}`}>
      <header>
        <div className="header-main">
          <div className="profile-section">
            <div className="logo-container">
              <img
                src="/project_logo_gif.gif"
                alt="Dr Kathe Logo"
                className="logo-img"
              />
            </div>
            <div className="profile-text">
              <h1 className="title">Dr Kathe</h1>
              <p className="subtitle">Story Generation AI</p>
            </div>
          </div>

          <div className="navbar-tagline desktop-only">
            <p>Listen… feel… heal... Real stories. Real emotions.</p>
          </div>

          <div className="header-actions">
            {/* NEO TOGGLE SWITCH */}
            <div className="neo-toggle-container">
              <input
                className="neo-toggle-input"
                id="neo-toggle"
                type="checkbox"
                checked={isPremium}
                onChange={() => setIsPremium(!isPremium)}
              />
              <label className="neo-toggle" htmlFor="neo-toggle">
                <div className="neo-track">
                  <div className="neo-background-layer"></div>
                  <div className="neo-grid-layer"></div>
                  <div className="neo-spectrum-analyzer">
                    <div className="neo-spectrum-bar"></div>
                    <div className="neo-spectrum-bar"></div>
                    <div className="neo-spectrum-bar"></div>
                    <div className="neo-spectrum-bar"></div>
                    <div className="neo-spectrum-bar"></div>
                  </div>
                  <div className="neo-track-highlight"></div>
                </div>

                <div className="neo-thumb">
                  <div className="neo-thumb-ring"></div>
                  <div className="neo-thumb-core">
                    <div className="neo-thumb-icon">
                      <div className="neo-thumb-wave"></div>
                      <div className="neo-thumb-pulse"></div>
                    </div>
                  </div>
                </div>

                <div className="neo-gesture-area"></div>

                <div className="neo-interaction-feedback">
                  <div className="neo-ripple"></div>
                  <div className="neo-progress-arc"></div>
                </div>

                <div className="neo-status">
                  <div className="neo-status-indicator">
                    <div className="neo-status-dot"></div>
                    <div className="neo-status-text"></div>
                  </div>
                </div>
              </label>
            </div>

            <div className="secondary-actions">
              <button className="icon-button" onClick={toggleDarkMode} title="Toggle Dark/Light Mode">
                <span className="material-icons-round">
                  {isDarkMode ? 'light_mode' : 'dark_mode'}
                </span>
              </button>
              <button className="icon-button" onClick={onLogout} title="Logout">
                <span className="material-icons-round">logout</span>
              </button>
            </div>
          </div>
        </div>

        <nav className="tabs-navigation">
          <button
            className={`tab-btn ${activeTab === 'create' ? 'active' : ''}`}
            onClick={() => setActiveTab('create')}
          >
            Create
          </button>
          <button
            className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            My Stories
          </button>
          <button
            className={`tab-btn ${activeTab === 'public' ? 'active' : ''}`}
            onClick={() => setActiveTab('public')}
          >
            Public Stories
          </button>
        </nav>
      </header >

      <main className="hide-scrollbar">
        {activeTab === 'create' ? (
          <div className="create-container">
            <div className="mode-toggle">
              <button
                className={`mode-btn ${narrationMode === 'story' ? 'active' : ''}`}
                onClick={() => setNarrationMode('story')}
              >
                <span className="material-icons-round">edit_note</span>
                Story Mode
              </button>
              <button
                className={`mode-btn ${narrationMode === 'dialogue' ? 'active' : ''}`}
                onClick={() => setNarrationMode('dialogue')}
              >
                <span className="material-icons-round">forum</span>
                Dialogue Mode
              </button>
            </div>

            <div className={`layout-grid ${narrationMode === 'dialogue' ? 'dialogue-layout' : ''}`}>
              {narrationMode === 'story' ? (
                <>
                  <div className="left-panel">
                    <div className="input-group style-group">
                      <label className="label">Style Instruction</label>
                      <div className="input-with-icon">
                        <span className="material-icons-round input-icon-left">auto_awesome</span>
                        <input
                          type="text"
                          className="form-input style-input"
                          placeholder="e.g. Read aloud in a warm, welcoming tone"
                          value={styleInstruction}
                          onChange={(e) => setStyleInstruction(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="input-group script-group">
                      <label className="label">Your Script</label>
                      <div className="textarea-container">
                        <textarea
                          placeholder="Enter your story here..."
                          rows="12"
                          value={text}
                          onChange={(e) => setText(e.target.value.slice(0, 2000))}
                        ></textarea>
                        <div className="char-count">{text.length}/2000</div>
                      </div>
                    </div>
                  </div>

                  <div className="right-panel">
                    <div className={isPremium ? "grid-3" : "grid-2"}>
                      <div className="input-group">
                        <label className="label">Language</label>
                        <div className="select-container">
                          <select value={language} onChange={handleLanguageChange}>
                            {Object.keys(availableLanguages).map(lang => (
                              <option key={lang} value={lang}>{lang}</option>
                            ))}
                          </select>
                          <span className="material-icons-round select-icon">expand_more</span>
                        </div>
                      </div>
                      <div className="input-group">
                        <label className="label">Persona</label>
                        <div className="select-container">
                          <select value={persona} onChange={(e) => handlePersonaChange(e.target.value)}>
                            {availableLanguages[language]?.map(p => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                          <span className="material-icons-round select-icon">record_voice_over</span>
                        </div>
                      </div>
                      {isPremium && (
                        <div className="input-group">
                          <label className="label">Voice Style</label>
                          <div className="select-container">
                            <select value={voiceStyle} onChange={(e) => setVoiceStyle(e.target.value)}>
                              {availableStyles.map(style => (
                                <option key={style} value={style}>{style}</option>
                              ))}
                            </select>
                            <span className="material-icons-round select-icon">auto_awesome</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="controls-card">
                      <div className="control-item">
                        <div className="control-header">
                          <label className="control-label">Voice Speed</label>
                          <span className="control-value">{speed.toFixed(1)}x</span>
                        </div>
                        <input
                          type="range" min="0.5" max="2.0" step="0.1"
                          value={speed} onChange={(e) => setSpeed(parseFloat(e.target.value))}
                        />
                      </div>

                      <div className="control-item">
                        <div className="control-header">
                          <label className="control-label">Voice Pitch</label>
                          <span className="control-value">{pitch}Hz</span>
                        </div>
                        <input
                          type="range" min="-10" max="10" step="1"
                          value={pitch} onChange={(e) => setPitch(parseInt(e.target.value))}
                        />
                      </div>

                      <div className="desktop-actions desktop-only">
                        <ActionButtons />
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="dialogue-flow">
                  <div className="segments-list">
                    {segments.map((seg, index) => (
                      <div key={seg.id} className="segment-block">
                        <div className="segment-header">
                          <span className="segment-number">#{index + 1}</span>
                          <button className="remove-seg-btn" onClick={() => removeSegment(seg.id)}>
                            <span className="material-icons-round">close</span>
                          </button>
                        </div>

                        <div className="segment-grid">
                          <div className="segment-main">
                            <div className="input-group">
                              <label className="label">Dialogue</label>
                              <textarea
                                className="segment-textarea"
                                placeholder="Type what they say..."
                                rows="10"
                                value={seg.text}
                                onChange={(e) => updateSegment(seg.id, 'text', e.target.value)}
                              ></textarea>
                            </div>
                          </div>

                          <div className="segment-side-controls">
                            <div className="input-group">
                              <label className="label">Style Instruction</label>
                              <div className="input-with-icon">
                                <span className="material-icons-round input-icon-left">auto_awesome</span>
                                <input
                                  type="text"
                                  className="form-input style-input"
                                  placeholder="e.g. Read in a warm tone"
                                  value={seg.style_instruction}
                                  onChange={(e) => updateSegment(seg.id, 'style_instruction', e.target.value)}
                                />
                              </div>
                            </div>

                            <div className="input-group">
                              <label className="label">Persona Name</label>
                              <input
                                type="text"
                                className="form-input"
                                placeholder="e.g. Hero"
                                value={seg.persona}
                                onChange={(e) => updateSegment(seg.id, 'persona', e.target.value)}
                              />
                            </div>

                            <div className="input-group">
                              <label className="label">Language</label>
                              <div className="select-container">
                                <select
                                  value={seg.language}
                                  onChange={(e) => updateSegment(seg.id, 'language', e.target.value)}
                                >
                                  {Object.keys(availableLanguages).map(lang => (
                                    <option key={lang} value={lang}>{lang}</option>
                                  ))}
                                </select>
                                <span className="material-icons-round select-icon">expand_more</span>
                              </div>
                            </div>

                            <div className="input-group">
                              <label className="label">Voice</label>
                              <div className="select-container">
                                <select
                                  value={seg.persona}
                                  onChange={(e) => updateSegment(seg.id, 'persona', e.target.value)}
                                >
                                  {availableLanguages[seg.language]?.map(p => (
                                    <option key={p} value={p}>{p}</option>
                                  )) || <option value="">Select Language</option>}
                                </select>
                                <span className="material-icons-round select-icon">record_voice_over</span>
                              </div>
                            </div>

                            {isPremium && (
                              <div className="input-group">
                                <label className="label">Voice Style</label>
                                <div className="select-container">
                                  <select
                                    value={seg.voice_style || 'Neutral'}
                                    onChange={(e) => updateSegment(seg.id, 'voice_style', e.target.value)}
                                  >
                                    {(voiceStyles[seg.persona] || ['Neutral']).map(style => (
                                      <option key={style} value={style}>{style}</option>
                                    ))}
                                  </select>
                                  <span className="material-icons-round select-icon">auto_awesome</span>
                                </div>
                              </div>
                            )}

                            <div className="input-group speed-control-group">
                              <label className="label">Speed</label>
                              <div className="mini-control">
                                <input
                                  type="range" min="0.5" max="2.0" step="0.1"
                                  value={seg.speed}
                                  onChange={(e) => updateSegment(seg.id, 'speed', parseFloat(e.target.value))}
                                />
                                <span className="speed-value">{seg.speed.toFixed(1)}x</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button className="add-segment-btn" onClick={addSegment}>
                    <span className="material-icons-round">add_circle</span>
                    Add Dialogue Block
                  </button>

                  <div className="dialogue-footer">
                    <ActionButtons />
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : activeTab === 'history' ? (
          <div className="history-list">
            <div className="history-header-actions">
              <div className="search-bar">
                <span className="material-icons-round search-icon">search</span>
                <input
                  type="text"
                  placeholder="Search your stories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
              <button className="upload-btn" onClick={() => setShowUploadModal(true)}>
                <span className="material-icons-round">cloud_upload</span>
                Upload Story
              </button>
            </div>
            {loadingHistory ? (
              <div className="loader-container">
                <div className="premium-loader"></div>
                <p className="loader-text">Whispering your history...</p>
              </div>
            ) : filteredHistory.length > 0 ? (
              filteredHistory.map((item) => (
                <div key={item._id} className="history-card" onClick={() => setSelectedAudio(item)}>
                  <div className="history-artwork">
                    <span className="material-icons-round">mic_external_on</span>
                  </div>
                  <div className="history-info">
                    <h3 className="history-title">{item.title || (item.text.length > 50 ? item.text.substring(0, 50) + '...' : item.text)}</h3>
                    <div className="history-meta">
                      <div className="meta-item">
                        {item.settings.persona}
                      </div>
                      <div className="meta-item">
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="history-actions">
                    <button
                      className="history-action-btn delete"
                      onClick={(e) => handleDeleteStory(item._id, e)}
                      title="Delete Story"
                    >
                      <span className="material-icons-round">delete_outline</span>
                    </button>
                    <button
                      className="history-action-btn download"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerDownload(item.audio_url || `/outputs/${item.audio_path.split(/[\\/]/).pop()}`);
                      }}
                      title="Download MP3"
                    >
                      <span className="material-icons-round">download</span>
                    </button>
                    <button
                      className={`history-action-btn public ${item.is_public ? 'active' : ''}`}
                      onClick={(e) => handleTogglePublic(item._id, e)}
                      title={item.is_public ? "Remove from Public" : "Make Public"}
                    >
                      <span className="material-icons-round">public</span>
                    </button>
                    <button className="history-action-btn play">
                      <span className="material-icons-round">play_arrow</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <span className="material-icons-round empty-icon">library_music</span>
                <p>No stories generated yet. Go to create tab to start!</p>
              </div>
            )}
          </div>
        ) : activeTab === 'public' ? (
          <div className="history-list">
            <div className="history-header-actions">
              <div className="search-bar">
                <span className="material-icons-round search-icon">search</span>
                <input
                  type="text"
                  placeholder="Search public stories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
              </div>
            </div>
            {loadingHistory ? (
              <div className="loader-container">
                <div className="premium-loader"></div>
                <p className="loader-text">Exploring the world...</p>
              </div>
            ) : filteredPublicStories.length > 0 ? (
              filteredPublicStories.map((item) => (
                <div key={item._id} className="history-card" onClick={() => setSelectedAudio(item)}>
                  <div className="history-artwork public-artwork">
                    <span className="material-icons-round">public</span>
                  </div>
                  <div className="history-info">
                    <h3 className="history-title">{item.title || (item.text.length > 50 ? item.text.substring(0, 50) + '...' : item.text)}</h3>
                    <div className="history-meta">
                      <div className="meta-item">
                        {item.settings.persona}
                      </div>
                      <div className="meta-item">
                        {new Date(item.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  <div className="history-actions">
                    <button className="history-action-btn play">
                      <span className="material-icons-round">play_arrow</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <span className="material-icons-round empty-icon">public_off</span>
                <p>No public stories yet. Be the first to share one!</p>
              </div>
            )}
          </div>
        ) : null}
      </main>

      {
        activeTab === 'create' && narrationMode === 'story' && (
          <div className="actions-footer mobile-only">
            <ActionButtons />
          </div>
        )
      }

      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleUpload}
        file={uploadFile}
        setFile={setUploadFile}
        name={uploadName}
        setName={setUploadName}
        loading={loading}
      />

      <NameModal
        isOpen={showNameModal}
        onClose={() => setShowNameModal(false)}
        onSubmit={() => {
          handlePreview(generationName);
          setShowNameModal(false);
          setGenerationName('');
        }}
        name={generationName}
        setName={setGenerationName}
        loading={loading}
      />

      {
        selectedAudio && (
          <AudioPlayerModal
            audio={selectedAudio}
            onClose={() => setSelectedAudio(null)}
            onNext={handleNextStory}
            onPrev={handlePrevStory}
            hasNext={history.findIndex(item => item._id === selectedAudio._id) > 0}
            hasPrev={history.findIndex(item => item._id === selectedAudio._id) < history.length - 1}
          />
        )
      }

      <div className="bg-texture"></div>
    </div >
  );
};

const UploadModal = ({ isOpen, onClose, onUpload, file, setFile, name, setName, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content upload-modal" onClick={e => e.stopPropagation()}>
        <button className="icon-button close-modal" onClick={onClose}>
          <span className="material-icons-round">close</span>
        </button>

        <h2 className="ai-player-title">Upload Story</h2>
        <p className="ai-player-text">Add your own audio masterpieces to your library.</p>

        <form onSubmit={onUpload} className="upload-form">
          <div className="input-group">
            <label className="label">Story Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. My Awesome Podcast"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label className="label">Audio File (MP3)</label>
            <div className="file-upload-box">
              <input
                type="file"
                accept=".mp3,.wav,.ogg"
                onChange={(e) => setFile(e.target.files[0])}
                id="audio-upload"
                className="file-input"
                required
              />
              <label htmlFor="audio-upload" className="file-label">
                <span className="material-icons-round upload-icon">audio_file</span>
                <span className="file-name">{file ? file.name : "Choose a file..."}</span>
              </label>
            </div>
          </div>

          <button type="submit" className="btn btn-primary upload-submit" disabled={loading}>
            {loading ? 'Uploading...' : 'Upload to Library'}
          </button>
        </form>
      </div>
    </div>
  );
};

const NameModal = ({ isOpen, onClose, onSubmit, name, setName, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content upload-modal" onClick={e => e.stopPropagation()}>
        <button className="icon-button close-modal" onClick={onClose}>
          <span className="material-icons-round">close</span>
        </button>

        <h2 className="ai-player-title">Name Your Story</h2>
        <p className="ai-player-text">Give your creation a memorable title before generating.</p>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
          <div className="file-upload-box">
            <div className="input-group">
              <label className="label">Story Title</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. The Lost City"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="upload-submit flex">
              <button
                type="submit"
                className="btn btn-secondary full-width"
                style={{ width: '100%' }}
                disabled={!name.trim() || loading}
              >
                <span className="material-icons-round">
                  {loading ? 'sync' : 'auto_fix_high'}
                </span>
                {loading ? 'Generating...' : 'Generate Story'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/" replace />;
  return children;
};

const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const GOOGLE_CLIENT_ID = "640078566704-rgvkkfilteg23ihnecfu1f95i24i4cck.apps.googleusercontent.com";

  useEffect(() => {
    // Hide the native splash screen as soon as React is ready
    const hideNativeSplash = async () => {
      try {
        await SplashScreen.hide();
      } catch (e) {
        console.warn('Capacitor Splash Screen plugin not available in web context');
      }
    };

    // Initialize Google Auth plugin for native platforms
    const initGoogleAuth = async () => {
      try {
        const { GoogleAuth } = await import('@codetrix-studio/capacitor-google-auth');
        await GoogleAuth.initialize({
          clientId: GOOGLE_CLIENT_ID,
          scopes: ['profile', 'email'],
          grantOfflineAccess: true,
        });
        console.log('Google Auth initialized successfully');
      } catch (e) {
        console.warn('Google Auth initialization skipped (web context or error):', e);
      }
    };

    hideNativeSplash();
    initGoogleAuth();
  }, []);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);
  const handleLogout = () => { localStorage.removeItem('token'); setIsAuthenticated(false); };

  return (
    <>
      {showSplash && <SplashScreenComponent onComplete={() => setShowSplash(false)} />}
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <Router>
          <Routes>
            <Route path="/" element={isAuthenticated ? <Navigate to="/app" replace /> : <Login isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} onLoginSuccess={() => setIsAuthenticated(true)} />} />
            <Route path="/register" element={isAuthenticated ? <Navigate to="/app" replace /> : <Register isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} onLoginSuccess={() => setIsAuthenticated(true)} />} />
            <Route path="/app" element={<ProtectedRoute><TTSTool isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} onLogout={handleLogout} /></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </GoogleOAuthProvider>
    </>
  );
};

export default App;