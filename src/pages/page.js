import { useState, useRef } from 'react';
import { useRouter } from 'next/router';
import styles from "../styles/Page.module.css"

export default function NoteSage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const router = useRouter();
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const handleFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setSelectedFile(file);
    setError('');
    setResult('');

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleFileInput = (e) => {
    if (e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } // Use back camera on mobile
      });
      setStream(mediaStream);
      setShowCamera(true);
      setError('');
      
      // Wait for video element to be available
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      setError('Unable to access camera: ' + err.message);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    // Set canvas size to video size
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert canvas to blob
    canvas.toBlob((blob) => {
      const file = new File([blob], `camera-${Date.now()}.jpg`, { type: 'image/jpeg' });
      handleFile(file);
      stopCamera();
    }, 'image/jpeg', 0.95);
  };

  const scanImage = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('image', selectedFile);

    setLoading(true);
    setResult('');
    setError('');

    try {
      const response = await fetch('/api/ocr', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process image');
      }

      setResult(data.text);
      // Automatically analyze the extracted text
      setAnalyzing(true);
      try {
        const analyzeRes = await fetch('/api/analyze-text', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: data.text })
        });
        const analyzeData = await analyzeRes.json();
        if (analyzeData.success) {
          sessionStorage.setItem('notesContext', analyzeData.analysis);
          sessionStorage.setItem('originalNotes', data.text);
          router.push('/VoiceTutor');
        } else {
          setError(analyzeData.message || 'Failed to analyze notes');
        }
      } catch (err) {
        setError('Analysis error: ' + err.message);
      } finally {
        setAnalyzing(false);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.pageContainer}>
      <div className={styles.container}>
        <h1 className={styles.title}>NOTESAGE</h1>
        <p className={styles.subtitle}>Miles Morales Edition</p>

        {!showCamera ? (
          <>
            <div
              className={`${styles.uploadZone} ${dragOver ? styles.dragOver : ''}`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => document.getElementById('fileInput').click()}
            >
              <div className={styles.uploadIcon}>📸</div>
              <div className={styles.uploadText}>Drop your image here or click to browse</div>
              <div className={styles.uploadSubtext}>Supports JPG, PNG, GIF, WEBP</div>
              {preview && (
                <img src={preview} alt="Preview" className={styles.imagePreview} />
              )}
            </div>

            <input type="file" id="fileInput" accept="image/*" onChange={handleFileInput} style={{ display: 'none' }} />

            <div className={styles.btnGroup}>
              <button className={styles.btnCamera} onClick={startCamera}>
                <span style={{ position: 'relative', zIndex: 1 }}>📷 Open Camera</span>
              </button>
              <button className={styles.btnChange} onClick={() => document.getElementById('fileInput').click()} disabled={!selectedFile}>
                <span style={{ position: 'relative', zIndex: 1 }}>🔄 Change Image</span>
              </button>
              <button className={styles.btnScan} onClick={scanImage} disabled={!selectedFile || loading}>
                <span style={{ position: 'relative', zIndex: 1 }}>⚡ Scan Me</span>
              </button>
            </div>
          </>
        ) : (
          <div className={styles.cameraContainer}>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline
              className={styles.videoPreview}
            />
            <canvas ref={canvasRef} style={{ display: 'none' }} />
            
            <div className={styles.cameraBtnGroup}>
              <button className={styles.btnCapture} onClick={capturePhoto}>
                <span style={{ position: 'relative', zIndex: 1 }}>📸 Capture Photo</span>
              </button>
              <button className={styles.btnCameraClose} onClick={stopCamera}>
                <span style={{ position: 'relative', zIndex: 1 }}>✖ Close Camera</span>
              </button>
            </div>
          </div>
        )}

        {(loading || analyzing) && (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <div className={styles.loadingText}>
              {loading ? 'Analyzing image...' : 'Analyzing text with AI...'}
            </div>
          </div>
        )}

        {result && (
          <div className={styles.resultContainer}>
            <div className={styles.resultBox}>
              <div className={styles.resultTitle}>Extracted Text</div>
              <div className={styles.resultText}>{result}</div>
            </div>
          </div>
        )}

        {error && <div className={styles.errorContainer}>⚠️ {error}</div>}
      </div>
    </div>
  );
}