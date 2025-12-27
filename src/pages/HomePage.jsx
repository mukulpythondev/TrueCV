import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  CheckCircle, 
  Shield, 
  Sparkles, 
  Github, 
  Linkedin,
  FileText,
  ArrowRight,
  BarChart3,
  AlertTriangle,
  Award,
  Zap,
  Users
} from 'lucide-react';

const HomePage = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: FileText,
      title: 'AI Resume Parsing',
      description: 'Upload any resume and our AI extracts skills, experience, and education automatically.',
      color: 'blue'
    },
    {
      icon: Github,
      title: 'GitHub Analysis',
      description: 'Cross-reference claimed skills with actual repositories, commits, and contributions.',
      color: 'purple'
    },
    {
      icon: Linkedin,
      title: 'LinkedIn Verification',
      description: 'Validate work history and endorsements against professional profile data.',
      color: 'cyan'
    },
    {
      icon: BarChart3,
      title: 'Skill Confidence Scores',
      description: 'Get detailed confidence levels for each skill claim with supporting evidence.',
      color: 'green'
    },
    {
      icon: AlertTriangle,
      title: 'Red Flags Detection',
      description: 'Identify suspicious patterns, timeline gaps, and unverifiable claims instantly.',
      color: 'red'
    },
    {
      icon: Award,
      title: 'Verification Badge',
      description: 'Generate shareable verification badges and PDF reports for verified candidates.',
      color: 'yellow'
    }
  ];

  const stats = [
    { value: '10K+', label: 'Resumes Verified' },
    { value: '95%', label: 'Accuracy Rate' },
    { value: '2min', label: 'Average Time' },
    { value: '500+', label: 'Companies Trust Us' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 lg:py-32 bg-gradient-to-br from-slate-900 via-blue-900 to-purple-900">
        {/* Animated background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-[120px] opacity-20 float"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-[120px] opacity-20 float" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500 rounded-full blur-[120px] opacity-10 float" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center fade-in-up">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-blue-100 text-sm mb-8 scale-in shadow-xl">
              <Sparkles className="w-4 h-4 text-blue-400 pulse-soft" />
              <span>Powered by Google Gemini 2.0</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white mb-6 slide-up leading-tight tracking-tight font-display">
              Verify Resume Claims in<br />
              <span className="inline-block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 animate-pulse font-display">
                Seconds, Not Hours
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto mb-10 fade-in-up leading-relaxed" style={{ animationDelay: '0.2s' }}>
              AI-powered verification that cross-references resume claims against GitHub repositories 
              and LinkedIn profiles. Build trust in every hire.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 fade-in-up" style={{ animationDelay: '0.4s' }}>
              <Link
                to="/verify"
                className="group flex items-center gap-2 px-8 py-4 bg-white text-blue-600 font-semibold rounded-2xl hover:bg-blue-50 transition-all duration-300 shadow-lg shadow-black/10 btn-glow"
              >
                <Zap className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                Start Verification
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a
                href="#features"
                className="flex items-center gap-2 px-8 py-4 glass-dark text-white font-semibold rounded-2xl hover:bg-white/20 transition-all duration-300"
              >
                Learn More
              </a>
            </div>

            {/* Trust indicators */}
            <div className="mt-16 pt-8 border-t border-white/10 fade-in" style={{ animationDelay: '0.6s' }}>
              <p className="text-sm text-blue-200 mb-6">Trusted by leading companies worldwide</p>
              <div className="flex flex-wrap items-center justify-center gap-8 opacity-70">
                {['Google', 'Microsoft', 'Amazon', 'Meta', 'Apple'].map((company, index) => (
                  <span 
                    key={company} 
                    className="text-white text-lg font-semibold hover:opacity-100 transition-opacity cursor-default slide-in-left"
                    style={{ animationDelay: `${0.8 + index * 0.1}s` }}
                  >
                    {company}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 stagger-children">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group cursor-default p-4">
                <div className="text-3xl lg:text-5xl font-extrabold mb-2 transition-all duration-300 group-hover:scale-110 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-500 font-semibold uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 lg:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 fade-in-up">
            <h2 className="text-3xl lg:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight font-display">
              Everything You Need to<br />Verify Resume Claims
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Our AI analyzes multiple data sources to give you confidence in candidate qualifications.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group bg-white rounded-2xl p-6 border border-gray-100 hover:border-transparent transition-all duration-300 card-hover hover:shadow-2xl fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${
                  feature.color === 'blue' ? 'bg-gradient-to-br from-blue-400 to-blue-600 shadow-lg shadow-blue-200' :
                  feature.color === 'purple' ? 'bg-gradient-to-br from-purple-400 to-purple-600 shadow-lg shadow-purple-200' :
                  feature.color === 'cyan' ? 'bg-gradient-to-br from-cyan-400 to-cyan-600 shadow-lg shadow-cyan-200' :
                  feature.color === 'green' ? 'bg-gradient-to-br from-green-400 to-green-600 shadow-lg shadow-green-200' :
                  feature.color === 'red' ? 'bg-gradient-to-br from-red-400 to-red-600 shadow-lg shadow-red-200' :
                  'bg-gradient-to-br from-yellow-400 to-yellow-600 shadow-lg shadow-yellow-200'
                }`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 fade-in-up">
            <h2 className="text-3xl lg:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight font-display">
              How It Works
            </h2>
            <p className="text-lg text-gray-600 font-medium lowercase tracking-wide">Three simple steps to verified hiring</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Upload Resume',
                description: 'Drag and drop a resume PDF or TXT file. Our AI instantly parses all content.'
              },
              {
                step: '02',
                title: 'Link Profiles',
                description: 'Add GitHub username and LinkedIn URL to cross-reference claims.'
              },
              {
                step: '03',
                title: 'Get Report',
                description: 'Receive a detailed verification report with confidence scores and evidence.'
              }
            ].map((item, index) => (
              <div key={index} className="relative fade-in-up" style={{ animationDelay: `${index * 0.15}s` }}>
                {index < 2 && (
                  <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-blue-400 via-purple-400 to-transparent -translate-x-8"></div>
                )}
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 via-purple-500 to-cyan-500 text-white text-3xl font-bold mb-6 shadow-lg shadow-purple-200 hover:scale-110 transition-transform duration-300 cursor-default">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32 relative overflow-hidden bg-gradient-to-br from-blue-600 to-purple-700">
        {/* Animated background */}
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute top-10 right-10 w-64 h-64 bg-white/20 rounded-full blur-[100px] float"></div>
          <div className="absolute bottom-10 left-10 w-80 h-80 bg-cyan-400/20 rounded-full blur-[100px] float" style={{ animationDelay: '1.5s' }}></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2.5rem] p-10 lg:p-16 fade-in-up shadow-2xl">
            <h2 className="text-3xl lg:text-5xl font-extrabold text-white mb-6 tracking-tight font-display">
              Ready to Verify Your First Resume?
            </h2>
            <p className="text-lg text-blue-50 mb-10 max-w-2xl mx-auto leading-relaxed">
              Join thousands of recruiters and candidates who trust TrueCV for accurate, AI-powered verification.
            </p>
            <Link
              to="/verify"
              className="inline-flex items-center gap-3 px-10 py-5 bg-white text-blue-600 font-bold rounded-2xl hover:bg-blue-50 transition-all duration-300 shadow-xl hover:shadow-2xl btn-glow group"
            >
              <CheckCircle className="w-6 h-6" />
              Start Free Verification
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
