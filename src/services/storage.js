import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';

/**
 * Upload a file to Firebase Storage
 * @param {File} file - The file to upload
 * @param {string} userId - The user's ID for organizing files
 * @param {function} onProgress - Callback for upload progress (0-100)
 * @returns {Promise<{url: string, path: string}>} - The download URL and storage path
 */
export const uploadResume = async (file, userId, onProgress = () => {}) => {
  // Create a unique filename
  const timestamp = Date.now();
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
  const path = `resumes/${userId}/${timestamp}_${sanitizedName}`;
  
  // Create storage reference
  const storageRef = ref(storage, path);
  
  // Create upload task
  const uploadTask = uploadBytesResumable(storageRef, file);
  
  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        // Calculate progress percentage
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress(Math.round(progress));
      },
      (error) => {
        // Handle errors
        console.error('Upload error:', error);
        reject(new Error(getUploadErrorMessage(error.code)));
      },
      async () => {
        // Upload completed, get download URL
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({
            url: downloadURL,
            path: path,
            filename: file.name,
            contentType: file.type,
            size: file.size
          });
        } catch (error) {
          reject(new Error('Failed to get download URL'));
        }
      }
    );
  });
};

/**
 * Extract text content from a file
 * @param {File} file - The file to read
 * @returns {Promise<string>} - The text content
 */
export const extractTextFromFile = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        // Direct text file
        resolve(event.target.result);
      } else if (file.type === 'application/pdf') {
        // For PDF, we'll send the raw content to Gemini
        // Gemini can process PDF content directly
        resolve(event.target.result);
      } else {
        reject(new Error('Unsupported file type'));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      reader.readAsText(file);
    } else {
      reader.readAsDataURL(file);
    }
  });
};

/**
 * Validate file for upload
 * @param {File} file - The file to validate
 * @returns {{valid: boolean, error?: string}}
 */
export const validateFile = (file) => {
  // Check file type
  const allowedTypes = ['application/pdf', 'text/plain'];
  const allowedExtensions = ['.pdf', '.txt'];
  
  const hasValidType = allowedTypes.includes(file.type);
  const hasValidExtension = allowedExtensions.some(ext => 
    file.name.toLowerCase().endsWith(ext)
  );
  
  if (!hasValidType && !hasValidExtension) {
    return {
      valid: false,
      error: 'Please upload a PDF or TXT file'
    };
  }
  
  // Check file size (max 10MB)
  const maxSize = 10 * 1024 * 1024; // 10MB
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size must be less than 10MB'
    };
  }
  
  return { valid: true };
};

/**
 * Get user-friendly error message for upload errors
 * @param {string} errorCode - Firebase storage error code
 * @returns {string}
 */
const getUploadErrorMessage = (errorCode) => {
  switch (errorCode) {
    case 'storage/unauthorized':
      return 'You do not have permission to upload files';
    case 'storage/canceled':
      return 'Upload was canceled';
    case 'storage/unknown':
      return 'An unknown error occurred';
    case 'storage/quota-exceeded':
      return 'Storage quota exceeded';
    case 'storage/retry-limit-exceeded':
      return 'Upload failed after multiple retries';
    default:
      return 'Failed to upload file';
  }
};
