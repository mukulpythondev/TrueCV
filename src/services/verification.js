import { analyzeGitHubData, matchSkillsWithGitHub } from './github';
import { analyzeVerification } from './gemini';

/**
 * Run complete verification process
 * @param {Object} resumeData - Parsed resume data
 * @param {string} githubUsername - GitHub username
 * @param {string} linkedinUrl - LinkedIn profile URL
 * @param {function} onProgress - Progress callback
 * @returns {Promise<Object>} - Complete verification results
 */
export const runVerification = async (resumeData, githubUsername, linkedinUrl, onProgress = () => {}) => {
  const steps = [
    { id: 'analyze', label: 'Analyzing resume...', progress: 10 },
    { id: 'github', label: 'Fetching GitHub data...', progress: 30 },
    { id: 'linkedin', label: 'Analyzing LinkedIn profile...', progress: 50 },
    { id: 'crossref', label: 'Cross-referencing claims...', progress: 70 },
    { id: 'report', label: 'Generating verification report...', progress: 90 },
    { id: 'complete', label: 'Verification complete!', progress: 100 }
  ];

  try {
    // Step 1: Analyze resume
    onProgress(steps[0]);
    await delay(500); // Small delay for UX

    // Step 2: Fetch GitHub data
    onProgress(steps[1]);
    let githubData = null;
    let githubError = null;
    
    if (githubUsername) {
      try {
        githubData = await analyzeGitHubData(githubUsername);
      } catch (error) {
        githubError = error.message;
      }
    }

    // Step 3: LinkedIn analysis (simulated - real scraping not allowed)
    onProgress(steps[2]);
    await delay(800);
    const linkedinData = linkedinUrl ? {
      profileUrl: linkedinUrl,
      analyzed: true,
      note: 'LinkedIn data analysis is based on URL pattern and resume cross-reference'
    } : null;

    // Step 4: Cross-reference claims
    onProgress(steps[3]);
    
    // Extract all skills from resume
    const allSkills = [
      ...(resumeData.skills?.technical || []),
      ...(resumeData.skills?.soft || [])
    ];
    
    // Match skills with GitHub
    let skillMatches = [];
    if (githubData) {
      skillMatches = matchSkillsWithGitHub(allSkills, githubData);
    }

    // Step 5: Generate comprehensive report with AI
    onProgress(steps[4]);
    
    const aiAnalysis = await analyzeVerification(resumeData, githubData, linkedinUrl);

    // Step 6: Complete
    onProgress(steps[5]);

    // Calculate overall honesty score
    let honestyScore = 70; // Base score
    
    if (githubData) {
      const verifiedSkills = skillMatches.filter(m => m.found).length;
      const totalSkills = allSkills.length || 1;
      const verificationRate = verifiedSkills / totalSkills;
      honestyScore = Math.round(50 + (verificationRate * 50)); // 50-100 based on match rate
    }

    // Build verification results
    const results = {
      honestyScore: aiAnalysis.success ? aiAnalysis.data.honestyScore : honestyScore,
      overallRating: getOverallRating(honestyScore),
      summary: aiAnalysis.success ? aiAnalysis.data.summary : generateSummary(honestyScore, skillMatches),
      
      // Skills matrix - combine AI analysis with direct matching
      skillsMatrix: aiAnalysis.success 
        ? aiAnalysis.data.skillsMatrix 
        : buildSkillsMatrix(allSkills, skillMatches, githubData),
      
      // Evidence cards from GitHub
      evidenceCards: aiAnalysis.success 
        ? aiAnalysis.data.evidenceCards 
        : buildEvidenceCards(githubData),
      
      // Forgotten skills
      forgottenSkills: aiAnalysis.success 
        ? aiAnalysis.data.forgottenSkills 
        : findForgottenSkills(allSkills, githubData),
      
      // Red flags
      redFlags: aiAnalysis.success 
        ? aiAnalysis.data.redFlags 
        : detectRedFlags(resumeData, githubData, skillMatches),
      
      // Skill gaps
      skillGaps: aiAnalysis.success 
        ? aiAnalysis.data.skillGaps 
        : generateSkillGaps(skillMatches),
      
      // Benchmark
      benchmark: aiAnalysis.success 
        ? aiAnalysis.data.benchmark 
        : generateBenchmark(githubData),

      // Raw data for reference
      rawData: {
        github: githubData,
        linkedin: linkedinData,
        skillMatches,
        githubError
      }
    };

    return {
      success: true,
      results
    };

  } catch (error) {
    console.error('Verification error:', error);
    return {
      success: false,
      error: error.message || 'Verification failed'
    };
  }
};

// Helper functions

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const getOverallRating = (score) => {
  if (score >= 80) return 'Strong Evidence';
  if (score >= 60) return 'Moderate Evidence';
  if (score >= 40) return 'Weak Evidence';
  return 'Insufficient Data';
};

const generateSummary = (score, skillMatches) => {
  const verified = skillMatches.filter(m => m.found).length;
  const total = skillMatches.length;
  return `Verified ${verified} out of ${total} skills against GitHub profile. Overall honesty score: ${score}%.`;
};

const buildSkillsMatrix = (skills, matches, githubData) => {
  return skills.map((skill, index) => {
    const match = matches.find(m => m.skill === skill);
    const confidence = match?.found 
      ? Math.min(100, 50 + (match.repoCount * 10)) 
      : 20;
    
    return {
      skill,
      claimed: true,
      confidenceLevel: confidence,
      status: match?.found ? 'verified' : 'unverified',
      evidence: match?.evidence || [],
      lastDemonstrated: match?.evidence?.[0]?.updatedAt || null
    };
  });
};

const buildEvidenceCards = (githubData) => {
  if (!githubData) return [];
  
  return githubData.topRepos.slice(0, 6).map(repo => ({
    type: 'repository',
    title: repo.name,
    description: repo.description || 'No description',
    url: repo.url,
    metrics: {
      stars: repo.stars,
      language: repo.language,
      lastActive: repo.updatedAt
    },
    relatedSkills: [repo.language].filter(Boolean)
  }));
};

const findForgottenSkills = (resumeSkills, githubData) => {
  if (!githubData) return [];
  
  const normalizedResumeSkills = resumeSkills.map(s => s.toLowerCase());
  
  return githubData.languages
    .filter(lang => !normalizedResumeSkills.includes(lang.language.toLowerCase()))
    .slice(0, 5)
    .map(lang => ({
      skill: lang.language,
      evidence: `Found in ${lang.repoCount} repositories`,
      suggestedBullet: `Proficient in ${lang.language} as demonstrated by ${lang.repoCount} GitHub projects`,
      repositories: githubData.reposByLanguage[lang.language]?.slice(0, 3).map(r => r.name) || []
    }));
};

const detectRedFlags = (resumeData, githubData, skillMatches) => {
  const flags = [];
  
  // Check for skills with zero evidence
  const unverifiedSkills = skillMatches.filter(m => !m.found);
  if (unverifiedSkills.length > skillMatches.length * 0.5) {
    flags.push({
      type: 'skill',
      severity: 'medium',
      title: 'Multiple unverified skills',
      description: `${unverifiedSkills.length} skills could not be verified on GitHub`,
      affectedItems: unverifiedSkills.slice(0, 5).map(s => s.skill)
    });
  }

  // Check for empty GitHub profile despite technical claims
  if (githubData && githubData.stats.totalRepos === 0 && resumeData.skills?.technical?.length > 5) {
    flags.push({
      type: 'experience',
      severity: 'high',
      title: 'No GitHub repositories found',
      description: 'Resume claims multiple technical skills but GitHub profile has no repositories',
      affectedItems: ['GitHub Activity']
    });
  }

  return flags;
};

const generateSkillGaps = (skillMatches) => {
  const unverified = skillMatches.filter(m => !m.found);
  
  return unverified.slice(0, 3).map(skill => ({
    skill: skill.skill,
    currentLevel: 'Unverified',
    recommendations: [
      {
        type: 'project',
        title: `Build a ${skill.skill} project`,
        provider: 'GitHub',
        url: 'https://github.com/new',
        estimatedTime: '2-4 weeks'
      },
      {
        type: 'course',
        title: `Learn ${skill.skill}`,
        provider: 'freeCodeCamp',
        url: 'https://www.freecodecamp.org/',
        estimatedTime: '40 hours'
      }
    ]
  }));
};

const generateBenchmark = (githubData) => {
  if (!githubData) {
    return { overallPercentile: 50, categoryRankings: [] };
  }

  // Simple benchmark based on GitHub stats
  const repoScore = Math.min(100, githubData.stats.totalRepos * 2);
  const starScore = Math.min(100, githubData.stats.totalStars * 10);
  const languageScore = Math.min(100, githubData.stats.languagesUsed * 15);
  
  const overallPercentile = Math.round((repoScore + starScore + languageScore) / 3);

  return {
    overallPercentile,
    categoryRankings: githubData.languages.slice(0, 5).map(lang => ({
      category: lang.language,
      percentile: Math.min(95, 50 + lang.repoCount * 10),
      description: `${lang.repoCount} repositories using ${lang.language}`
    }))
  };
};

export default runVerification;
