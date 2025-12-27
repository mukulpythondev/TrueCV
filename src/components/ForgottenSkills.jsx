import { Lightbulb, Copy, Check, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

const ForgottenSkills = ({ skills }) => {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!skills || skills.length === 0) {
    return null;
  }

  const handleCopy = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      toast.error('Failed to copy');
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl border border-purple-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
          <Lightbulb className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Skills You Forgot to Mention</h3>
          <p className="text-sm text-gray-600">
            We found {skills.length} skills in your GitHub that aren't on your resume
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {skills.map((item, index) => (
          <div 
            key={index}
            className="bg-white rounded-xl p-4 border border-purple-100"
          >
            <div className="flex items-start justify-between mb-2">
              <div>
                <span className="inline-flex items-center px-2 py-0.5 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium">
                  {item.skill}
                </span>
                <p className="text-sm text-gray-600 mt-1">{item.evidence}</p>
              </div>
            </div>

            {/* Suggested bullet point */}
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-gray-700 italic">
                  "{item.suggestedBullet}"
                </p>
                <button
                  onClick={() => handleCopy(item.suggestedBullet, index)}
                  className="flex-shrink-0 p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  title="Copy to clipboard"
                >
                  {copiedIndex === index ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Repository links */}
            {item.repositories?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {item.repositories.map((repo, idx) => (
                  <a
                    key={idx}
                    href={`https://github.com/${repo}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {repo}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ForgottenSkills;
