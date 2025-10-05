import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import axios from 'axios';
import WaveSurfer from 'wavesurfer.js';

export default function VoiceTutorPage() {
  const router = useRouter();
  const [context, setContext] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('EXAVITQu4vr4xnSDxMaL');
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const waveformRef = useRef(null);
  const waveSurfer = useRef(null);
  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  useEffect(() => {
    if (sessionId) {
      fetch(`/api/chat/session?sessionId=${sessionId}`)
        .then((res) => res.json())
        .then((data) => setMessages(data.chats))
        .catch(console.error);
    }
    if (!sessionId) return;
    const loadSessionChats = async () => {
      const res = await fetch(`/api/chat/session?sessionId=${sessionId}`);
      const data = await res.json();
      setMessages(data.chats || []);
    };
    loadSessionChats();
  }, [sessionId]);


  const voices = [
    { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella (Female)' },
    { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni (Male)' },
    { id: 'VR6AewLTigWG4xSOukaG', name: 'Arnold (Male)' },
    { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam (Male)' },
    { id: 'yoZ06aMxZJJ28mfd3POQ', name: 'Sam (Male)' },
    { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi (Female)' },
    { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli (Female)' },
  ];

  useEffect(() => {
    const notesContext = sessionStorage.getItem('notesContext');

    if (!notesContext) {
      router.push('/analyze');
      return;
    }

    setContext(notesContext);
    setMessages([
      {
        sender: 'tutor',
        text: "Hello! I've reviewed your notes. I'm here to help you understand the material better. What would you like to know?"
      }
    ]);

    // Check speech recognition support
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSpeechSupported(true);
    }
  }, [router]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (audioUrl && waveformRef.current) {
      if (waveSurfer.current) waveSurfer.current.destroy();

      waveSurfer.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: '#3498db',
        progressColor: '#2980b9',
        height: 60,
        barWidth: 2,
        cursorWidth: 1,
        cursorColor: '#2c3e50',
      });

      waveSurfer.current.load(audioUrl);

      waveSurfer.current.on('finish', () => {
        setIsPlaying(false);
      });

      waveSurfer.current.on('ready', () => {
        setIsPlaying(false); // Audio is ready, but do not auto-play
      });
    }
  }, [audioUrl]);

  const togglePlayPause = () => {
    if (waveSurfer.current) {
      if (isPlaying) {
        waveSurfer.current.pause();
      } else {
        waveSurfer.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const startListening = () => {
    if (!speechSupported) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    try {
      // Create new instance each time
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + ' ' + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          alert('Microphone access denied. Please enable microphone permissions in your browser settings.');
        }
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.start();
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setIsListening(false);
      alert('Failed to start speech recognition. Please try again.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error('Error stopping recognition:', error);
      }
      setIsListening(false);
    }
  };

  const playSpeech = async (text) => {
    try {
      const res = await axios.post('/api/speak', {
        text,
        voiceId: selectedVoice
      }, { responseType: 'arraybuffer' });

      const blob = new Blob([res.data], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
    } catch (error) {
      console.error('Speech error:', error);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = { sender: 'student', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const conversationContext = [
        `Context from notes: ${context}`,
        ...messages.map(m => `${m.sender}: ${m.text}`),
        `student: ${input}`
      ].join('\n');

      const res = await axios.post('/api/explain', {
        question: input,
        context: conversationContext
      });

      const reply = res.data.output;
      setMessages(prev => [...prev, { sender: 'tutor', text: reply }]);

      await playSpeech(reply);
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        sender: 'tutor',
        text: 'Sorry, I encountered an error. Please try again.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{
      maxWidth: '900px',
      margin: '20px auto',
      padding: '20px',
      fontFamily: 'Arial, sans-serif',
      height: 'calc(100vh - 40px)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '15px',
        paddingBottom: '15px',
        borderBottom: '2px solid #3498db'
      }}>
        <h1 style={{ color: '#2c3e50', margin: '0 0 5px 0' }}>AI Voice Tutor</h1>
        <p style={{ color: '#7f8c8d', margin: '0 0 10px 0' }}>Ask questions using voice or text</p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <label style={{ color: '#34495e', fontSize: '14px', fontWeight: 'bold' }}>Voice:</label>
          <select
            value={selectedVoice}
            onChange={(e) => setSelectedVoice(e.target.value)}
            style={{
              padding: '5px 10px',
              borderRadius: '5px',
              border: '1px solid #ddd',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            {voices.map(voice => (
              <option key={voice.id} value={voice.id}>{voice.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px',
        marginBottom: '15px'
      }}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: msg.sender === 'student' ? 'flex-end' : 'flex-start',
              marginBottom: '15px'
            }}
          >
            <div style={{
              maxWidth: '70%',
              padding: '12px 16px',
              borderRadius: '12px',
              backgroundColor: msg.sender === 'student' ? '#3498db' : '#fff',
              color: msg.sender === 'student' ? '#fff' : '#2c3e50',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              whiteSpace: 'pre-wrap',
              lineHeight: '1.5'
            }}>
              <strong style={{ display: 'block', marginBottom: '5px', fontSize: '12px', opacity: 0.8 }}>
                {msg.sender === 'tutor' ? 'Tutor' : 'You'}
              </strong>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ textAlign: 'center', color: '#7f8c8d' }}>
            Tutor is typing...
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {audioUrl && (
        <div style={{
          marginBottom: '15px',
          padding: '15px',
          backgroundColor: '#fff',
          borderRadius: '8px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div ref={waveformRef} style={{ marginBottom: '10px' }} />
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            <button
              onClick={togglePlayPause}
              style={{
                padding: '8px 20px',
                backgroundColor: '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 'bold'
              }}
            >
              {isPlaying ? '⏸ Pause' : '▶ Play'}
            </button>
          </div>
        </div>
      )}

      {isListening && (
        <div style={{
          padding: '12px',
          backgroundColor: '#d4edda',
          borderRadius: '8px',
          textAlign: 'center',
          marginBottom: '10px',
          color: '#155724',
          fontWeight: 'bold',
          border: '2px solid #c3e6cb'
        }}>
          🎤 Listening... Speak now!
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type or speak your question..."
          disabled={loading || isListening}
          style={{
            flex: 1,
            padding: '12px',
            fontSize: '16px',
            border: '2px solid #ddd',
            borderRadius: '8px',
            resize: 'none',
            minHeight: '50px',
            maxHeight: '100px',
            fontFamily: 'inherit',
            backgroundColor: isListening ? '#f0f0f0' : 'white'
          }}
        />
        {speechSupported && (
          <button
            onClick={isListening ? stopListening : startListening}
            disabled={loading}
            title={isListening ? 'Stop listening' : 'Start voice input'}
            style={{
              padding: '12px 20px',
              backgroundColor: isListening ? '#e74c3c' : '#27ae60',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '24px',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.3s'
            }}
          >
            {isListening ? '⏹' : '🎤'}
          </button>
        )}
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          style={{
            padding: '12px 24px',
            backgroundColor: loading || !input.trim() ? '#95a5a6' : '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.3s'
          }}
        >
          Send
        </button>
      </div>

      <button
        onClick={() => router.push('/analyze')}
        style={{
          padding: '10px',
          backgroundColor: '#e74c3c',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: 'bold'
        }}
      >
        🔄 Start New Session
      </button>
    </div>
  );
}