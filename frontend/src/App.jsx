import { useState, useRef } from "react";
import axios from "axios";
import heroImage from "./assets/hero-bg.png";

function App() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const abortControllerRef = useRef(null);

  const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB chunks
  const MIN_FILE_SIZE = 5 * 1024 * 1024; // 5MB minimum

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    setError("");
    setMessage("");

    if (selectedFile) {
      if (selectedFile.size < MIN_FILE_SIZE) {
        setError(
          `File too small. Minimum size is 5MB. Selected file: ${(
            selectedFile.size /
            (1024 * 1024)
          ).toFixed(2)}MB`
        );
        setFile(null);
      } else {
        setFile(selectedFile);
        setMessage(
          `File selected: ${selectedFile.name} (${(
            selectedFile.size /
            (1024 * 1024)
          ).toFixed(2)}MB)`
        );
      }
    }
  };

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
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const cancelUpload = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setUploading(false);
      setProgress(0);
      setMessage("Upload cancelled by user");
    }
  };

  const uploadFile = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    // Create new AbortController for this upload
    abortControllerRef.current = new AbortController();

    setUploading(true);
    setProgress(0);
    setError("");
    setMessage("");

    try {
      // Initialize upload
      await axios.post(
        "/upload-init",
        {
          filename: file.name,
          size: file.size,
        },
        {
          signal: abortControllerRef.current.signal,
        }
      );

      // Upload chunks
      const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunk = file.slice(start, end);

        await axios.post(
          `/upload-chunk?filename=${encodeURIComponent(
            file.name
          )}&chunkIndex=${i}`,
          chunk,
          {
            headers: {
              "Content-Type": "application/octet-stream",
            },
            signal: abortControllerRef.current.signal,
          }
        );

        setProgress(Math.round(((i + 1) / totalChunks) * 100));
      }

      // Finalize upload
      const response = await axios.post(
        "/upload-finalize",
        {
          filename: file.name,
        },
        {
          signal: abortControllerRef.current.signal,
        }
      );

      setMessage(
        `Upload successful! File size: ${(
          response.data.size /
          (1024 * 1024)
        ).toFixed(2)}MB`
      );
      setFile(null);
      setProgress(0);
    } catch (err) {
      if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
        // Upload was cancelled, message already set in cancelUpload
        return;
      }
      setError(err.response?.data?.error || "Upload failed");
      setProgress(0);
    } finally {
      setUploading(false);
      abortControllerRef.current = null;
    }
  };

  return (
    <div className="app">
      <div className="hero-section">
        <img src={heroImage} alt="Hero Background" className="hero-image" />
        <div className="hero-overlay">
          <h1 className="hero-title">Large File Upload</h1>
          <p className="hero-subtitle">
            Upload files larger than 5MB with chunked transfer
          </p>
        </div>
      </div>

      <div className="container">
        <div className="upload-card">
          <h2>Upload Your File</h2>

          <div
            className={`drop-zone ${isDragging ? "dragging" : ""} ${
              file ? "has-file" : ""
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="drop-zone-content">
              <svg
                className="upload-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>

              {file ? (
                <div className="file-info">
                  <p className="file-name">{file.name}</p>
                  <p className="file-size">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <>
                  <p className="drop-text">Drag & drop your file here</p>
                  <p className="drop-subtext">or</p>
                </>
              )}

              <label htmlFor="file-input" className="file-label">
                <span className="browse-button">Browse Files</span>
                <input
                  id="file-input"
                  type="file"
                  onChange={handleFileChange}
                  disabled={uploading}
                  style={{ display: "none" }}
                />
              </label>

              <p className="file-requirement">Minimum file size: 5MB</p>
            </div>
          </div>

          {progress > 0 && (
            <div className="progress-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                >
                  <span className="progress-text">{progress}%</span>
                </div>
              </div>
            </div>
          )}

          {message && (
            <div className="message success">
              <svg
                className="message-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
              {message}
            </div>
          )}

          {error && (
            <div className="message error">
              <svg
                className="message-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              {error}
            </div>
          )}

          <div className="button-group">
            <button
              className="upload-button"
              onClick={uploadFile}
              disabled={!file || uploading}
            >
              {uploading ? (
                <>
                  <span className="spinner"></span>
                  Uploading...
                </>
              ) : (
                "Upload File"
              )}
            </button>

            {uploading && (
              <button className="cancel-button" onClick={cancelUpload}>
                <svg
                  className="cancel-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                Cancel Upload
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
