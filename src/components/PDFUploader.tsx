import React, { useState } from 'react';

interface PDFUploaderProps {
  onUpload: (file: File) => Promise<void>;
}

const PDFUploader: React.FC<PDFUploaderProps> = ({ onUpload }) => {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    console.log('File selected:', file.name, file.type, file.size);
    
    if (file.type !== 'application/pdf') {
      const errorMsg = 'Please upload a PDF file';
      setError(errorMsg);
      alert(errorMsg);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      console.log('Calling onUpload...');
      await onUpload(file);
      console.log('Upload complete');
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to upload PDF';
      console.error('Upload error:', err);
      setError(errorMsg);
      alert(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">
          AWS Quiz Application
        </h1>
        
        <div
          className={`border-4 border-dashed rounded-lg p-12 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-700'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {uploading ? (
            <div className="text-gray-700 dark:text-gray-300">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p>Parsing PDF... This may take a minute.</p>
              <p className="text-sm mt-2">Check the browser console for progress.</p>
            </div>
          ) : error ? (
            <div className="text-red-600 dark:text-red-400">
              <p className="mb-4">{error}</p>
              <button
                onClick={() => setError(null)}
                className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <svg
                className="mx-auto h-16 w-16 text-gray-400 mb-4"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <p className="text-xl mb-4 text-gray-700 dark:text-gray-300">
                Upload AWS Questions PDF
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Drag and drop your PDF file here, or click to browse
              </p>
              <label className="cursor-pointer inline-block bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                Choose File
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf"
                  onChange={handleChange}
                />
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PDFUploader;
