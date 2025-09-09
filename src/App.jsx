import { useState, useEffect, useRef } from 'react'
import './App.css'
import { createWorker } from 'tesseract.js'
import axios from 'axios'

function App() {
  // State management
  const [text, setText] = useState('')
  const [charCount, setCharCount] = useState(0)
  const [wordCount, setWordCount] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentUtterance, setCurrentUtterance] = useState(null)
  const [audioProgress, setAudioProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState('0:00')
  const [totalTime, setTotalTime] = useState('0:00')
  const [audioFileName, setAudioFileName] = useState('No audio generated')
  
  // Reading mode and controls
  const [readingMode, setReadingMode] = useState('sequential')
  const [speed, setSpeed] = useState(150)
  const [pitch, setPitch] = useState(1.0)
  const [duration, setDuration] = useState(5)
  const [tone, setTone] = useState('default')
  
  // UI states
  const [isGenerating, setIsGenerating] = useState(false)
  const [showAiInput, setShowAiInput] = useState(false)
  const [aiTopic, setAiTopic] = useState('')
  const [isVoiceRecording, setIsVoiceRecording] = useState(false)
  const [isProcessingFile, setIsProcessingFile] = useState(false)
  
  // Refs
  const imageFileRef = useRef(null)
  const pdfFileRef = useRef(null)
  const recognitionRef = useRef(null)
  const audioRef = useRef(null)
  
  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.lang = 'hi-IN'
      recognitionRef.current.interimResults = true
      recognitionRef.current.continuous = false
      
      recognitionRef.current.onresult = (event) => {
        let finalTranscript = ''
        for (let i = 0; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript
          }
        }
        if (finalTranscript) {
          setText(prev => prev + finalTranscript + ' ')
        }
      }
      
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsVoiceRecording(false)
      }
      
      recognitionRef.current.onend = () => {
        setIsVoiceRecording(false)
      }
    }
  }, [])
  
  // Update character and word counts
  useEffect(() => {
    const chars = text.length
    const words = text.trim() ? text.trim().split(/\s+/).length : 0
    setCharCount(chars)
    setWordCount(words)
    
    // Save to localStorage
    localStorage.setItem('hindiTtsText', text)
  }, [text])
  
  // Load saved text on mount
  useEffect(() => {
    const savedText = localStorage.getItem('hindiTtsText')
    if (savedText) {
      setText(savedText)
    }
  }, [])
  
  // Handle voice input
  const startVoiceInput = () => {
    if (recognitionRef.current) {
      setIsVoiceRecording(true)
      recognitionRef.current.start()
    }
  }
  
  // Handle OCR (image upload)
  const handleImageUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    setIsProcessingFile(true)
    try {
      const worker = await createWorker('hin+eng')
      const { data: { text: ocrText } } = await worker.recognize(file)
      setText(prev => prev + '\n' + ocrText)
      await worker.terminate()
    } catch (error) {
      console.error('OCR error:', error)
      alert('OCR processing failed. Please try again.')
    } finally {
      setIsProcessingFile(false)
      event.target.value = ''
    }
  }
  
  // Handle PDF/DOC upload
  const handlePdfUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    setIsProcessingFile(true)
    try {
      const formData = new FormData()
      formData.append('document', file)
      
      const response = await axios.post('http://localhost:3001/api/extract-document-text', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      setText(prev => prev + '\n' + response.data.text)
    } catch (error) {
      console.error('Document processing error:', error)
      alert('Document processing failed. Please try again.')
    } finally {
      setIsProcessingFile(false)
      event.target.value = ''
    }
  }
  
  // Handle AI text generation
  const generateAiText = async () => {
    if (!aiTopic.trim()) return
    
    setIsGenerating(true)
    try {
      const response = await axios.post('http://localhost:3001/api/generate-text', {
        topic: aiTopic
      })
      
      setText(prev => prev + '\n' + response.data.text)
      setAiTopic('')
      setShowAiInput(false)
    } catch (error) {
      console.error('AI generation error:', error)
      alert('AI text generation failed. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }
  
  // Generate speech
  const generateSpeech = () => {
    if (!text.trim()) {
      alert('कृपया पहले कुछ टेक्स्ट दर्ज करें।')
      return
    }
    
    // Stop any existing speech
    if (currentUtterance) {
      speechSynthesis.cancel()
    }
    
    let textToSpeak = text.trim()
    
    // Handle randomization mode
    if (readingMode === 'randomization') {
      const words = textToSpeak.split(/\s+/)
      const randomWords = []
      const durationMs = duration * 60 * 1000
      const wordsPerMinute = speed
      const totalWords = Math.floor((durationMs / 60000) * wordsPerMinute)
      
      for (let i = 0; i < totalWords; i++) {
        const randomIndex = Math.floor(Math.random() * words.length)
        randomWords.push(words[randomIndex])
      }
      textToSpeak = randomWords.join(' ')
    }
    
    const utterance = new SpeechSynthesisUtterance(textToSpeak)
    
    // Configure voice settings
    utterance.rate = speed / 100 // Convert WPM to rate
    utterance.pitch = pitch
    utterance.lang = 'hi-IN'
    
    // Try to find a Hindi voice
    const voices = speechSynthesis.getVoices()
    const hindiVoice = voices.find(voice => 
      voice.lang.includes('hi') || voice.name.toLowerCase().includes('hindi')
    )
    if (hindiVoice) {
      utterance.voice = hindiVoice
    }
    
    // Event handlers
    utterance.onstart = () => {
      setIsPlaying(true)
      setAudioFileName(`Hindi TTS - ${new Date().toLocaleTimeString()}`)
    }
    
    utterance.onend = () => {
      setIsPlaying(false)
      setCurrentUtterance(null)
      setAudioProgress(0)
    }
    
    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event)
      setIsPlaying(false)
      setCurrentUtterance(null)
    }
    
    // Track progress (approximate)
    utterance.onboundary = (event) => {
      if (event.name === 'word') {
        const progress = (event.charIndex / textToSpeak.length) * 100
        setAudioProgress(progress)
      }
    }
    
    setCurrentUtterance(utterance)
    speechSynthesis.speak(utterance)
  }
  
  // Control functions
  const playSpeech = () => {
    if (currentUtterance && speechSynthesis.paused) {
      speechSynthesis.resume()
      setIsPlaying(true)
    } else {
      generateSpeech()
    }
  }
  
  const pauseSpeech = () => {
    if (speechSynthesis.speaking && !speechSynthesis.paused) {
      speechSynthesis.pause()
      setIsPlaying(false)
    }
  }
  
  const stopSpeech = () => {
    speechSynthesis.cancel()
    setIsPlaying(false)
    setCurrentUtterance(null)
    setAudioProgress(0)
  }
  
  const downloadAudio = () => {
    alert('Audio download feature requires server-side implementation for audio file generation.')
  }

  return (
    <div className="app">
      <div className="container">
        <div className="header">
          <h1>Hindi Text to Speech</h1>
          <p>Transform your Hindi text into beautiful speech with customizable controls</p>
          
          <div className="badges">
            <div className="badge">🆓 Free to Use</div>
            <div className="badge">📱 Works Offline</div>
          </div>
        </div>
        
        {/* Hindi Text Input */}
        <div className="card">
          <div className="card-title">Hindi Text Input</div>
          <textarea 
            className="text-input" 
            placeholder="यहाँ अपना हिंदी टेक्स्ट लिखें..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="input-actions">
            <div className="char-count">
              {charCount} Characters | {wordCount} Words
            </div>
            <div className="action-buttons">
              <button 
                className="btn btn-secondary" 
                onClick={startVoiceInput}
                disabled={isVoiceRecording}
              >
                {isVoiceRecording ? '🔴 Recording...' : '🎤 Voice'}
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => imageFileRef.current?.click()}
                disabled={isProcessingFile}
              >
                📷 OCR
              </button>
              <button 
                className="btn btn-secondary pdf-btn" 
                onClick={() => pdfFileRef.current?.click()}
                disabled={isProcessingFile}
              >
                📄 DOC/PDF
              </button>
              <button 
                className="btn btn-secondary ai-btn" 
                onClick={() => setShowAiInput(true)}
                disabled={isGenerating}
              >
                🤖 AI Generate
              </button>
            </div>
          </div>
          
          <input 
            type="file" 
            ref={imageFileRef}
            accept="image/*" 
            style={{display: 'none'}}
            onChange={handleImageUpload}
          />
          <input 
            type="file" 
            ref={pdfFileRef}
            accept=".pdf,.doc,.docx"
            style={{display: 'none'}}
            onChange={handlePdfUpload}
          />
          
          {/* AI Topic Input */}
          {showAiInput && (
            <div className="ai-topic-container">
              <div className="ai-input-group">
                <input 
                  type="text" 
                  placeholder="विषय दर्ज करें (जैसे: स्वास्थ्य, शिक्षा, तकनीक)"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="ai-topic-input"
                />
                <button 
                  className="btn btn-primary" 
                  onClick={generateAiText}
                  disabled={isGenerating || !aiTopic.trim()}
                >
                  {isGenerating ? 'Generating...' : 'Generate'}
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => {
                    setShowAiInput(false)
                    setAiTopic('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Reading Mode & Settings */}
        <div className="card">
          <div className="card-title">Reading Mode</div>
          <div className="reading-mode">
            <div className="mode-options">
              <label className={`radio-option ${readingMode === 'sequential' ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="readingMode" 
                  value="sequential"
                  checked={readingMode === 'sequential'}
                  onChange={(e) => setReadingMode(e.target.value)}
                />
                <div>
                  <strong>Sequential</strong> - Read text in order
                </div>
              </label>
              <label className={`radio-option ${readingMode === 'randomization' ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="readingMode" 
                  value="randomization"
                  checked={readingMode === 'randomization'}
                  onChange={(e) => setReadingMode(e.target.value)}
                />
                <div>
                  <strong>Randomization</strong> - Random word repetition
                </div>
              </label>
            </div>
            
            <div className="control-sliders">
              <div className="slider-group">
                <label className="slider-label">
                  Speed: <span className="slider-value">{speed}</span> WPM
                </label>
                <input 
                  type="range" 
                  className="slider" 
                  min="5" 
                  max="200" 
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label className="slider-label">
                  Pitch: <span className="slider-value">{pitch}</span>
                </label>
                <input 
                  type="range" 
                  className="slider" 
                  min="0.5" 
                  max="2" 
                  step="0.1" 
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                />
              </div>
              
              <div className="slider-group">
                <label className="slider-label">Voice Tone</label>
                <select 
                  className="tone-select"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                >
                  <option value="default">Default</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="young">Young</option>
                  <option value="old">Mature</option>
                  <option value="calm">Calm</option>
                  <option value="energetic">Energetic</option>
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly</option>
                </select>
              </div>
              
              <div className="slider-group duration-slider">
                <label className="slider-label">
                  Duration: <span className="slider-value">{duration}</span> minutes
                </label>
                <input 
                  type="range" 
                  className="slider" 
                  min="1" 
                  max="60" 
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  disabled={readingMode !== 'randomization'}
                />
                <div className="duration-note">
                  In randomization mode, words will be repeated randomly for the specified duration
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Generate Speech Button */}
        <div className="card">
          <button 
            className="btn generate-btn" 
            onClick={generateSpeech}
            disabled={!text.trim() || isPlaying}
          >
            🎵 Generate Speech
          </button>
        </div>
        
        {/* Audio Controls */}
        <div className="card">
          <div className="card-title">Audio Controls</div>
          <div className="audio-file-name">{audioFileName}</div>
          <div className="time-display">
            <span>{currentTime} / {totalTime}</span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{width: `${audioProgress}%`}}
            ></div>
          </div>
          <div className="audio-controls">
            <div className="audio-btn-container">
              <button 
                className="audio-btn play" 
                onClick={playSpeech}
                disabled={!text.trim()}
              >
                ▶️
              </button>
              <span className="audio-btn-label">Play</span>
            </div>
            <div className="audio-btn-container">
              <button 
                className="audio-btn" 
                onClick={pauseSpeech}
                disabled={!isPlaying}
              >
                ⏸️
              </button>
              <span className="audio-btn-label">Pause</span>
            </div>
            <div className="audio-btn-container">
              <button 
                className="audio-btn" 
                onClick={stopSpeech}
                disabled={!currentUtterance}
              >
                ⏹️
              </button>
              <span className="audio-btn-label">Stop</span>
            </div>
            <div className="audio-btn-container">
              <button 
                className="audio-btn" 
                onClick={downloadAudio}
                disabled={!currentUtterance}
              >
                ⬇️
              </button>
              <span className="audio-btn-label">Download</span>
            </div>
          </div>
        </div>
        
        {isProcessingFile && (
          <div className="processing-overlay">
            <div className="processing-message">
              Processing file, please wait...
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
