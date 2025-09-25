import React, { useState } from 'react';
import './FileUpload.css';

const FileUpload = ({ onFileUpload, allowedTypes, maxSize = 50, multiple = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    handleFiles(files);
  };

  const handleFiles = async (files) => {
    const validFiles = files.filter(file => {
      if (allowedTypes && !allowedTypes.includes(file.type)) {
        alert(`File type ${file.type} is not allowed`);
        return false;
      }
      
      if (file.size > maxSize * 1024 * 1024) {
        alert(`File size must be less than ${maxSize}MB`);
        return false;
      }
      
      return true;
    });

    if (validFiles.length > 0) {
      setUploading(true);
      
      for (const file of validFiles) {
        await uploadFile(file);
      }
      
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const uploadFile = (file) => {
    return new Promise((resolve) => {
      // Simulate upload progress
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 10;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          if (onFileUpload) {
            onFileUpload({
              name: file.name,
              type: file.type,
              size: file.size,
              url: URL.createObjectURL(file), // In real app, this would be server URL
              uploadedAt: new Date()
            });
          }
          
          resolve();
        }
        setUploadProgress(progress);
      }, 200);
    });
  };

  return (
    <div className="file-upload">
      <div 
        className={`upload-area ${isDragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {uploading ? (
          <div className="upload-progress">
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
            <span>Uploading... {Math.round(uploadProgress)}%</span>
          </div>
        ) : (
          <>
            <i className="fas fa-cloud-upload-alt"></i>
            <p>Drag & drop files here or click to browse</p>
            <input 
              type="file" 
              multiple={multiple}
              onChange={handleFileSelect}
              accept={allowedTypes ? allowedTypes.join(',') : '*'}
            />
            <small>Max file size: {maxSize}MB</small>
          </>
        )}
      </div>
    </div>
  );
};

export default FileUpload;