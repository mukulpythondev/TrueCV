import { useState } from 'react';
import { Loader2, Copy, Check, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';
import { generateInterviewQuestions } from '../services/gemini';

const InterviewQuestions = ({ verificationData }) => {
  const [questions, setQuestions] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [level, setLevel] = useState('Mid');
  const [expandedQuestion, setExpandedQuestion] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const result = await generateInterviewQuestions(verificationData, level);
      if (result.success) {
        setQuestions(result.data);
        toast.success('Questions generated!');
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error('Error generating questions:', error);
      toast.error('Failed to generate questions');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast.success('Copied!');
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'hard': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">AI Interview Questions</h3>
              <p className="text-sm text-gray-600">Based on verified skills</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Level selector */}
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="text-sm px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              disabled={isLoading}
            >
              <option value="Junior">Junior</option>
              <option value="Mid">Mid-Level</option>
              <option value="Senior">Senior</option>
            </select>

            <button
              onClick={handleGenerate}
              disabled={isLoading || !verificationData}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate Questions'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Questions list */}
      {questions?.questions && (
        <div className="divide-y divide-gray-100">
          {questions.questions.map((q, index) => (
            <div key={q.id || index} className="p-4">
              {/* Question header */}
              <button
                onClick={() => setExpandedQuestion(expandedQuestion === index ? null : index)}
                className="w-full text-left"
              >
                <div className="flex items-start gap-4">
                  <span className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-sm font-medium text-gray-600 flex-shrink-0">
                    {index + 1}
                  </span>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                        {q.skill || q.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(q.difficulty)}`}>
                        {q.difficulty}
                      </span>
                      {q.timeAllocation && (
                        <span className="text-xs text-gray-500">{q.timeAllocation}</span>
                      )}
                    </div>
                    <p className="font-medium text-gray-900">{q.question}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopy(q.question, q.id || index);
                      }}
                      className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                    >
                      {copiedId === (q.id || index) ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    {expandedQuestion === index ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </button>

              {/* Expanded content */}
              {expandedQuestion === index && (
                <div className="mt-4 ml-12 space-y-3">
                  {q.expectedAnswer && (
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-sm font-medium text-green-700 mb-1">Expected Answer:</p>
                      <p className="text-sm text-green-800">{q.expectedAnswer}</p>
                    </div>
                  )}
                  {q.followUp && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm font-medium text-blue-700 mb-1">Follow-up:</p>
                      <p className="text-sm text-blue-800">{q.followUp}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!questions && !isLoading && (
        <div className="p-8 text-center">
          <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">
            Click "Generate Questions" to create interview questions based on verified skills.
          </p>
        </div>
      )}
    </div>
  );
};

export default InterviewQuestions;
