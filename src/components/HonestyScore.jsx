import { Shield, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const HonestyScore = ({ score, rating }) => {
  // Determine color based on score
  const getScoreColor = (score) => {
    if (score >= 80) return { bg: 'bg-green-500', text: 'text-green-500', light: 'bg-green-50', border: 'border-green-200' };
    if (score >= 60) return { bg: 'bg-yellow-500', text: 'text-yellow-500', light: 'bg-yellow-50', border: 'border-yellow-200' };
    return { bg: 'bg-red-500', text: 'text-red-500', light: 'bg-red-50', border: 'border-red-200' };
  };

  const colors = getScoreColor(score);
  
  // Calculate the circle progress
  const circumference = 2 * Math.PI * 45; // radius = 45
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className={`bg-white rounded-2xl border ${colors.border} p-6`}>
      <div className="flex items-center gap-6">
        {/* Circular Progress */}
        <div className="relative w-32 h-32 flex-shrink-0">
          <svg className="w-32 h-32 transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="64"
              cy="64"
              r="45"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-gray-200"
            />
            {/* Progress circle */}
            <circle
              cx="64"
              cy="64"
              r="45"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              className={colors.text}
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset,
                transition: 'stroke-dashoffset 1s ease-out'
              }}
            />
          </svg>
          {/* Score in center */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${colors.text}`}>{score}</span>
            <span className="text-xs text-gray-500">out of 100</span>
          </div>
        </div>

        {/* Score details */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Shield className={`w-5 h-5 ${colors.text}`} />
            <h3 className="text-lg font-semibold text-gray-900">Resume Honesty Score</h3>
          </div>
          
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${colors.light} ${colors.text} text-sm font-medium mb-3`}>
            {score >= 80 ? <TrendingUp className="w-4 h-4" /> : 
             score >= 60 ? <Minus className="w-4 h-4" /> : 
             <TrendingDown className="w-4 h-4" />}
            {rating || getScoreColor(score).label}
          </div>
          
          <p className="text-gray-600 text-sm">
            {score >= 80 
              ? 'This resume shows strong alignment between claims and verifiable evidence.'
              : score >= 60 
              ? 'This resume shows moderate evidence for most claims. Some skills need verification.'
              : 'This resume has limited verifiable evidence. Further investigation recommended.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default HonestyScore;
