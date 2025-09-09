# Overview

This is a Hindi Text-to-Speech (TTS) Progressive Web Application (PWA) fully converted to React.js with Vite. The application allows users to input Hindi text through various methods (typing, voice input, document upload, or image OCR) and converts it to speech using the Web Speech API. It features customizable playback controls, offline capabilities through service worker caching, and a modern React-based architecture.

**Project Conversion Status**: ✅ **COMPLETE** - Successfully converted from Python/HTML to React.js

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

**September 9, 2025**: 
- Completely converted the Hindi TTS app from Python/HTML to React.js
- Set up modern React 19 + Vite development environment
- Implemented all original features in React components with proper state management
- Created separate Express.js API server for backend functionality
- Added PWA features with React integration
- Configured concurrent development workflow running both frontend and backend

# System Architecture

## Frontend Architecture
- **Framework**: React 19.1.1 with Vite 7.1.2 for fast development and optimized builds
- **State Management**: React hooks (useState, useEffect, useRef) for component state
- **PWA Implementation**: Service worker for offline caching, web app manifest for installability
- **Styling**: Custom CSS with gradient backgrounds and responsive design
- **Component Structure**: Single-page React application with functional components

## Backend Architecture
- **API Server**: Express.js server running on port 3001
- **CORS Support**: Enabled for cross-origin requests from React frontend
- **File Upload**: Multer middleware for handling multipart form data with 10MB limit
- **Concurrent Development**: Uses concurrently package to run both API server and React dev server

## Text Processing Capabilities
- **OCR Integration**: Tesseract.js for extracting text from images (client-side processing)
- **Document Processing**: Server-side support for PDF (pdf-parse) and DOCX (mammoth) files
- **AI Text Generation**: Integration with Google Gemini API for generating Hindi content
- **Speech Recognition**: Web Speech API for voice input in Hindi

## External Service Integration
- **Google Gemini API**: For AI-powered Hindi text generation (requires GEMINI_API_KEY)
- **Web Speech API**: Browser-native speech synthesis and recognition
- **File Processing Libraries**: Tesseract.js for OCR, mammoth for DOCX, pdf-parse for PDF

## Development Tools
- **Build System**: Vite with React plugin for fast HMR and optimized production builds
- **Code Quality**: ESLint with React-specific rules and hooks linting
- **Development Server**: Configured to run on all interfaces (0.0.0.0:5000) for Replit compatibility
- **API Server**: Express server configured on port 3001 for backend endpoints

# External Dependencies

## React Framework Dependencies
- **React 19.1.1**: Latest React version for component architecture
- **React DOM 19.1.1**: DOM rendering for React components
- **Vite 7.1.2**: Build tool and development server
- **@vitejs/plugin-react 5.0.0**: Vite plugin for React support

## Backend API Dependencies
- **Express 5.1.0**: Web framework for API server
- **CORS 2.8.5**: Cross-origin resource sharing middleware
- **Multer 2.0.2**: File upload handling middleware
- **Node-fetch 3.3.2**: HTTP client for external API calls

## Text Processing Libraries
- **Tesseract.js 6.0.1**: Browser-based OCR for image text extraction
- **Mammoth 1.10.0**: DOCX document processing
- **PDF-parse 1.1.1**: PDF text extraction
- **Axios 1.11.0**: HTTP client for API requests

## Development & Build Tools
- **Concurrently 9.2.1**: Run multiple commands simultaneously
- **ESLint 9.33.0**: Code linting and quality assurance
- **TypeScript Types**: React and React DOM type definitions
- **Globals 16.3.0**: Global variable definitions for ESLint

## External APIs
- **Google Gemini API**: AI text generation service requiring GEMINI_API_KEY environment variable
- **Web Speech API**: Browser-native speech synthesis and recognition (no API key required)

# Project Structure

```
/
├── src/
│   ├── App.jsx          # Main React component with all TTS functionality
│   ├── App.css          # Complete styling for the application
│   └── main.jsx         # React entry point
├── public/
│   ├── manifest.json    # PWA manifest file
│   └── service-worker.js # Service worker for offline functionality
├── api-server.js        # Express API server for backend endpoints
├── package.json         # Dependencies and scripts
├── vite.config.js       # Vite configuration with server settings
└── index.html           # HTML template with PWA meta tags
```

# Running the Application

- **Development**: `npm start` - Runs both React frontend (port 5000) and API server (port 3001)
- **Frontend only**: `npm run dev` - Runs only the React development server
- **API only**: `npm run api` - Runs only the Express API server
- **Build**: `npm run build` - Creates production build