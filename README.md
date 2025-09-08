# Hindi Text to Speech (TTS) App

A modern Progressive Web App (PWA) that converts Hindi text to speech with advanced features including AI text generation, voice input, OCR, and customizable speech controls.

## 🌟 Features

### 📝 Text Input Methods
- **Manual Input**: Type or paste Hindi text directly
- **Voice Input**: Speech-to-text in Hindi using browser's speech recognition
- **OCR**: Extract text from images using Tesseract.js
- **AI Generation**: Generate Hindi content on any topic using Google Gemini Flash 1.5

### 🎵 Speech Controls
- **Reading Modes**: Sequential (read in order) or Randomization (random word repetition)
- **Speed Control**: 20-300 WPM (Words Per Minute)
- **Pitch Control**: 0.5x to 2.0x voice pitch adjustment
- **Voice Tones**: Default, Female, Male, Young, Mature, Calm, Energetic, Professional, Friendly
- **Duration Control**: 1-60 minutes (for randomization mode)

### 🎛️ Audio Controls
- **Generate**: Create audio with current settings
- **Play/Pause/Stop**: Full playback control
- **Progress Tracking**: Visual progress bar and time display
- **Download**: Save generated text content

### 📱 PWA Features
- **Installable**: Can be installed as a native app on mobile and desktop
- **Offline Support**: Works without internet (except AI generation)
- **Responsive Design**: Optimized for all screen sizes
- **Modern UI**: Beautiful gradient design with smooth animations

## 🚀 Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Python 3.11 with HTTP server
- **APIs**: 
  - Google Gemini Flash 1.5 (AI text generation)
  - Web Speech API (Text-to-Speech & Speech-to-Text)
  - Tesseract.js (OCR)
- **PWA**: Service Worker ready with app manifest
- **Deployment**: Replit-ready with automatic port handling

## 📋 Requirements

- Python 3.11+
- `requests` package
- Modern web browser with Speech API support
- Google Gemini API key (for AI features)

## 🔧 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd hindi-tts-app
   ```

2. **Install Python dependencies**
   ```bash
   pip install requests
   # or if using uv:
   uv add requests
   ```

3. **Set up environment variables**
   ```bash
   export GEMINI_API_KEY="your-gemini-api-key-here"
   ```

4. **Run the server**
   ```bash
   python3 server.py
   ```

5. **Open in browser**
   - Navigate to `http://localhost:5000`
   - For mobile testing, use your local IP address

## 🌐 Deployment

### Replit Deployment
This app is optimized for Replit deployment:
- Automatic port detection (5000-5010)
- Environment variable management
- One-click deployment ready

### Other Platforms
- **Vercel/Netlify**: Deploy as static site + serverless functions
- **Heroku**: Use provided `server.py` as main application
- **Docker**: Create containerized deployment

## 📱 PWA Installation

### Mobile (Android/iOS)
1. Open the app in your mobile browser
2. Look for "Add to Home Screen" prompt
3. Or click the "Install" button in the app

### Desktop (Chrome/Edge)
1. Click the install icon in the address bar
2. Or click the "Install" button in the app
3. The app will be added to your applications

## 🎯 Usage Guide

### Basic Usage
1. **Enter Text**: Type, speak, or scan Hindi text
2. **Configure Settings**: Choose reading mode and adjust voice settings
3. **Generate Speech**: Click "Generate Speech" button
4. **Play Audio**: Use audio controls to play, pause, or stop

### AI Text Generation
1. Click the "🤖 AI Generate" button
2. Enter a topic (e.g., स्वास्थ्य, शिक्षा, तकनीक)
3. Click "Generate" to create Hindi content
4. The generated text will appear in the main text area

### Voice Input
1. Click the "🎤 Voice" button
2. Allow microphone permissions
3. Speak in Hindi
4. Your speech will be converted to text

### OCR (Image to Text)
1. Click the "📷 OCR" button
2. Select an image with Hindi text
3. Wait for processing
4. Extracted text will be added to the input area

## 🔧 Configuration

### API Keys
- **GEMINI_API_KEY**: Required for AI text generation
- Get your key from [Google AI Studio](https://makersuite.google.com/app/apikey)

### Customization
- Modify `server.py` for backend logic
- Update `index.html` for UI changes
- Adjust `manifest.json` for PWA settings

## 📄 File Structure

```
hindi-tts-app/
├── index.html          # Main application UI
├── server.py           # Python backend server
├── manifest.json       # PWA manifest
├── pyproject.toml      # Python dependencies
├── uv.lock            # Dependency lock file
└── README.md          # Documentation
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🐛 Known Issues

- Speech recognition works best in Chrome browsers
- AI generation requires internet connectivity
- Some mobile browsers may have limited voice options

## 🔮 Future Enhancements

- [ ] Multiple language support
- [ ] Audio file export (WAV/MP3)
- [ ] Advanced text formatting
- [ ] Batch processing
- [ ] Custom voice training
- [ ] Speech emotion control

## 💡 Support

For support, please open an issue in the GitHub repository or contact the development team.

---

**Made with ❤️ for the Hindi-speaking community**