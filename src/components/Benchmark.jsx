import { TrendingUp } from 'lucide-react';

const Benchmark = ({ data }) => {
  if (!data) {
    return null;
  }

  const getPercentileColor = (percentile) => {
    if (percentile >= 75) return 'text-green-600 bg-green-100';
    if (percentile >= 50) return 'text-blue-600 bg-blue-100';
    if (percentile >= 25) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Comparative Benchmark</h3>
          <p className="text-sm text-gray-600">How you compare to similar profiles</p>
        </div>
      </div>

      <div className="p-6">
        {/* Overall percentile */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full ${getPercentileColor(data.overallPercentile)}`}>
            <div>
              <div className="text-3xl font-bold">{data.overallPercentile}</div>
              <div className="text-xs opacity-70">percentile</div>
            </div>
          </div>
          <p className="mt-3 text-gray-600">
            You rank in the <span className="font-semibold">top {100 - data.overallPercentile}%</span> based on GitHub activity
          </p>
        </div>

        {/* Category rankings */}
        {data.categoryRankings?.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-700">Skill Rankings</h4>
            {data.categoryRankings.map((ranking, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="w-24 flex-shrink-0">
                  <span className="text-sm font-medium text-gray-900">{ranking.category}</span>
                </div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        ranking.percentile >= 75 ? 'bg-green-500' :
                        ranking.percentile >= 50 ? 'bg-blue-500' :
                        ranking.percentile >= 25 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${ranking.percentile}%` }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm font-medium text-gray-600 w-12 text-right">
                  {ranking.percentile}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Benchmark;
