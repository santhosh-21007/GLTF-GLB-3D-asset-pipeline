import React, { useState, useEffect } from 'react';
import { GitBranch, Box, RefreshCw, Zap, Play, CheckCircle2 } from 'lucide-react';
import ProcessingStatus from '../components/ProcessingStatus';
import { listAssets, getPipelineStatus } from '../services/api';

export default function PipelinePage({ onSelectAsset }) {
  const [assets, setAssets] = useState([]);
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [pipelineData, setPipelineData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPipelines = async () => {
    setLoading(true);
    try {
      const data = await listAssets();
      setAssets(data);
      if (data.length > 0) {
        const targetId = selectedAssetId || data[0].id;
        setSelectedAssetId(targetId);
        const status = await getPipelineStatus(targetId);
        setPipelineData(status);
      }
    } catch (err) {
      console.error('Failed to load pipeline:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPipelines();
  }, []);

  const handleSelectAsset = async (assetId) => {
    setSelectedAssetId(assetId);
    try {
      const status = await getPipelineStatus(assetId);
      setPipelineData(status);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff' }}>
            <GitBranch size={24} color="#38bdf8" /> DevOps CI/CD 3D Asset Pipeline
          </h1>
          <p style={{ color: '#ffffff', opacity: 0.9, fontSize: '14px', marginTop: '4px' }}>
            Real-time execution telemetry for continuous 3D asset validation, compression, testing, and deployment.
          </p>
        </div>

        <button
          className="btn btn-secondary"
          onClick={fetchPipelines}
          disabled={loading}
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh Pipeline
        </button>
      </div>

      {assets.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 0', color: '#ffffff', backgroundColor: '#16103C' }}>
          <GitBranch size={40} style={{ margin: '0 auto 12px auto', opacity: 0.6 }} />
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#ffffff' }}>No active pipelines</div>
          <div style={{ fontSize: '13px', marginTop: '4px', opacity: 0.85 }}>Upload a 3D asset to track its continuous deployment stages.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Asset Selector Pills */}
          <div className="card" style={{ padding: '16px', backgroundColor: '#16103C' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff', textTransform: 'uppercase', marginBottom: '10px' }}>
              Select Active Pipeline Run:
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {assets.map((asset) => {
                const isSelected = selectedAssetId === asset.id;
                return (
                  <button
                    key={asset.id}
                    onClick={() => handleSelectAsset(asset.id)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-md)',
                      border: `1px solid ${isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.18)'}`,
                      backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : '#16103C',
                      color: '#ffffff',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <Box size={14} color="#ffffff" />
                    <span>{asset.original_filename}</span>
                    <span
                      style={{
                        fontSize: '10px',
                        padding: '2px 6px',
                        borderRadius: '10px',
                        backgroundColor: asset.processing_status === 'OPTIMIZED' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.15)',
                        color: asset.processing_status === 'OPTIMIZED' ? '#34d399' : '#ffffff',
                      }}
                    >
                      {asset.processing_status}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pipeline Visual Graph */}
          {pipelineData ? (
            <ProcessingStatus stages={pipelineData.stages || {}} isFullPipeline={true} />
          ) : (
            <div className="card" style={{ padding: '36px', textAlign: 'center', backgroundColor: '#16103C', color: '#ffffff' }}>
              Loading pipeline data...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
