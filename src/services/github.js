/**
 * GitHub API Service
 * Fetches public data from GitHub for verification
 */

const GITHUB_API_BASE = 'https://api.github.com';

/**
 * Fetch GitHub user profile
 * @param {string} username - GitHub username
 * @returns {Promise<Object>} - User profile data
 */
export const fetchGitHubProfile = async (username) => {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/users/${username}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('GitHub user not found');
      }
      if (response.status === 403) {
        throw new Error('GitHub API rate limit exceeded. Please try again later.');
      }
      throw new Error('Failed to fetch GitHub profile');
    }
    
    return await response.json();
  } catch (error) {
    console.error('GitHub profile fetch error:', error);
    throw error;
  }
};

/**
 * Fetch user's public repositories
 * @param {string} username - GitHub username
 * @param {number} perPage - Number of repos per page (max 100)
 * @returns {Promise<Array>} - Array of repositories
 */
export const fetchGitHubRepos = async (username, perPage = 100) => {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/users/${username}/repos?sort=updated&per_page=${perPage}`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch repositories');
    }
    
    return await response.json();
  } catch (error) {
    console.error('GitHub repos fetch error:', error);
    throw error;
  }
};

/**
 * Fetch languages for a repository
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Promise<Object>} - Language statistics
 */
export const fetchRepoLanguages = async (owner, repo) => {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/languages`);
    
    if (!response.ok) {
      return {};
    }
    
    return await response.json();
  } catch (error) {
    console.error('Language fetch error:', error);
    return {};
  }
};

/**
 * Analyze GitHub data for verification
 * @param {string} username - GitHub username
 * @returns {Promise<Object>} - Analyzed GitHub data
 */
export const analyzeGitHubData = async (username) => {
  if (!username) {
    return null;
  }

  try {
    // Fetch profile and repos in parallel
    const [profile, repos] = await Promise.all([
      fetchGitHubProfile(username),
      fetchGitHubRepos(username)
    ]);

    // Analyze languages across all repos
    const languageStats = {};
    const reposByLanguage = {};
    
    repos.forEach(repo => {
      if (repo.language) {
        languageStats[repo.language] = (languageStats[repo.language] || 0) + 1;
        if (!reposByLanguage[repo.language]) {
          reposByLanguage[repo.language] = [];
        }
        reposByLanguage[repo.language].push({
          name: repo.name,
          url: repo.html_url,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          description: repo.description,
          updatedAt: repo.updated_at
        });
      }
    });

    // Sort languages by frequency
    const sortedLanguages = Object.entries(languageStats)
      .sort((a, b) => b[1] - a[1])
      .map(([lang, count]) => ({ language: lang, repoCount: count }));

    // Get top repositories
    const topRepos = repos
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
      .slice(0, 10)
      .map(repo => ({
        name: repo.name,
        url: repo.html_url,
        description: repo.description,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        language: repo.language,
        updatedAt: repo.updated_at,
        topics: repo.topics || []
      }));

    // Recent activity
    const recentActivity = repos
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, 5)
      .map(repo => ({
        name: repo.name,
        url: repo.html_url,
        updatedAt: repo.updated_at,
        language: repo.language
      }));

    // Calculate metrics
    const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
    const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
    const hasOriginalRepos = repos.filter(r => !r.fork).length;

    return {
      profile: {
        username: profile.login,
        name: profile.name,
        bio: profile.bio,
        company: profile.company,
        location: profile.location,
        publicRepos: profile.public_repos,
        followers: profile.followers,
        following: profile.following,
        createdAt: profile.created_at,
        avatarUrl: profile.avatar_url,
        profileUrl: profile.html_url
      },
      stats: {
        totalRepos: repos.length,
        originalRepos: hasOriginalRepos,
        forkedRepos: repos.length - hasOriginalRepos,
        totalStars,
        totalForks,
        languagesUsed: sortedLanguages.length
      },
      languages: sortedLanguages,
      reposByLanguage,
      topRepos,
      recentActivity,
      allRepos: repos.map(repo => ({
        name: repo.name,
        url: repo.html_url,
        language: repo.language,
        stars: repo.stargazers_count,
        description: repo.description,
        isFork: repo.fork,
        updatedAt: repo.updated_at
      }))
    };
  } catch (error) {
    console.error('GitHub analysis error:', error);
    throw error;
  }
};

/**
 * Match resume skills against GitHub data
 * @param {Array} resumeSkills - Skills from resume
 * @param {Object} githubData - Analyzed GitHub data
 * @returns {Array} - Matched skills with evidence
 */
export const matchSkillsWithGitHub = (resumeSkills, githubData) => {
  if (!resumeSkills || !githubData) return [];

  const normalizedSkills = resumeSkills.map(skill => skill.toLowerCase());
  
  const matches = normalizedSkills.map(skill => {
    // Check if skill matches any language
    const matchingLanguage = githubData.languages.find(
      lang => lang.language.toLowerCase().includes(skill) || skill.includes(lang.language.toLowerCase())
    );

    // Check if skill appears in repo topics or names
    const reposWithSkill = githubData.allRepos.filter(repo => {
      const nameMatch = repo.name.toLowerCase().includes(skill);
      const descMatch = repo.description?.toLowerCase().includes(skill);
      const langMatch = repo.language?.toLowerCase() === skill;
      return nameMatch || descMatch || langMatch;
    });

    if (matchingLanguage || reposWithSkill.length > 0) {
      return {
        skill: resumeSkills[normalizedSkills.indexOf(skill)],
        found: true,
        repoCount: matchingLanguage?.repoCount || reposWithSkill.length,
        evidence: reposWithSkill.slice(0, 3).map(r => ({
          name: r.name,
          url: r.url,
          stars: r.stars
        }))
      };
    }

    return {
      skill: resumeSkills[normalizedSkills.indexOf(skill)],
      found: false,
      repoCount: 0,
      evidence: []
    };
  });

  return matches;
};
