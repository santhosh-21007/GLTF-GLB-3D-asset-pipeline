import React, { useState, useRef } from 'react';
import { UploadCloud, FileCheck, AlertCircle, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { uploadAsset } from '../services/api';

export default function UploadPanel({ onUploadSuccess }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateAndUpload = async (file) => {
    setError(null);
    setSuccessData(null);

    const ext = file.name.split('.').pop().toLowerCase();
    if (ext !== 'glb' && ext !== 'gltf') {
      setError(`Unsupported file type (.${ext}). Please upload a valid .glb or .gltf 3D asset.`);
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const data = await uploadAsset(file, (percent) => {
        setProgress(percent);
      });
      setSuccessData(data);
      if (onUploadSuccess) {
        onUploadSuccess(data);
      }
    } catch (err) {
      let msg = err.response?.data?.detail;
      if (!msg) {
        if (err.response?.status === 500 || err.code === 'ECONNREFUSED' || !err.response) {
          msg = 'Backend pipeline service is unreachable (HTTP 500). Please ensure the FastAPI backend is running on http://127.0.0.1:8000.';
        } else {
          msg = err.message || 'Upload failed. Please verify the 3D asset and try again.';
        }
      }
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndUpload(e.target.files[0]);
    }
  };

  // Helper to load sample models created in sample-assets
  const handleLoadSample = async (sampleName) => {
    setError(null);
    setSuccessData(null);
    setUploading(true);
    setProgress(30);

    try {
      // Fetch sample asset from sample-assets via endpoint or blob
      const response = await fetch(`/sample-assets/${sampleName}`);
      let blob;
      if (response.ok) {
        blob = await response.blob();
      } else {
        // Fallback: fetch from backend static if needed
        const res2 = await fetch(`/static/uploads/${sampleName}`);
        if (!res2.ok) {
          throw new Error(`Demo model '${sampleName}' is not available.`);
        }
        blob = await res2.blob();
      }
      const file = new File([blob], sampleName, { type: 'model/gltf-binary' });
      setProgress(60);
      const data = await uploadAsset(file, (p) => setProgress(p));
      setSuccessData(data);
      if (onUploadSuccess) onUploadSuccess(data);
    } catch (err) {
      let msg = err.response?.data?.detail;
      if (!msg) {
        if (err.response?.status === 500 || err.code === 'ECONNREFUSED' || !err.response) {
          msg = 'Backend pipeline service is unreachable (HTTP 500). Please ensure the FastAPI backend is running on port 8000.';
        } else {
          msg = err.message || `Could not load demo model '${sampleName}'.`;
        }
      }
      setError(msg);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '0 auto', backgroundColor: '#16103C' }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', marginBottom: '8px', color: '#ffffff' }}>Upload 3D Asset</h2>
        <p style={{ color: '#ffffff', opacity: 0.9, fontSize: '14px' }}>
          Upload your GLTF or GLB 3D model to validate, analyze, optimize, and prepare for deployment.
        </p>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? '#ffffff' : 'rgba(255, 255, 255, 0.25)'}`,
          backgroundColor: isDragging ? 'rgba(255, 255, 255, 0.12)' : '#16103C',
          borderRadius: 'var(--radius-lg)',
          padding: '48px 24px',
          textAlign: 'center',
          cursor: uploading ? 'wait' : 'pointer',
          transition: 'all 0.2s ease',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".glb,.gltf"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />

        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
            color: '#ffffff',
          }}
        >
          <UploadCloud size={32} />
        </div>

        <div style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>
          Drop your 3D asset here
        </div>
        <div style={{ color: '#ffffff', opacity: 0.9, fontSize: '14px', marginBottom: '16px' }}>
          or <span style={{ color: '#ffffff', textDecoration: 'underline', fontWeight: 600 }}>Browse Files</span>
        </div>
        <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.85 }}>
          Supported Formats: <strong style={{ color: '#ffffff' }}>.GLB, .GLTF</strong> (Max 150 MB)
        </div>
      </div>

      {/* Upload Progress Bar */}
      {uploading && (
        <div style={{ marginTop: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Uploading asset to pipeline...</span>
            <span style={{ color: '#38bdf8', fontWeight: 700 }}>{progress}%</span>
          </div>
          <div style={{ width: '100%', height: '8px', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: '4px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #0ea5e9, #6366f1)',
                transition: 'width 0.2s ease',
              }}
            />
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          style={{
            marginTop: '20px',
            padding: '14px 18px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(244, 63, 94, 0.12)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            color: '#fecdd3',
            fontSize: '14px',
          }}
        >
          <AlertCircle size={20} color="#fb7185" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ color: '#fb7185' }}>Upload or Validation Notice:</strong>
            <p style={{ marginTop: '4px' }}>{error}</p>
          </div>
        </div>
      )}

      {/* Success Notification */}
      {successData && (
        <div
          style={{
            marginTop: '20px',
            padding: '16px 20px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <CheckCircle2 size={24} color="#34d399" />
            <div>
              <div style={{ fontWeight: 700, color: '#34d399' }}>Upload successful!</div>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                {successData.original_filename} &bull; {successData.vertex_count} vertices &bull; Validation Passed
              </div>
            </div>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => onUploadSuccess && onUploadSuccess(successData)}
          >
            Inspect Asset <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* Demo sample model quick-select */}
      <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.18)' }}>
        <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Sparkles size={14} color="#ffffff" /> Or try with built-in demonstration models:
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn btn-secondary"
            style={{ fontSize: '13px', padding: '8px 14px' }}
            disabled={uploading}
            onClick={() => handleLoadSample('building.glb')}
          >
            🏢 Architectural Building (building.glb)
          </button>
          <button
            className="btn btn-secondary"
            style={{ fontSize: '13px', padding: '8px 14px' }}
            disabled={uploading}
            onClick={() => handleLoadSample('cube.glb')}
          >
            📦 Geometric Test Cube (cube.glb)
          </button>
        </div>
      </div>
    </div>
  );
}
