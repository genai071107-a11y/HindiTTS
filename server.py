#!/usr/bin/env python3
import os
import json
import requests
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import threading
import time
import io
import cgi
from PyPDF2 import PdfReader
from docx import Document

class CustomHandler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path == '/api/generate-text':
            try:
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                data = json.loads(post_data.decode('utf-8'))
                
                topic = data.get('topic', '')
                if not topic:
                    self.send_error(400, "Topic is required")
                    return
                
                # Generate Hindi text using Gemini API
                generated_text = generate_hindi_text(topic)
                
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                response = {'text': generated_text}
                self.wfile.write(json.dumps(response, ensure_ascii=False).encode('utf-8'))
                
            except Exception as e:
                print(f"Error: {e}")
                self.send_error(500, f"Internal server error: {str(e)}")
                
        elif self.path == '/api/extract-document-text':
            try:
                # Parse multipart form data
                content_type = self.headers['content-type']
                if not content_type.startswith('multipart/form-data'):
                    self.send_error(400, "Expected multipart/form-data")
                    return
                
                # Parse the multipart data
                form = cgi.FieldStorage(
                    fp=self.rfile,
                    headers=self.headers,
                    environ={'REQUEST_METHOD': 'POST'}
                )
                
                if 'document' not in form:
                    self.send_error(400, "Document file is required")
                    return
                
                doc_file = form['document']
                filename = doc_file.filename.lower()
                
                if not (filename.endswith('.pdf') or filename.endswith('.doc') or filename.endswith('.docx')):
                    self.send_error(400, "File must be PDF, DOC, or DOCX")
                    return
                
                # Extract text based on file type
                file_data = doc_file.file.read()
                
                if filename.endswith('.pdf'):
                    extracted_text = extract_pdf_text(file_data)
                elif filename.endswith('.docx'):
                    extracted_text = extract_docx_text(file_data)
                elif filename.endswith('.doc'):
                    extracted_text = "DOC files are not supported. Please convert to DOCX or PDF format."
                else:
                    extracted_text = "Unsupported file format."
                
                self.send_response(200)
                self.send_header('Content-type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                
                response = {'text': extracted_text}
                self.wfile.write(json.dumps(response, ensure_ascii=False).encode('utf-8'))
                
            except Exception as e:
                print(f"Document processing error: {e}")
                self.send_error(500, f"Document processing error: {str(e)}")
        else:
            self.send_error(404, "Not found")
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

def generate_hindi_text(topic):
    """Generate Hindi text using Google Gemini API"""
    api_key = os.environ.get('GEMINI_API_KEY')
    if not api_key:
        return "API key नहीं मिली। कृपया GEMINI_API_KEY सेट करें।"
    
    try:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key={api_key}"
        
        prompt = f"""कृपया '{topic}' विषय पर हिंदी में एक छोटा और रोचक लेख लिखें। लेख लगभग 150-200 शब्दों का होना चाहिए और आसान हिंदी में लिखा गया होना चाहिए। कृपया केवल हिंदी पाठ ही वापस करें, कोई अतिरिक्त जानकारी या स्पष्टीकरण नहीं।"""
        
        payload = {
            "contents": [{
                "parts": [{
                    "text": prompt
                }]
            }],
            "generationConfig": {
                "temperature": 0.7,
                "topK": 40,
                "topP": 0.95,
                "maxOutputTokens": 300
            }
        }
        
        headers = {
            'Content-Type': 'application/json'
        }
        
        response = requests.post(url, json=payload, headers=headers, timeout=30)
        response.raise_for_status()
        
        result = response.json()
        
        if 'candidates' in result and len(result['candidates']) > 0:
            if 'content' in result['candidates'][0] and 'parts' in result['candidates'][0]['content']:
                generated_text = result['candidates'][0]['content']['parts'][0]['text']
                return generated_text.strip()
        
        return f"'{topic}' के बारे में टेक्स्ट जेनरेट करने में समस्या हुई।"
        
    except requests.exceptions.RequestException as e:
        print(f"API request error: {e}")
        return f"API कॉल में त्रुटि हुई। कृपया बाद में कोशिश करें।"
    except Exception as e:
        print(f"Unexpected error: {e}")
        return f"अनपेक्षित त्रुटि हुई: {str(e)}"

def extract_pdf_text(pdf_data):
    """Extract text from PDF using PyPDF2"""
    try:
        # Create a file-like object from the PDF data
        pdf_file = io.BytesIO(pdf_data)
        
        # Create a PDF reader object
        pdf_reader = PdfReader(pdf_file)
        
        # Extract text from all pages
        text = ""
        for page_num in range(len(pdf_reader.pages)):
            page = pdf_reader.pages[page_num]
            page_text = page.extract_text()
            text += page_text + "\n"
        
        # Clean up the text
        text = text.strip()
        
        if not text:
            return "PDF से टेक्स्ट निकालने में समस्या हुई। कृपया सुनिश्चित करें कि PDF में टेक्स्ट है (स्कैन की गई इमेज नहीं)।"
        
        return text
        
    except Exception as e:
        print(f"PDF extraction error: {e}")
        return f"PDF प्रोसेसिंग में त्रुटि: {str(e)}"

def extract_docx_text(docx_data):
    """Extract text from DOCX using python-docx"""
    try:
        # Create a file-like object from the DOCX data
        docx_file = io.BytesIO(docx_data)
        
        # Create a Document object
        doc = Document(docx_file)
        
        # Extract text from all paragraphs
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        
        # Extract text from tables if any
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    text += cell.text + " "
                text += "\n"
        
        # Clean up the text
        text = text.strip()
        
        if not text:
            return "DOCX से टेक्स्ट निकालने में समस्या हुई। कृपया सुनिश्चित करें कि फाइल में टेक्स्ट है।"
        
        return text
        
    except Exception as e:
        print(f"DOCX extraction error: {e}")
        return f"DOCX प्रोसेसिंग में त्रुटि: {str(e)}"

def run_server():
    """Run the HTTP server"""
    import socket
    
    # Find available port starting from 5000
    port = 5000
    while port < 5010:
        try:
            server_address = ('', port)
            httpd = HTTPServer(server_address, CustomHandler)
            print(f"Server running on http://0.0.0.0:{port}")
            httpd.serve_forever()
            break
        except OSError as e:
            if e.errno == 98:  # Address already in use
                port += 1
                continue
            else:
                raise

if __name__ == '__main__':
    run_server()