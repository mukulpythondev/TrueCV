import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { parseResume } from '../services/gemini';
import { 
  FileCheck, 
  Upload, 
  ArrowRight, 
  Loader2, 
  AlertCircle,
  CheckCircle,
  Sparkles,
  Github,
  Linkedin,
  RefreshCw,
  FileText,
  X
} from 'lucide-react';
import toast from 'react-hot-toast';
import ParsedResumeCards from '../components/ParsedResumeCard';

// Verification steps
const STEPS = {
  UPLOAD: 'upload',
  PARSING: 'parsing',
  PARSED: 'parsed',
  LINKING: 'linking',
  VERIFYING: 'verifying',
  COMPLETE: 'complete'
};

const VerifyPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State
  const [step, setStep] = useState(STEPS.UPLOAD);
  const [file, setFile] = useState(null);
  const [fileContent, setFileContent] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [verificationId, setVerificationId] = useState(null);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Profile links
  const [githubUsername, setGithubUsername] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  // Handle file selection
  const handleFileChange = async (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    
    // Validate file type
    const validTypes = ['application/pdf', 'text/plain'];
    const validExtensions = ['.pdf', '.txt'];
    const hasValidType = validTypes.includes(selectedFile.type);
    const hasValidExt = validExtensions.some(ext => selectedFile.name.toLowerCase().endsWith(ext));
    
    if (!hasValidType && !hasValidExt) {
      toast.error('Please upload a PDF or TXT file');
      return;
    }
    
    // Check file size (max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }
    
    setFile(selectedFile);
    setError(null);
    setParsedData(null);
    
    // Read file content
    const reader = new FileReader();
    reader.onload = (event) => {
      setFileContent(event.target.result);
    };
    
    if (selectedFile.type === 'text/plain' || selectedFile.name.endsWith('.txt')) {
      reader.readAsText(selectedFile);
    } else {
      reader.readAsDataURL(selectedFile);
    }
  };

  // Remove selected file
  const removeFile = () => {
    setFile(null);
    setFileContent(null);
    setError(null);
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  // Parse resume with Gemini
  const handleParse = async () => {
    if (!file || !fileContent) {
      toast.error('Please select a resume file');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStep(STEPS.PARSING);

    try {
      // Parse with Gemini
      toast.loading('AI is analyzing your resume...', { id: 'parse' });
      const isPdf = file.type === 'application/pdf' || file.name.endsWith('.pdf');
      const parseResult = await parseResume(fileContent, isPdf);
      
      if (!parseResult.success) {
        throw new Error(parseResult.error || 'Failed to parse resume');
      }
      toast.success('Resume parsed successfully!', { id: 'parse' });

      // Auto-fill profile links from parsed data if available
      if (parseResult.data.personalInfo?.githubUrl) {
        const githubMatch = parseResult.data.personalInfo.githubUrl.match(/github\.com\/([^\/\?]+)/);
        if (githubMatch) {
          setGithubUsername(githubMatch[1]);
        }
      }
      if (parseResult.data.personalInfo?.linkedinUrl) {
        setLinkedinUrl(parseResult.data.personalInfo.linkedinUrl);
      }

      // Save to Firestore (without storage URL)
      const verificationDoc = await addDoc(collection(db, 'verifications'), {
        userId: user.uid,
        resumeUrl: null, // No storage URL needed
        filename: file.name,
        extractedData: parseResult.data,
        githubUsername: '',
        linkedinUrl: '',
        verificationResults: null,
        status: 'parsed',
        createdAt: serverTimestamp(),
        completedAt: null
      });

      setVerificationId(verificationDoc.id);
      setParsedData(parseResult.data);
      setStep(STEPS.PARSED);

    } catch (err) {
      console.error('Parse error:', err);
      setError(err.message || 'Something went wrong. Please try again.');
      setStep(STEPS.UPLOAD);
      toast.error('Failed to process resume', { id: 'parse' });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle start verification
  const handleStartVerification = () => {
    if (!githubUsername && !linkedinUrl) {
      toast.error('Please enter at least GitHub username or LinkedIn URL');
      return;
    }

    // Navigate to report page with the verification ID
    navigate(`/report/${verificationId}`, { 
      state: { 
        resumeData: parsedData, 
        githubUsername, 
        linkedinUrl 
      } 
    });
  };

  // Reset to start over
  const handleReset = () => {
    setStep(STEPS.UPLOAD);
    setFile(null);
    setFileContent(null);
    setParsedData(null);
    setVerificationId(null);
    setError(null);
    setGithubUsername('');
    setLinkedinUrl('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-12">
      {/* Header */}
      <div className="text-center mb-10 fade-in-up">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 text-blue-600 border border-blue-100 rounded-full text-sm font-semibold mb-4 scale-in shadow-sm">
          <Sparkles className="w-4 h-4 text-blue-500 pulse-soft" />
          AI-Powered Verification
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight font-display">
          Verify Resume
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Upload a resume and we'll cross-reference claims against GitHub and LinkedIn profiles.
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center gap-4 mb-10 fade-in" style={{ animationDelay: '0.2s' }}>
        {[
          { key: 'upload', label: 'Upload', active: step === STEPS.UPLOAD || step === STEPS.PARSING },
          { key: 'parse', label: 'Parse', active: step === STEPS.PARSING || step === STEPS.PARSED },
          { key: 'verify', label: 'Verify', active: step === STEPS.LINKING || step === STEPS.VERIFYING || step === STEPS.COMPLETE }
        ].map((s, index) => (
          <div key={s.key} className="flex items-center">
            <div className={`
              w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300
              ${s.active ? 'bg-gradient-to-br from-blue-500 to-purple-500 text-white shadow-lg scale-110' : 'bg-gray-200 text-gray-500'}
            `}>
              {index + 1}
            </div>
            <span className={`ml-2 text-sm font-medium hidden sm:block transition-colors ${s.active ? 'text-gray-900' : 'text-gray-400'}`}>
              {s.label}
            </span>
            {index < 2 && (
              <div className={`w-12 sm:w-24 h-1 mx-3 rounded-full transition-all duration-300 ${s.active ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-200'}`}></div>
            )}
          </div>
        ))}
      </div>

      {/* Error message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 shake">
          <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
          <div>
            <p className="text-red-700 font-medium">Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Step: Upload */}
      {step === STEPS.UPLOAD && (
        <div className="space-y-6 fade-in-up" style={{ animationDelay: '0.3s' }}>
          {/* File input area */}
          {!file ? (
            <label className="block">
              <div className="relative rounded-2xl border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50/30 transition-all duration-300 cursor-pointer group">
                <input
                  type="file"
                  accept=".pdf,.txt,application/pdf,text/plain"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="p-12 text-center">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Upload className="w-10 h-10 text-blue-600" />
                  </div>
                  <p className="text-xl font-semibold text-gray-700 mb-2">
                    Drag & drop your resume here
                  </p>
                  <p className="text-gray-500 mb-1">
                    or <span className="text-blue-600 font-medium">browse files</span>
                  </p>
                  <p className="text-sm text-gray-400 mt-3">
                    Supports PDF and TXT files up to 10MB
                  </p>
                </div>
                
                {/* Animated decorative corners */}
                <div className="absolute top-4 left-4 w-10 h-10 border-l-2 border-t-2 border-blue-400 rounded-tl-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute top-4 right-4 w-10 h-10 border-r-2 border-t-2 border-blue-400 rounded-tr-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute bottom-4 left-4 w-10 h-10 border-l-2 border-b-2 border-blue-400 rounded-bl-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute bottom-4 right-4 w-10 h-10 border-r-2 border-b-2 border-blue-400 rounded-br-lg pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </div>
            </label>
          ) : (
            <div className="bg-white rounded-2xl border-2 border-green-200 p-6 shadow-lg scale-in">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <FileText className="w-8 h-8 text-white" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm font-semibold text-green-600">File selected</span>
                  </div>
                  <p className="text-gray-900 font-semibold truncate">{file.name}</p>
                  <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                </div>
                
                <button
                  onClick={removeFile}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all hover:scale-110"
                  title="Remove file"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
          
          {file && (
            <button
              onClick={handleParse}
              disabled={isProcessing}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 shadow-lg hover:shadow-xl btn-glow"
            >
              <Sparkles className="w-5 h-5" />
              Parse Resume with AI
            </button>
          )}
        </div>
      )}

      {/* Step: Parsing */}
      {step === STEPS.PARSING && (
        <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center scale-in">
          <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-xl font-semibold text-gray-900 mb-2">Analyzing Resume</p>
          <p className="text-gray-500">Our AI is extracting skills, experience, and more...</p>
        </div>
      )}

      {/* Step: Parsed - Show results and profile linking */}
      {step === STEPS.PARSED && parsedData && (
        <div className="space-y-8">
          {/* Success message */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 bounce-in">
            <CheckCircle className="w-7 h-7 text-green-500" />
            <div>
              <p className="text-green-700 font-semibold">Resume Parsed Successfully!</p>
              <p className="text-green-600 text-sm">Review the extracted data below and link profiles to verify.</p>
            </div>
          </div>

          {/* Parsed Resume Cards */}
          <div className="fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Extracted Resume Data</h2>
              <button
                onClick={handleReset}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                Start Over
              </button>
            </div>
            <ParsedResumeCards data={parsedData} />
          </div>

          {/* Profile Linking Section */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-lg fade-in-up" style={{ animationDelay: '0.4s' }}>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Link Profiles for Verification</h2>
            <p className="text-gray-600 mb-6">
              Add GitHub and LinkedIn profiles to cross-reference resume claims with real evidence.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              {/* GitHub Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Github className="w-4 h-4 inline mr-2" />
                  GitHub Username
                </label>
                <input
                  type="text"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="e.g., octocat"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all hover:border-gray-400"
                />
              </div>

              {/* LinkedIn Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Linkedin className="w-4 h-4 inline mr-2" />
                  LinkedIn Profile URL
                </label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all hover:border-gray-400"
                />
              </div>
            </div>

            <button
              onClick={handleStartVerification}
              disabled={!githubUsername && !linkedinUrl}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl btn-glow"
            >
              <FileCheck className="w-5 h-5" />
              Start Verification
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VerifyPage;
