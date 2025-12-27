import { Star, GitFork, ExternalLink, Calendar } from 'lucide-react';

const EvidenceCard = ({ evidence }) => {
  if (!evidence || evidence.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center">
        <p className="text-gray-500">No evidence cards available</p>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900">Evidence Cards</h3>
      
      <div className="grid md:grid-cols-2 gap-4">
        {evidence.map((item, index) => (
          <a
            key={index}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-300 hover:shadow-md transition-all"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium capitalize">
                    {item.type}
                  </span>
                  {item.metrics?.language && (
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded text-xs font-medium">
                      {item.metrics.language}
                    </span>
                  )}
                </div>
                <h4 className="font-semibold text-gray-900 mt-2 group-hover:text-blue-600 transition-colors truncate">
                  {item.title}
                </h4>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-500 flex-shrink-0" />
            </div>

            {/* Description */}
            {item.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {item.description}
              </p>
            )}

            {/* Metrics */}
            <div className="flex items-center gap-4 text-sm text-gray-500">
              {item.metrics?.stars !== undefined && (
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500" />
                  {item.metrics.stars}
                </span>
              )}
              {item.metrics?.forks !== undefined && (
                <span className="flex items-center gap-1">
                  <GitFork className="w-4 h-4" />
                  {item.metrics.forks}
                </span>
              )}
              {item.metrics?.lastActive && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(item.metrics.lastActive)}
                </span>
              )}
            </div>

            {/* Related skills */}
            {item.relatedSkills?.length > 0 && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex flex-wrap gap-1">
                  {item.relatedSkills.map((skill, idx) => (
                    <span 
                      key={idx}
                      className="px-2 py-0.5 bg-gray-50 text-gray-600 rounded text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </a>
        ))}
      </div>
    </div>
  );
};

export default EvidenceCard;
