// Google Gemini API Configuration
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "YOUR_GEMINI_API_KEY";

// Initialize the Gemini API client
const genAI = new GoogleGenerativeAI(API_KEY);

// Use Gemini 1.5 Flash model (better free tier limits)
export const geminiModel = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash",
  generationConfig: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 8192,
  }
});

// Model for structured data extraction (lower temperature for consistency)
export const extractionModel = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash",
  generationConfig: {
    temperature: 0.3,
    topK: 20,
    topP: 0.9,
    maxOutputTokens: 8192,
  }
});

export default genAI;
