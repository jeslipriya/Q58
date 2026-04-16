import React, { useState, useRef } from 'react';
import './App.css';

function App() {
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Constants for validation
  const MAX_SIZE_MB = 2;
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/jpg'];

  const handleFiles = (uploadedFiles) => {
    setMessage({ text: '', type: '' });
    const newFiles = Array.from(uploadedFiles);
    let validFiles = [];

    newFiles.forEach((file) => {
      // 1. Validate File Type
      if (!ALLOWED_TYPES.includes(file.type)) {
        setMessage({ text: `Invalid file type: ${file.name}. Only JPG/PNG allowed.`, type: 'error' });
        return;
      }

      // 2. Validate File Size
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setMessage({ text: `File too large: ${file.name}. Max 2MB allowed.`, type: 'error' });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const fileObj = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: (file.size / 1024).toFixed(1) + ' KB',
          preview: e.target.result,
        };
        setFiles((prev) => [...prev, fileObj]);
        setMessage({ text: 'File uploaded successfully!', type: 'success' });
      };
      reader.readAsDataURL(file);
    });
  };

  // Drag Events
  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const removeFile = (id) => {
    setFiles(files.filter(f => f.id !== id));
    if (files.length === 1) setMessage({ text: '', type: '' });
  };

  return (
    <div className="upload-wrapper">
      <div className="upload-card">
        <header>
          <h2>Media uploader</h2>
          <p>Add your images to your project</p>
        </header>

        {/* Drag and Drop Zone */}
        <div 
          className={`drop-zone ${isDragging ? 'highlight' : ''}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={(e) => handleFiles(e.target.files)} 
            multiple 
            hidden 
            accept="image/png, image/jpeg"
          />
          <div className="icon-box">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
          </div>
          <p>Drag & drop or <span>browse</span></p>
          <small>Supports: JPG, PNG (Max 2MB)</small>
        </div>

        {/* Status Messages */}
        {message.text && (
          <div className={`status-msg ${message.type}`}>
            {message.text}
          </div>
        )}

        {/* Preview List */}
        <div className="preview-list">
          {files.map((file) => (
            <div key={file.id} className="file-item">
              <img src={file.preview} alt="preview" />
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-size">{file.size}</span>
              </div>
              <button className="remove-btn" onClick={() => removeFile(file.id)}>✕</button>
            </div>
          ))}
        </div>

        {files.length > 0 && (
          <button className="finish-btn" onClick={() => window.location.reload()}>Reset Drop Area</button>
        )}
      </div>
    </div>
  );
}

export default App;