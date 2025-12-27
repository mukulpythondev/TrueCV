import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, orderBy, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { 
  History as HistoryIcon, 
  FileText, 
  Calendar, 
  ChevronRight, 
  Trash2, 
  Loader2,
  Search,
  Filter,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const HistoryPage = () => {
  const { user } = useAuth();
  const [verifications, setVerifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [deletingId, setDeletingId] = useState(null);

  // Fetch verifications
  useEffect(() => {
    const fetchVerifications = async () => {
      if (!user) return;
      
      setIsLoading(true);
      try {
        const q = query(
          collection(db, 'verifications'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate()
        }));
        
        setVerifications(data);
      } catch (error) {
        console.error('Error fetching verifications:', error);
        toast.error('Failed to load verification history');
      } finally {
        setIsLoading(false);
      }
    };

    fetchVerifications();
  }, [user]);

  // Delete verification
  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this verification?')) return;
    
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, 'verifications', id));
      setVerifications(prev => prev.filter(v => v.id !== id));
      toast.success('Verification deleted');
    } catch (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete verification');
    } finally {
      setDeletingId(null);
    }
  };

  // Filter and sort
  const filteredVerifications = verifications
    .filter(v => {
      if (!searchTerm) return true;
      const name = v.extractedData?.personalInfo?.name || '';
      const filename = v.filename || '';
      return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
             filename.toLowerCase().includes(searchTerm.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return (b.createdAt || 0) - (a.createdAt || 0);
      if (sortBy === 'oldest') return (a.createdAt || 0) - (b.createdAt || 0);
      if (sortBy === 'score') {
        return (b.verificationResults?.honestyScore || 0) - (a.verificationResults?.honestyScore || 0);
      }
      return 0;
    });

  const getScoreColor = (score) => {
    if (!score) return 'bg-gray-100 text-gray-600';
    if (score >= 80) return 'bg-green-100 text-green-700';
    if (score >= 60) return 'bg-yellow-100 text-yellow-700';
    return 'bg-red-100 text-red-700';
  };

  const formatDate = (date) => {
    if (!date) return 'Unknown';
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 font-display">
            Verification History
          </h1>
          <p className="text-gray-600 mt-1">
            View and manage your past resume verifications
          </p>
        </div>

        <Link
          to="/verify"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          New Verification
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or filename..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>

        {/* Sort */}
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="pl-10 pr-8 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none appearance-none bg-white"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="score">Highest Score</option>
          </select>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      )}

      {/* Empty state */}
      {!isLoading && filteredVerifications.length === 0 && (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
          <HistoryIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No verifications yet</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm ? 'No results found for your search' : 'Start by verifying your first resume'}
          </p>
          <Link
            to="/verify"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            Verify Resume
          </Link>
        </div>
      )}

      {/* Verifications list */}
      {!isLoading && filteredVerifications.length > 0 && (
        <div className="space-y-4">
          {filteredVerifications.map((verification) => (
            <div
              key={verification.id}
              className="bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all"
            >
              <div className="p-4 flex items-center gap-4">
                {/* Icon */}
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">
                    {verification.extractedData?.personalInfo?.name || verification.filename || 'Unnamed'}
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {formatDate(verification.createdAt)}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      verification.status === 'completed' ? 'bg-green-100 text-green-700' :
                      verification.status === 'pending_verification' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {verification.status === 'completed' ? 'Verified' :
                       verification.status === 'pending_verification' ? 'Pending' : 'Parsed'}
                    </span>
                  </div>
                </div>

                {/* Score */}
                {verification.verificationResults?.honestyScore && (
                  <div className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${getScoreColor(verification.verificationResults.honestyScore)}`}>
                    {verification.verificationResults.honestyScore}%
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDelete(verification.id)}
                    disabled={deletingId === verification.id}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    {deletingId === verification.id ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Trash2 className="w-5 h-5" />
                    )}
                  </button>

                  <Link
                    to={`/report/${verification.id}`}
                    className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
