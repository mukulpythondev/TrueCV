import { extractionModel, geminiModel } from '../config/gemini';

/**
 * Parse resume text and extract structured data using Gemini
 * @param {string} resumeContent - The resume content (text or base64 for PDF)
 * @param {boolean} isPdf - Whether the content is a PDF base64 string
 * @returns {Promise<Object>} - Parsed resume data
 */
export const parseResume = async (resumeContent, isPdf = false) => {
  const prompt = `You are an expert resume parser. Analyze the following resume and extract structured data in JSON format.

Extract the following information and return ONLY a valid JSON object (no markdown, no explanation):

{
  "personalInfo": {
    "name": "Full name",
    "email": "Email address",
    "phone": "Phone number",
    "location": "City, State/Country",
    "linkedinUrl": "LinkedIn profile URL if found",
    "githubUrl": "GitHub profile URL if found",
    "portfolioUrl": "Portfolio/website URL if found"
  },
  "summary": "Professional summary or objective statement",
  "skills": {
    "technical": ["List of technical skills like programming languages, frameworks, tools"],
    "soft": ["List of soft skills like leadership, communication"],
    "languages": ["Human languages with proficiency levels"]
  },
  "experience": [
    {
      "company": "Company name",
      "role": "Job title",
      "location": "City, State",
      "startDate": "Start date (YYYY-MM or MM/YYYY format)",
      "endDate": "End date or 'Present'",
      "duration": "Calculated duration",
      "responsibilities": ["List of key responsibilities and achievements"],
      "technologies": ["Technologies used in this role"]
    }
  ],
  "education": [
    {
      "institution": "University/School name",
      "degree": "Degree type (e.g., Bachelor's, Master's)",
      "field": "Field of study",
      "year": "Graduation year",
      "gpa": "GPA if mentioned"
    }
  ],
  "projects": [
    {
      "name": "Project name",
      "description": "Brief description",
      "technologies": ["Technologies used"],
      "url": "Project URL if available",
      "highlights": ["Key achievements or features"]
    }
  ],
  "certifications": [
    {
      "name": "Certification name",
      "issuer": "Issuing organization",
      "date": "Date obtained",
      "url": "Verification URL if available"
    }
  ]
}

Important:
- Extract ALL information you can find
- Use null for missing fields
- Be precise with dates and durations
- Include all technical skills mentioned anywhere in the resume
- Parse URLs correctly

Resume Content:
${resumeContent}`;

  try {
    let result;
    
    if (isPdf) {
      // For PDF files, use multimodal capabilities
      const base64Data = resumeContent.split(',')[1];
      result = await extractionModel.generateContent([
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: base64Data
          }
        },
        { text: prompt }
      ]);
    } else {
      // For text content
      result = await extractionModel.generateContent(prompt);
    }
    
    const responseText = result.response.text();
    
    // Clean the response - remove markdown code blocks if present
    let cleanedResponse = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    
    // Parse JSON
    const parsedData = JSON.parse(cleanedResponse);
    
    return {
      success: true,
      data: parsedData
    };
  } catch (error) {
    console.error('Resume parsing error:', error);
    return {
      success: false,
      error: error.message || 'Failed to parse resume'
    };
  }
};

/**
 * Analyze resume against GitHub and LinkedIn data
 * @param {Object} resumeData - Parsed resume data
 * @param {Object} githubData - GitHub profile and repos data
 * @param {string} linkedinUrl - LinkedIn profile URL
 * @returns {Promise<Object>} - Verification results
 */
export const analyzeVerification = async (resumeData, githubData, linkedinUrl) => {
  const prompt = `You are an expert resume verification analyst. Analyze the resume claims against the actual evidence from GitHub.

RESUME DATA:
${JSON.stringify(resumeData, null, 2)}

GITHUB DATA:
${JSON.stringify(githubData, null, 2)}

LINKEDIN URL: ${linkedinUrl || 'Not provided'}

Provide a comprehensive verification analysis in this exact JSON format:

{
  "honestyScore": 85,
  "overallRating": "Strong Evidence|Moderate Evidence|Weak Evidence|Insufficient Data",
  "summary": "Brief overall assessment",
  
  "skillsMatrix": [
    {
      "skill": "Skill name",
      "claimed": true,
      "confidenceLevel": 85,
      "status": "verified|partial|unverified|not_claimed",
      "evidence": [
        {
          "source": "GitHub",
          "description": "Found in 5 repositories",
          "url": "https://github.com/..."
        }
      ],
      "lastDemonstrated": "2024-01"
    }
  ],
  
  "evidenceCards": [
    {
      "type": "repository|contribution|project",
      "title": "Project/Repo name",
      "description": "Brief description",
      "url": "URL",
      "metrics": {
        "stars": 10,
        "language": "Python",
        "lastActive": "2024-01-15"
      },
      "relatedSkills": ["Python", "Django"]
    }
  ],
  
  "forgottenSkills": [
    {
      "skill": "Skill found but not on resume",
      "evidence": "Found in X repositories",
      "suggestedBullet": "Proficient in X as demonstrated by...",
      "repositories": ["repo1", "repo2"]
    }
  ],
  
  "redFlags": [
    {
      "type": "timeline|claim|skill|experience",
      "severity": "high|medium|low",
      "title": "Brief title",
      "description": "Detailed explanation",
      "affectedItems": ["Item 1", "Item 2"]
    }
  ],
  
  "skillGaps": [
    {
      "skill": "Skill with weak evidence",
      "currentLevel": "Beginner|Intermediate|None",
      "recommendations": [
        {
          "type": "course|project|certification",
          "title": "Resource name",
          "provider": "Coursera/Udemy/etc",
          "url": "https://...",
          "estimatedTime": "2 weeks"
        }
      ]
    }
  ],
  
  "benchmark": {
    "overallPercentile": 75,
    "categoryRankings": [
      {
        "category": "Python",
        "percentile": 80,
        "description": "Above average based on GitHub activity"
      }
    ]
  }
}

Important:
- Be fair but thorough in analysis
- Assign confidence levels 0-100
- Only flag genuine concerns as red flags
- Provide actionable recommendations
- Base benchmarks on GitHub activity metrics`;

  try {
    const result = await geminiModel.generateContent(prompt);
    const responseText = result.response.text();
    
    // Clean the response
    let cleanedResponse = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    
    const analysisData = JSON.parse(cleanedResponse);
    
    return {
      success: true,
      data: analysisData
    };
  } catch (error) {
    console.error('Verification analysis error:', error);
    return {
      success: false,
      error: error.message || 'Failed to analyze verification'
    };
  }
};

/**
 * Generate interview questions based on verified skills
 * @param {Object} verificationData - Verification results
 * @param {string} level - Junior, Mid, or Senior
 * @returns {Promise<Object>} - Generated questions
 */
export const generateInterviewQuestions = async (verificationData, level = 'Mid') => {
  const prompt = `Based on this verification data, generate technical interview questions.

VERIFICATION DATA:
${JSON.stringify(verificationData, null, 2)}

CANDIDATE LEVEL: ${level}

Generate 10 interview questions targeting verified skills. Return JSON format:

{
  "questions": [
    {
      "id": 1,
      "category": "Skill category",
      "skill": "Specific skill",
      "difficulty": "easy|medium|hard",
      "question": "The interview question",
      "expectedAnswer": "Key points to look for in the answer",
      "followUp": "Optional follow-up question",
      "timeAllocation": "5 minutes"
    }
  ],
  "recommendedOrder": [1, 3, 5, 2, 4],
  "totalTime": "45 minutes"
}

Focus on:
- Skills with strong evidence (to validate depth)
- Skills with weak evidence (to probe further)
- Red flag areas (to clarify concerns)`;

  try {
    const result = await geminiModel.generateContent(prompt);
    const responseText = result.response.text();
    
    let cleanedResponse = responseText
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    
    const questionsData = JSON.parse(cleanedResponse);
    
    return {
      success: true,
      data: questionsData
    };
  } catch (error) {
    console.error('Question generation error:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate questions'
    };
  }
};
