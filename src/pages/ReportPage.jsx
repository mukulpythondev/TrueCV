import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { runVerification } from '../services/verification';
import toast from 'react-hot-toast';
import { 
  ArrowLeft, 
  Download, 
  Share2, 
  Loader2, 
  AlertCircle,
  RefreshCw,
  FileText,
  Github,
  Linkedin
} from 'lucide-react';

// Import report components
import HonestyScore from '../components/HonestyScore';
import SkillsMatrix from '../components/SkillsMatrix';
import EvidenceCard from '../components/EvidenceCard';
import ForgottenSkills from '../components/ForgottenSkills';
import RedFlags from '../components/RedFlags';
import SkillGaps from '../components/SkillGaps';
import Benchmark from '../components/Benchmark';
import VerificationProgress from '../components/VerificationProgress';

const VERIFICATION_STEPS = [
  { id: 'analyze', label: 'Analyzing resume...', progress: 10 },
  { id: 'github', label: 'Fetching GitHub data...', progress: 30 },
  { id: 'linkedin', label: 'Analyzing LinkedIn profile...', progress: 50 },
  { id: 'crossref', label: 'Cross-referencing claims...', progress: 70 },
  { id: 'report', label: 'Generating verification report...', progress: 90 },
  { id: 'complete', label: 'Verification complete!', progress: 100 }
];

const ReportPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  // State
  const [verificationData, setVerificationData] = useState(null);
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [currentStep, setCurrentStep] = useState(null);
  const [error, setError] = useState(null);

  // Get data from navigation state or fetch from Firestore
  useEffect(() => {
    const initializeReport = async () => {
      try {
        // Check for navigation state first
        if (location.state?.resumeData) {
          setVerificationData({
            resumeData: location.state.resumeData,
            githubUsername: location.state.githubUsername,
            linkedinUrl: location.state.linkedinUrl
          });
          // Start verification immediately
          setIsVerifying(true);
          runVerificationProcess(
            location.state.resumeData,
            location.state.githubUsername,
            location.state.linkedinUrl
          );
        } else if (id) {
          // Fetch from Firestore
          const docRef = doc(db, 'verifications', id);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            const data = docSnap.data();
            setVerificationData({
              resumeData: data.extractedData,
              githubUsername: data.githubUsername,
              linkedinUrl: data.linkedinUrl
            });
            
            // Check if verification results already exist
            if (data.verificationResults) {
              setResults(data.verificationResults);
              setIsLoading(false);
            } else {
              // Run verification
              setIsVerifying(true);
              runVerificationProcess(
                data.extractedData,
                data.githubUsername,
                data.linkedinUrl
              );
            }
          } else {
            setError('Verification not found');
            setIsLoading(false);
          }
        }
      } catch (err) {
        console.error('Error initializing report:', err);
        setError('Failed to load verification data');
        setIsLoading(false);
      }
    };

    initializeReport();
  }, [id, location.state]);

  // Run verification process
  const runVerificationProcess = async (resumeData, githubUsername, linkedinUrl) => {
    setIsVerifying(true);
    setError(null);

    try {
      const result = await runVerification(
        resumeData,
        githubUsername,
        linkedinUrl,
        (step) => setCurrentStep(step)
      );

      if (result.success) {
        setResults(result.results);
        
        // Save to Firestore
        if (id) {
          await updateDoc(doc(db, 'verifications', id), {
            verificationResults: result.results,
            status: 'completed',
            completedAt: serverTimestamp()
          });
        }
        
        toast.success('Verification complete!');
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.error('Verification error:', err);
      setError(err.message || 'Verification failed');
      toast.error('Verification failed');
    } finally {
      setIsVerifying(false);
      setIsLoading(false);
    }
  };

  // Retry verification
  const handleRetry = () => {
    if (verificationData) {
      runVerificationProcess(
        verificationData.resumeData,
        verificationData.githubUsername,
        verificationData.linkedinUrl
      );
    }
  };

  // Loading state
  if (isLoading && !isVerifying) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading verification...</p>
        </div>
      </div>
    );
  }

  // Verification in progress
  if (isVerifying) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2 font-display">
            Verifying Resume
          </h1>
          <p className="text-gray-600">Please wait while we analyze and cross-reference the resume claims...</p>
        </div>

        <VerificationProgress currentStep={currentStep} steps={VERIFICATION_STEPS} />

        {/* Show linked profiles */}
        <div className="mt-8 bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Verifying against:</h3>
          <div className="flex flex-wrap gap-3">
            {verificationData?.githubUsername && (
              <a 
                href={`https://github.com/${verificationData.githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 transition-colors"
              >
                <Github className="w-4 h-4" />
                {verificationData.githubUsername}
              </a>
            )}
            {verificationData?.linkedinUrl && (
              <a 
                href={verificationData.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200 transition-colors"
              >
                <Linkedin className="w-4 h-4" />
                LinkedIn Profile
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !results) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-red-700 mb-2">Verification Failed</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handleRetry}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
            <Link
              to="/verify"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Start Over
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Results view
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <Link 
            to="/verify"
            className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Verify
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 font-display">
            Verification Report
          </h1>
          <p className="text-gray-600 mt-1">
            {verificationData?.resumeData?.personalInfo?.name || 'Candidate'} • 
            Generated {new Date().toLocaleDateString()}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors">
            <Share2 className="w-4 h-4" />
            Share
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Profile links */}
      <div className="flex flex-wrap gap-3 mb-6">
        {verificationData?.githubUsername && (
          <a 
            href={`https://github.com/${verificationData.githubUsername}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            <Github className="w-4 h-4" />
            {verificationData.githubUsername}
          </a>
        )}
        {verificationData?.linkedinUrl && (
          <a 
            href={verificationData.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            <Linkedin className="w-4 h-4" />
            LinkedIn Profile
          </a>
        )}
      </div>

      {/* Main content */}
      <div className="space-y-8">
        {/* Honesty Score */}
        {results && (
          <HonestyScore 
            score={results.honestyScore} 
            rating={results.overallRating} 
          />
        )}

        {/* Summary */}
        {results?.summary && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-blue-600 mt-0.5" />
              <p className="text-blue-800">{results.summary}</p>
            </div>
          </div>
        )}

        {/* Two column layout for desktop */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left column */}
          <div className="space-y-8">
            {/* Skills Matrix */}
            {results?.skillsMatrix && (
              <SkillsMatrix skills={results.skillsMatrix} />
            )}

            {/* Red Flags */}
            {results?.redFlags?.length > 0 && (
              <RedFlags flags={results.redFlags} />
            )}

            {/* Skill Gaps */}
            {results?.skillGaps?.length > 0 && (
              <SkillGaps gaps={results.skillGaps} />
            )}
          </div>

          {/* Right column */}
          <div className="space-y-8">
            {/* Forgotten Skills */}
            {results?.forgottenSkills?.length > 0 && (
              <ForgottenSkills skills={results.forgottenSkills} />
            )}

            {/* Evidence Cards */}
            {results?.evidenceCards?.length > 0 && (
              <EvidenceCard evidence={results.evidenceCards} />
            )}

            {/* Benchmark */}
            {results?.benchmark && (
              <Benchmark data={results.benchmark} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportPage;
