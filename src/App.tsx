import { useState, useRef } from "react";
import axios from "axios";
import {
  UploadCloud,
  Sparkles,
  MonitorPlay,
  Download,
  Loader2,
  Settings2,
} from "lucide-react";
import "./App.css";

// 🔴 REPLACE THIS WITH YOUR COOLIFY URLconst
const API_BASE_URL =
  "https://vucoth7nfnjt5no2tjsl7zwq.157.90.20.7.sslip.io/api/video";

const RESOLUTIONS = ["480p", "720p", "1080p", "2k", "4k"] as const;

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [resolution, setResolution] =
    useState<(typeof RESOLUTIONS)[number]>("1080p");
  const [bitrate, setBitrate] = useState(20); // Mbps
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [_, setJobId] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setDownloadUrl(null);
      setJobId(null);
      setProgress(0);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("video", file);
    // Backend currently accepts '1080p', '2k', '4k'
    // We map 480p/720p to 1080p for the backend logic we wrote earlier
    const backendResolution = ["2k", "4k"].includes(resolution)
      ? resolution
      : "1080p";
    formData.append("resolution", backendResolution);

    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const newJobId = response.data.jobId;
      setJobId(newJobId);
      pollStatus(newJobId);
    } catch (err: any) {
      console.error("UPLOAD ERROR DETAILS:", err);

      let errorMsg = "Failed to upload video.";
      if (err.response) {
        // The server responded with a status code outside the 2xx range
        errorMsg = `Server error: ${err.response.status} - ${JSON.stringify(err.response.data)}`;
      } else if (err.request) {
        // The request was made but no response was received (CORS or Network issue)
        errorMsg =
          "Network/CORS Error: The server did not respond. Check if the backend is running and CORS is enabled.";
      } else {
        errorMsg = `Error: ${err.message}`;
      }

      setError(errorMsg);
      setIsUploading(false);
    }
  };

  const pollStatus = async (id: string) => {
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/status/${id}`);
        const { status, progress, downloadUrl, errorMessage } = response.data;

        setProgress(progress);

        if (status === "completed") {
          clearInterval(interval);
          setIsUploading(false);
          setDownloadUrl(
            `${API_BASE_URL.replace("/api/video", "")}${downloadUrl}`,
          );
        } else if (status === "failed") {
          clearInterval(interval);
          setIsUploading(false);
          setError(errorMessage || "Video processing failed.");
        }
      } catch (err) {
        clearInterval(interval);
        setIsUploading(false);
        setError("Error checking status.");
      }
    }, 2000);
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <MonitorPlay size={28} className="logo-icon" />
          <span>AI Video Converter</span>
        </div>
        {downloadUrl && (
          <a
            href={downloadUrl}
            target="_blank"
            rel="noreferrer"
            className="export-btn success"
          >
            <Download size={18} /> Download
          </a>
        )}
      </header>

      <main className="main-content">
        {/* Left Side: Video Preview / Upload Area */}
        <div className="preview-section">
          {!file ? (
            <div
              className="upload-dropzone"
              onClick={() => fileInputRef.current?.click()}
            >
              <UploadCloud size={48} className="upload-icon" />
              <h3>Click to upload video</h3>
              <p>MP4, MOV, or WebM up to 500MB</p>
              <input
                type="file"
                accept="video/*"
                ref={fileInputRef}
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
            </div>
          ) : (
            <div className="video-preview">
              <video
                src={URL.createObjectURL(file)}
                controls
                className="video-player"
              />
              <button
                className="change-video-btn"
                onClick={() => setFile(null)}
              >
                Change Video
              </button>
            </div>
          )}
        </div>

        {/* Right Side: Settings Panel */}
        <div className="settings-panel">
          <div className="settings-header">
            <Settings2 size={20} />
            <h2>Export Settings</h2>
          </div>

          {/* Resolution */}
          <div className="setting-group">
            <div className="setting-label">
              <span>Resolution</span>
              <span className="setting-value">{resolution}</span>
            </div>
            <input
              type="range"
              min="0"
              max="4"
              step="1"
              value={RESOLUTIONS.indexOf(resolution)}
              onChange={(e) =>
                setResolution(RESOLUTIONS[Number(e.target.value)])
              }
              className="slider"
            />
            <div className="slider-marks">
              <span>480P</span>
              <span>720P</span>
              <span>1080P</span>
              <span>2K/4K</span>
            </div>
          </div>

          {/* Bitrate */}
          <div className="setting-group">
            <div className="setting-label">
              <span>Bitrate (Mbps)</span>
              <span className="setting-value">{bitrate}</span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step="5"
              value={bitrate}
              onChange={(e) => setBitrate(Number(e.target.value))}
              className="slider"
            />
            <div className="slider-marks">
              <span>5</span>
              <span>20</span>
              <span>50</span>
              <span>100</span>
            </div>
          </div>

          {/* AI Toggle (Mockup for now) */}
          <div className="setting-group ai-toggle">
            <div className="toggle-text">
              <Sparkles size={16} className="ai-icon" />
              <span>AI Ultra HD</span>
            </div>
            <label className="switch">
              <input type="checkbox" defaultChecked />
              <span className="slider round"></span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="action-area">
            {error && <div className="error-message">{error}</div>}

            {!isUploading && !downloadUrl && file && (
              <button className="export-btn" onClick={handleUpload}>
                Export Video
              </button>
            )}

            {isUploading && (
              <div className="progress-container">
                <div
                  className="progress-bar"
                  style={{ width: `${progress}%` }}
                ></div>
                <div className="progress-text">
                  <Loader2 className="spinner" size={16} />
                  Processing... {progress}%
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
