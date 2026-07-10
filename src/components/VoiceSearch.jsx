import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';

const VoiceSearch = ({ onSearch }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [browserSupport, setBrowserSupport] = useState(true);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  let recognition = null;

  // Initialize Speech Recognition
  if (typeof window !== 'undefined') {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
    }
  }

  useEffect(() => {
    if (!recognition) {
      setBrowserSupport(false);
    }
  }, []);

  const startListening = () => {
    if (!recognition) return;
    
    setIsListening(true);
    setTranscript('');
    setFeedbackMsg('Listening for city name...');
    
    try {
      recognition.start();
    } catch (e) {
      console.error('Speech recognition error:', e);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (!recognition) return;
    recognition.stop();
    setIsListening(false);
  };

  if (recognition) {
    recognition.onresult = (event) => {
      const resultText = event.results[0][0].transcript;
      setTranscript(resultText);
      setIsListening(false);
      
      // Clean up the speech text
      let query = resultText.trim();
      
      // Remove common prefix questions/phrases
      const prefixes = [
        /weather in/i,
        /weather of/i,
        /weather for/i,
        /show weather in/i,
        /what's the weather like in/i,
        /whats the weather in/i,
        /search for/i,
        /find/i,
        /go to/i
      ];
      
      for (const rx of prefixes) {
        if (rx.test(query)) {
          query = query.replace(rx, '').trim();
          break;
        }
      }
      
      // Strip ending punctuation
      query = query.replace(/[.,?!]/g, '').trim();
      
      if (query.length > 0) {
        setFeedbackMsg(`Searching for "${query}"...`);
        onSearch(query);
      } else {
        setFeedbackMsg("Sorry, I couldn't recognize a city name.");
      }
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition error event:', event.error);
      setIsListening(false);
      if (event.error === 'no-speech') {
        setFeedbackMsg('No speech was detected. Please try again.');
      } else if (event.error === 'not-allowed') {
        setFeedbackMsg('Microphone permission denied.');
      } else {
        setFeedbackMsg(`Error occurred: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };
  }

  if (!browserSupport) {
    return null; // hide speech recognition button if unsupported
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={isListening ? 'btn-glass-active' : 'btn-glass'}
          style={{
            padding: '0.65rem',
            borderRadius: '12px',
            flexShrink: 0,
            height: '42px',
            width: '42px',
            justifyContent: 'center'
          }}
          title={isListening ? 'Stop listening' : 'Search by voice'}
        >
          {isListening ? (
            <MicOff size={18} style={{ color: '#fff' }} />
          ) : (
            <Mic size={18} />
          )}
        </button>
        
        {isListening && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0 0.5rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-primary)', fontWeight: 500 }}>
              Listening
            </span>
            <div style={{ display: 'flex', gap: '3px', alignItems: 'center', height: '14px' }}>
              <div style={{ width: '3px', height: '80%', backgroundColor: 'var(--color-primary)', animation: 'voice-pulse 0.6s ease-in-out infinite alternate' }}></div>
              <div style={{ width: '3px', height: '100%', backgroundColor: 'var(--color-primary)', animation: 'voice-pulse 0.6s ease-in-out infinite alternate 0.2s' }}></div>
              <div style={{ width: '3px', height: '60%', backgroundColor: 'var(--color-primary)', animation: 'voice-pulse 0.6s ease-in-out infinite alternate 0.4s' }}></div>
            </div>
          </div>
        )}
      </div>

      {feedbackMsg && (
        <div style={{ 
          fontSize: '0.75rem', 
          color: 'var(--color-text-muted)', 
          background: 'rgba(255,255,255,0.03)', 
          padding: '0.35rem 0.65rem', 
          borderRadius: '8px', 
          border: '1px solid rgba(255,255,255,0.04)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.25rem'
        }}>
          <Volume2 size={12} style={{ color: 'var(--color-primary)' }} />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Voice pulse keyframes */}
      <style>{`
        @keyframes voice-pulse {
          0% { transform: scaleY(0.3); }
          100% { transform: scaleY(1.3); }
        }
      `}</style>
    </div>
  );
};

export default VoiceSearch;
