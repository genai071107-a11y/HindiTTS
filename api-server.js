#!/usr/bin/env node
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// API Routes
app.post('/api/generate-text', async (req, res) => {
  try {
    const { topic } = req.body;
    
    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ 
        text: "API key नहीं मिली। कृपया GEMINI_API_KEY सेट करें।" 
      });
    }

    // Import fetch dynamically
    const fetch = (await import('node-fetch')).default;
    
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;
    
    const prompt = `कृपया '${topic}' विषय पर हिंदी में एक छोटा और रोचक लेख लिखें। लेख लगभग 150-200 शब्दों का होना चाहिए और आसान हिंदी में लिखा गया होना चाहिए। कृपया केवल हिंदी पाठ ही वापस करें, कोई अतिरिक्त जानकारी या स्पष्टीकरण नहीं।`;
    
    const payload = {
      contents: [{
        parts: [{
          text: prompt
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 300
      }
    };
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    const result = await response.json();
    
    if (result.candidates && result.candidates.length > 0) {
      if (result.candidates[0].content && result.candidates[0].content.parts) {
        const generatedText = result.candidates[0].content.parts[0].text;
        return res.json({ text: generatedText.trim() });
      }
    }
    
    res.json({ text: `'${topic}' के बारे में टेक्स्ट जेनरेट करने में समस्या हुई।` });
    
  } catch (error) {
    console.error('AI generation error:', error);
    res.json({ text: `API कॉल में त्रुटि हुई। कृपया बाद में कोशिश करें।` });
  }
});

app.post('/api/extract-document-text', upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Document file is required' });
    }

    const filename = req.file.originalname.toLowerCase();
    
    if (!filename.endsWith('.pdf') && !filename.endsWith('.docx') && !filename.endsWith('.doc')) {
      return res.status(400).json({ error: 'File must be PDF, DOC, or DOCX' });
    }

    let extractedText = '';

    if (filename.endsWith('.pdf')) {
      // For PDF processing, we'll need pdf-parse
      try {
        const pdfParse = (await import('pdf-parse')).default;
        const data = await pdfParse(req.file.buffer);
        extractedText = data.text;
      } catch (error) {
        extractedText = "PDF प्रोसेसिंग के लिए pdf-parse पैकेज की आवश्यकता है। कृपया इसे इंस्टॉल करें।";
      }
    } else if (filename.endsWith('.docx')) {
      // For DOCX processing, we'll need mammoth
      try {
        const mammoth = (await import('mammoth')).default;
        const result = await mammoth.extractRawText({ buffer: req.file.buffer });
        extractedText = result.value;
      } catch (error) {
        extractedText = "DOCX प्रोसेसिंग के लिए mammoth पैकेज की आवश्यकता है। कृपया इसे इंस्टॉल करें।";
      }
    } else {
      extractedText = "DOC files are not supported. Please convert to DOCX or PDF format.";
    }

    if (!extractedText.trim()) {
      extractedText = "फाइल से टेक्स्ट निकालने में समस्या हुई। कृपया सुनिश्चित करें कि फाइल में टेक्स्ट है।";
    }

    res.json({ text: extractedText });
    
  } catch (error) {
    console.error('Document processing error:', error);
    res.status(500).json({ error: `Document processing error: ${error.message}` });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API server is running' });
});

app.listen(port, '0.0.0.0', () => {
  console.log(`API server running on http://0.0.0.0:${port}`);
});