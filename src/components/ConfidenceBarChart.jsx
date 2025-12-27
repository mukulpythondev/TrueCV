import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const ConfidenceBarChart = ({ skills }) => {
  if (!skills || skills.length === 0) {
    return null;
  }

  // Sort and take top skills
  const chartData = [...skills]
    .sort((a, b) => b.confidenceLevel - a.confidenceLevel)
    .slice(0, 10)
    .map(skill => ({
      name: skill.skill.length > 15 ? skill.skill.substring(0, 15) + '...' : skill.skill,
      fullName: skill.skill,
      confidence: skill.confidenceLevel
    }));

  const getBarColor = (confidence) => {
    if (confidence >= 80) return '#10B981';
    if (confidence >= 60) return '#F59E0B';
    if (confidence >= 40) return '#F97316';
    return '#EF4444';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Skill Confidence Distribution</h3>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
          >
            <XAxis 
              type="number" 
              domain={[0, 100]}
              tick={{ fill: '#9ca3af', fontSize: 12 }}
              tickLine={false}
              axisLine={{ stroke: '#e5e7eb' }}
            />
            <YAxis 
              type="category" 
              dataKey="name"
              tick={{ fill: '#374151', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              width={80}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
                      <p className="font-medium text-gray-900">{data.fullName}</p>
                      <p className={`text-sm font-semibold ${
                        data.confidence >= 80 ? 'text-green-600' :
                        data.confidence >= 60 ? 'text-yellow-600' :
                        data.confidence >= 40 ? 'text-orange-600' : 'text-red-600'
                      }`}>
                        {data.confidence}% confidence
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              dataKey="confidence" 
              radius={[0, 4, 4, 0]}
              maxBarSize={20}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.confidence)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-sm">
        <span className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-green-500 rounded"></div>
          Strong (80-100%)
        </span>
        <span className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-yellow-500 rounded"></div>
          Moderate (60-79%)
        </span>
        <span className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-orange-500 rounded"></div>
          Weak (40-59%)
        </span>
        <span className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-red-500 rounded"></div>
          Not Found (&lt;40%)
        </span>
      </div>
    </div>
  );
};

export default ConfidenceBarChart;
