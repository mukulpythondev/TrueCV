import { AlertTriangle, AlertCircle, Info } from 'lucide-react';

const RedFlags = ({ flags }) => {
  if (!flags || flags.length === 0) {
    return null;
  }

  const getSeverityConfig = (severity) => {
    switch (severity) {
      case 'high':
        return {
          icon: AlertTriangle,
          bg: 'bg-red-50',
          border: 'border-red-200',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
          badge: 'bg-red-100 text-red-700',
          label: 'High Risk'
        };
      case 'medium':
        return {
          icon: AlertCircle,
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          iconBg: 'bg-yellow-100',
          iconColor: 'text-yellow-600',
          badge: 'bg-yellow-100 text-yellow-700',
          label: 'Medium Risk'
        };
      default:
        return {
          icon: Info,
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          iconBg: 'bg-gray-100',
          iconColor: 'text-gray-600',
          badge: 'bg-gray-100 text-gray-700',
          label: 'Low Risk'
        };
    }
  };

  // Sort by severity
  const sortedFlags = [...flags].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.severity] - order[b.severity];
  });

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex items-center gap-3">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Red Flags Alert</h3>
          <p className="text-sm text-gray-600">{flags.length} potential concerns detected</p>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {sortedFlags.map((flag, index) => {
          const config = getSeverityConfig(flag.severity);
          const Icon = config.icon;

          return (
            <div key={index} className={`p-4 ${config.bg}`}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${config.iconBg}`}>
                  <Icon className={`w-5 h-5 ${config.iconColor}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${config.badge}`}>
                      {config.label}
                    </span>
                    <span className="text-xs text-gray-500 capitalize">{flag.type}</span>
                  </div>
                  <h4 className="font-medium text-gray-900">{flag.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{flag.description}</p>
                  
                  {flag.affectedItems?.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {flag.affectedItems.map((item, idx) => (
                        <span 
                          key={idx}
                          className="px-2 py-0.5 bg-white border border-gray-200 rounded text-xs text-gray-600"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RedFlags;
