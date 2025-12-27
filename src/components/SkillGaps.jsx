import { BookOpen, ExternalLink, Clock } from 'lucide-react';

const SkillGaps = ({ gaps }) => {
  if (!gaps || gaps.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Skill Gap Analysis</h3>
          <p className="text-sm text-gray-600">Personalized learning recommendations</p>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {gaps.map((gap, index) => (
          <div key={index} className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-lg text-sm font-medium">
                  {gap.skill}
                </span>
                <span className="text-xs text-gray-500">
                  Current: {gap.currentLevel}
                </span>
              </div>
            </div>

            {gap.recommendations?.length > 0 && (
              <div className="space-y-2">
                {gap.recommendations.map((rec, idx) => (
                  <a
                    key={idx}
                    href={rec.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        rec.type === 'course' ? 'bg-blue-100' : 
                        rec.type === 'project' ? 'bg-green-100' : 'bg-purple-100'
                      }`}>
                        <BookOpen className={`w-4 h-4 ${
                          rec.type === 'course' ? 'text-blue-600' : 
                          rec.type === 'project' ? 'text-green-600' : 'text-purple-600'
                        }`} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm group-hover:text-blue-600 transition-colors">
                          {rec.title}
                        </p>
                        <p className="text-xs text-gray-500">{rec.provider}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      {rec.estimatedTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {rec.estimatedTime}
                        </span>
                      )}
                      <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                    </div>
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

export default SkillGaps;
