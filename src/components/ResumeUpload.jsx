import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { validateFile } from '../services/storage';

const ResumeUpload = ({ onFileSelect, disabled = false }) => {
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setError(null);
    
    if (rejectedFiles.length > 0) {
      setError('Please upload a PDF or TXT file');
      return;
    }
    
    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;
    
    // Validate file
    const validation = validateFile(selectedFile);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    
    setFile(selectedFile);
    onFileSelect?.(selectedFile);
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt']
    },
    maxFiles: 1,
    disabled,
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  const removeFile = () => {
    setFile(null);
    setError(null);
    onFileSelect?.(null);
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  if (file) {
    return (
      <div className="bg-white rounded-2xl border-2 border-green-200 p-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
            <FileText className="w-7 h-7 text-green-600" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-green-600">File selected</span>
            </div>
            <p className="text-gray-900 font-medium truncate">{file.name}</p>
            <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
          </div>
          
          {!disabled && (
            <button
              onClick={removeFile}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
              title="Remove file"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`
          relative rounded-2xl border-2 border-dashed transition-all duration-200 cursor-pointer
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          ${isDragActive && !isDragReject ? 'border-blue-400 bg-blue-50' : ''}
          ${isDragReject || error ? 'border-red-300 bg-red-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="p-8 text-center">
          {/* Icon */}
          <div className={`
            w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center transition-colors
            ${isDragActive && !isDragReject ? 'bg-blue-100' : ''}
            ${isDragReject || error ? 'bg-red-100' : 'bg-gray-100'}
          `}>
            {isDragReject || error ? (
              <AlertCircle className="w-8 h-8 text-red-500" />
            ) : (
              <Upload className={`w-8 h-8 ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`} />
            )}
          </div>
          
          {/* Text */}
          <div className="space-y-2">
            {isDragActive && !isDragReject ? (
              <p className="text-lg font-medium text-blue-600">Drop your resume here</p>
            ) : isDragReject ? (
              <p className="text-lg font-medium text-red-600">Invalid file type</p>
            ) : (
              <>
                <p className="text-lg font-medium text-gray-700">
                  Drag & drop your resume here
                </p>
                <p className="text-gray-500">
                  or <span className="text-blue-600 font-medium">browse files</span>
                </p>
              </>
            )}
            
            <p className="text-sm text-gray-400">
              Supports PDF and TXT files up to 10MB
            </p>
          </div>
        </div>
        
        {/* Decorative corner accents */}
        <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-gray-300 rounded-tl-lg pointer-events-none"></div>
        <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-gray-300 rounded-tr-lg pointer-events-none"></div>
        <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-gray-300 rounded-bl-lg pointer-events-none"></div>
        <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-gray-300 rounded-br-lg pointer-events-none"></div>
      </div>
      
      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

// Upload progress component
export const UploadProgress = ({ progress, status = 'uploading' }) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
          {status === 'uploading' ? (
            <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
          ) : status === 'success' ? (
            <CheckCircle className="w-6 h-6 text-green-600" />
          ) : (
            <AlertCircle className="w-6 h-6 text-red-600" />
          )}
        </div>
        <div className="flex-1">
          <p className="font-medium text-gray-900">
            {status === 'uploading' ? 'Uploading resume...' : 
             status === 'success' ? 'Upload complete!' : 'Upload failed'}
          </p>
          <p className="text-sm text-gray-500">
            {status === 'uploading' ? `${progress}% complete` : 
             status === 'success' ? 'Ready to parse' : 'Please try again'}
          </p>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-300 ${
            status === 'success' ? 'bg-green-500' : 
            status === 'error' ? 'bg-red-500' : 'bg-blue-500'
          }`}
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
};

export default ResumeUpload;
