import { CheckCircle, XCircle, AlertCircle, ExternalLink } from 'lucide-react';

const ComparisonView = ({ resumeData, verificationResults }) => {
  if (!resumeData || !verificationResults) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center">
        <p className="text-gray-500">Comparison data not available</p>
      </div>
    );
  }

  const skills = resumeData.skills?.technical || [];
  const skillsMatrix = verificationResults.skillsMatrix || [];

  // Map resume skills to verification results
  const comparisonData = skills.map(skill => {
    const verification = skillsMatrix.find(
      s => s.skill.toLowerCase() === skill.toLowerCase()
    );
    return {
      skill,
      verified: verification ? verification.confidenceLevel >= 60 : false,
      confidence: verification?.confidenceLevel || 0,
      evidence: verification?.evidence || []
    };
  });

  const getStatusIcon = (verified, confidence) => {
    if (verified || confidence >= 60) {
      return { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' };
    }
    if (confidence >= 40) {
      return { icon: AlertCircle, color: 'text-yellow-500', bg: 'bg-yellow-50' };
    }
    return { icon: XCircle, color: 'text-red-500', bg: 'bg-red-50' };
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900">Side-by-Side Comparison</h3>
        <p className="text-sm text-gray-600">Resume claims vs. verified evidence</p>
      </div>

      {/* Header row */}
      <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 border-b border-gray-100">
        <div className="font-medium text-gray-700">Resume Claim</div>
        <div className="font-medium text-gray-700">Verification Status</div>
      </div>

      {/* Comparison rows */}
      <div className="divide-y divide-gray-100">
        {comparisonData.map((item, index) => {
          const status = getStatusIcon(item.verified, item.confidence);
          const StatusIcon = status.icon;

          return (
            <div key={index} className="grid grid-cols-2 gap-4 p-4 hover:bg-gray-50 transition-colors">
              {/* Left side - Resume claim */}
              <div className="flex items-center gap-3">
                <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                  {item.skill}
                </span>
              </div>

              {/* Right side - Verification */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${status.bg}`}>
                    <StatusIcon className={`w-4 h-4 ${status.color}`} />
                  </div>
                  <div>
                    <span className={`text-sm font-medium ${status.color}`}>
                      {item.confidence >= 80 ? 'Strong Evidence' :
                       item.confidence >= 60 ? 'Moderate' :
                       item.confidence >= 40 ? 'Weak' : 'Not Found'}
                    </span>
                    {item.evidence.length > 0 && (
                      <p className="text-xs text-gray-500">
                        {item.evidence.length} source(s) found
                      </p>
                    )}
                  </div>
                </div>

                {/* Evidence link */}
                {item.evidence.length > 0 && item.evidence[0].url && (
                  <a
                    href={item.evidence[0].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="View evidence"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary footer */}
      <div className="p-4 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            {comparisonData.filter(d => d.verified || d.confidence >= 60).length} of {comparisonData.length} skills verified
          </span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-green-600">
              <CheckCircle className="w-4 h-4" />
              Verified
            </span>
            <span className="flex items-center gap-1 text-yellow-600">
              <AlertCircle className="w-4 h-4" />
              Partial
            </span>
            <span className="flex items-center gap-1 text-red-600">
              <XCircle className="w-4 h-4" />
              Unverified
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComparisonView;
