import os
import json
import tempfile
import shutil
import io
from typing import Optional, Dict, Any
from pathlib import Path

import pdfplumber
import PyPDF2
import pytesseract
from PIL import Image
import docx
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import google.generativeai as genai
from dotenv import load_dotenv
import aiofiles

# Load environment variables
load_dotenv()

app = FastAPI(title="Legal Document Simplifier", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],  # React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY environment variable is required")

genai.configure(api_key=GEMINI_API_KEY)

def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from PDF file, with OCR fallback for scanned PDFs."""
    text = ""
    
    # Try pdfplumber first
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception as e:
        print(f"pdfplumber failed: {e}")
    
    # If no text extracted, try PyPDF2
    if not text.strip():
        try:
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                for page in pdf_reader.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + "\n"
        except Exception as e:
            print(f"PyPDF2 failed: {e}")
    
    # If still no text, try OCR (for scanned PDFs)
    if not text.strip():
        try:
            # Convert PDF to images and use OCR
            import fitz  # PyMuPDF
            doc = fitz.open(file_path)
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                pix = page.get_pixmap()
                img_data = pix.tobytes("png")
                img = Image.open(io.BytesIO(img_data))
                page_text = pytesseract.image_to_string(img)
                text += page_text + "\n"
            doc.close()
        except Exception as e:
            print(f"OCR failed: {e}")
    
    return text.strip()

def extract_text_from_docx(file_path: str) -> str:
    """Extract text from DOCX file."""
    try:
        doc = docx.Document(file_path)
        text = ""
        for paragraph in doc.paragraphs:
            text += paragraph.text + "\n"
        return text.strip()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading DOCX file: {str(e)}")

def clean_text(text: str) -> str:
    """Clean and preprocess extracted text."""
    # Remove excessive whitespace
    text = " ".join(text.split())
    
    # Remove page numbers and headers/footers (basic cleanup)
    lines = text.split('\n')
    cleaned_lines = []
    for line in lines:
        line = line.strip()
        if line and len(line) > 10:  # Filter out very short lines (likely page numbers)
            cleaned_lines.append(line)
    
    return '\n'.join(cleaned_lines)

def create_simplification_prompt(document_text: str) -> str:
    """Create the prompt for document simplification."""
    return f"""You are an expert AI legal assistant. 
Simplify the following legal document for a person with no legal background. 

### Instructions:
1. Provide a **short paragraph** summarizing the document's purpose.
2. List **key obligations and responsibilities** of each party in simple bullet points.
3. Identify and explain any **potentially risky or unusual clauses** with a ⚠️ marker.
4. Write in **clear, plain, everyday language**. 
5. Avoid legal jargon. Use short, direct sentences.
6. Return ONLY valid JSON in this exact format (no markdown, no code blocks):

{{
  "purpose": "...",
  "responsibilities": {{
     "partyA": ["..."],
     "partyB": ["..."]
  }},
  "riskyClauses": [
     {{"clause": "original snippet", "explanation": "simplified explanation"}}
  ],
  "fullSummary": [
     {{"clause": "original snippet", "explanation": "plain-language version"}}
  ]
}}

IMPORTANT: Return only the JSON object, no additional text, no markdown formatting, no code blocks.

Here is the document:
{document_text}"""

def create_question_prompt(question: str, document_text: str) -> str:
    """Create the prompt for answering questions about the document."""
    return f"""The user asked: "{question}". 

Find the most relevant clause in the document and explain it simply in plain language. Avoid legal jargon and make it easy to understand.

Document:
{document_text}

Answer:"""

async def call_gemini(prompt: str, model: str = "gemini-1.5-flash") -> str:
    """Call Gemini API with the given prompt."""
    try:
        model_instance = genai.GenerativeModel(model)
        
        # Create the full prompt with system instructions
        full_prompt = f"""You are a helpful legal assistant that simplifies complex legal documents into plain language.

{prompt}"""
        
        response = model_instance.generate_content(
            full_prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.3,
                max_output_tokens=4000,
            )
        )
        return response.text
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")

@app.post("/simplify")
async def simplify_document(
    text: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    """Simplify a legal document from text or uploaded file."""
    
    if not text and not file:
        raise HTTPException(status_code=400, detail="Either text or file must be provided")
    
    document_text = ""
    temp_file_path = None
    
    try:
        if file:
            # Validate file type
            if file.content_type not in ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
                raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported")
            
            # Save uploaded file temporarily
            with tempfile.NamedTemporaryFile(delete=False, suffix=f".{file.filename.split('.')[-1]}") as temp_file:
                content = await file.read()
                temp_file.write(content)
                temp_file_path = temp_file.name
            
            # Extract text based on file type
            if file.content_type == "application/pdf":
                document_text = extract_text_from_pdf(temp_file_path)
            elif file.content_type == "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
                document_text = extract_text_from_docx(temp_file_path)
            
            if not document_text.strip():
                raise HTTPException(status_code=400, detail="No text could be extracted from the file")
        
        if text:
            document_text = text
        
        # Clean the text
        document_text = clean_text(document_text)
        
        if len(document_text) < 50:
            raise HTTPException(status_code=400, detail="Document text is too short to process")
        
        # Create prompt and call Gemini
        prompt = create_simplification_prompt(document_text)
        response = await call_gemini(prompt)
        
        # Try to parse JSON response
        try:
            # Clean the response - remove markdown code blocks if present
            cleaned_response = response.strip()
            if cleaned_response.startswith('```json'):
                cleaned_response = cleaned_response[7:]  # Remove ```json
            if cleaned_response.endswith('```'):
                cleaned_response = cleaned_response[:-3]  # Remove ```
            cleaned_response = cleaned_response.strip()
            
            result = json.loads(cleaned_response)
            # Add original text for Q&A functionality
            result["originalText"] = document_text
        except json.JSONDecodeError as e:
            # If JSON parsing fails, return the raw response
            print(f"JSON parsing error: {e}")
            print(f"Response was: {response}")
            result = {"raw_response": response, "originalText": document_text}
        
        return JSONResponse(content=result)
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")
    
    finally:
        # Clean up temporary file
        if temp_file_path and os.path.exists(temp_file_path):
            os.unlink(temp_file_path)

@app.post("/ask")
async def ask_question(
    question: str = Form(...),
    document_text: str = Form(...)
):
    """Answer a question about the document."""
    
    if not question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    
    if not document_text.strip():
        raise HTTPException(status_code=400, detail="Document text cannot be empty")
    
    try:
        prompt = create_question_prompt(question, document_text)
        response = await call_gemini(prompt)
        
        return JSONResponse(content={"answer": response})
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing question: {str(e)}")

@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "message": "Legal Document Simplifier API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
