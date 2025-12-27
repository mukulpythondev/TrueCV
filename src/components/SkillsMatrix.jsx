import { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

const SkillsMatrix = ({ skills }) => {
  const [expandedSkill, setExpandedSkill] = useState(null);
  const [filter, setFilter] = useState('all');

  if (!skills || skills.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center">
        <p className="text-gray-500">No skills data available</p>
      </div>
    );
  }

  const getStatusConfig = (status, confidence) => {
    if (confidence >= 80) {
      return { 
        icon: CheckCircle, 
        color: 'text-green-500', 
        bg: 'bg-green-50', 
        label: 'Strong Evidence',
        border: 'border-green-200'
      };
    }
    if (confidence >= 60) {
      return { 
        icon: CheckCircle, 
        color: 'text-yellow-500', 
        bg: 'bg-yellow-50', 
        label: 'Moderate Evidence',
        border: 'border-yellow-200'
      };
    }
    if (confidence >= 40) {
      return { 
        icon: AlertCircle, 
        color: 'text-orange-500', 
        bg: 'bg-orange-50', 
        label: 'Weak Evidence',
        border: 'border-orange-200'
      };
    }
    return { 
      icon: XCircle, 
      color: 'text-red-500', 
      bg: 'bg-red-50', 
      label: 'Not Found',
      border: 'border-red-200'
    };
  };

  const filteredSkills = filter === 'all' 
    ? skills 
    : skills.filter(s => {
        if (filter === 'verified') return s.confidenceLevel >= 60;
        if (filter === 'unverified') return s.confidenceLevel < 60;
        return true;
      });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Skills Verification Matrix</h3>
        
        {/* Filter tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {['all', 'verified', 'unverified'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                filter === f 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Skills list */}
      <div className="divide-y divide-gray-100">
        {filteredSkills.map((skill, index) => {
          const config = getStatusConfig(skill.status, skill.confidenceLevel);
          const Icon = config.icon;
          const isExpanded = expandedSkill === index;

          return (
            <div key={index} className="hover:bg-gray-50 transition-colors">
              {/* Main row */}
              <button
                onClick={() => setExpandedSkill(isExpanded ? null : index)}
                className="w-full p-4 flex items-center gap-4 text-left"
              >
                {/* Status icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${config.bg}`}>
                  <Icon className={`w-5 h-5 ${config.color}`} />
                </div>

                {/* Skill name */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{skill.skill}</p>
                  <p className={`text-sm ${config.color}`}>{config.label}</p>
                </div>

                {/* Confidence bar */}
                <div className="w-32 hidden sm:block">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          skill.confidenceLevel >= 80 ? 'bg-green-500' :
                          skill.confidenceLevel >= 60 ? 'bg-yellow-500' :
                          skill.confidenceLevel >= 40 ? 'bg-orange-500' : 'bg-red-500'
                        }`}
                        style={{ width: `${skill.confidenceLevel}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-600 w-10">
                      {skill.confidenceLevel}%
                    </span>
                  </div>
                </div>

                {/* Expand icon */}
                {skill.evidence?.length > 0 && (
                  <div className="text-gray-400">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                )}
              </button>

              {/* Expanded evidence */}
              {isExpanded && skill.evidence?.length > 0 && (
                <div className="px-4 pb-4 pl-18">
                  <div className="ml-14 p-4 bg-gray-50 rounded-xl space-y-2">
                    <p className="text-sm font-medium text-gray-700 mb-2">Evidence Sources:</p>
                    {skill.evidence.map((ev, idx) => (
                      <a
                        key={idx}
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                      >
                        <ExternalLink className="w-4 h-4" />
                        {ev.name || ev.description}
                        {ev.stars > 0 && (
                          <span className="text-gray-400 text-xs">⭐ {ev.stars}</span>
                        )}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="p-4 bg-gray-50 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">
            {skills.filter(s => s.confidenceLevel >= 60).length} of {skills.length} skills verified
          </span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              Strong
            </span>
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              Moderate
            </span>
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              Weak/None
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillsMatrix;
