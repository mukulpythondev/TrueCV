import { Loader2, CheckCircle } from 'lucide-react';

const VerificationProgress = ({ currentStep, steps }) => {
  const getStepStatus = (stepIndex) => {
    const currentIndex = steps.findIndex(s => s.id === currentStep?.id);
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="space-y-4">
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          
          return (
            <div 
              key={step.id}
              className={`flex items-center gap-4 transition-opacity duration-300 ${
                status === 'pending' ? 'opacity-50' : 'opacity-100'
              }`}
            >
              {/* Status icon */}
              <div className={`
                w-10 h-10 rounded-full flex items-center justify-center transition-colors
                ${status === 'completed' ? 'bg-green-100' : ''}
                ${status === 'active' ? 'bg-blue-100' : ''}
                ${status === 'pending' ? 'bg-gray-100' : ''}
              `}>
                {status === 'completed' ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : status === 'active' ? (
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                ) : (
                  <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                )}
              </div>

              {/* Step label */}
              <div className="flex-1">
                <p className={`font-medium ${
                  status === 'completed' ? 'text-green-700' :
                  status === 'active' ? 'text-blue-700' :
                  'text-gray-400'
                }`}>
                  {step.label}
                </p>
              </div>

              {/* Progress percentage */}
              {status === 'active' && (
                <span className="text-sm text-blue-600 font-medium">
                  {step.progress}%
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="mt-6 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${currentStep?.progress || 0}%` }}
        ></div>
      </div>
    </div>
  );
};

export default VerificationProgress;
