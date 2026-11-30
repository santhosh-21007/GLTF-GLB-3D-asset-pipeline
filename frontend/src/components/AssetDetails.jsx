import React, { useState } from 'react';
import {
  Box,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  Sparkles,
  FileText,
  GitBranch,
  ArrowLeft,
  Download,
  Zap,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import ModelViewer from './ModelViewer';
import OptimizationPanel from './OptimizationPanel';
import ComparisonPanel from './ComparisonPanel';
import ReportPanel from './ReportPanel';
import ProcessingStatus from './ProcessingStatus';
import RecommendationPanel from './RecommendationPanel';
import { analyzeAsset, downloadAsset } from '../services/api';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let val = bytes;
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024;
    i++;
  }
  return `${val.toFixed(2)} ${units[i]}`;
}

export default function AssetDetails({ asset, onBack, onUpdateAsset }) {
  const [activeTab, setActiveTab] = useState('viewer'); // 'viewer', 'recommendations', 'optimize', 'comparison', 'report', 'pipeline'
  const [analyzing, setAnalyzing] = useState(false);
  const [optimizerInitialConfig, setOptimizerInitialConfig] = useState(null);

  if (!asset) return null;

  const validation = asset.validation_details || {};
  const checks = validation.checks || {};
  const isOptimized = asset.processing_status === 'OPTIMIZED';

  const handleReAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await analyzeAsset(asset.id);
      if (onUpdateAsset) onUpdateAsset(res.asset);
    } catch (err) {
      alert('Analysis error: ' + err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleOptimizationDone = (updatedAsset) => {
    if (onUpdateAsset) onUpdateAsset(updatedAsset);
    setActiveTab('comparison');
  };

  const handleApplyPreset = (preset, recs) => {
    setOptimizerInitialConfig({ preset, recommendations: recs });
    setActiveTab('optimize');
  };

  const handleApplySingleAction = (rec) => {
    setOptimizerInitialConfig({ singleAction: rec });
    setActiveTab('optimize');
  };

  const modelUrl = `/api/assets/${asset.id}/file?version=${isOptimized ? 'optimized' : 'original'}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Top Bar with Back button & Status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button
            className="btn btn-secondary"
            style={{ padding: '8px 12px' }}
            onClick={onBack}
          >
            <ArrowLeft size={16} /> Back to Assets
          </button>
          <div>
            <h1 style={{ fontSize: '22px', display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff' }}>
              {asset.original_filename}
              <span className={`badge ${isOptimized ? 'badge-success' : 'badge-info'}`}>
                {asset.processing_status}
              </span>
            </h1>
            <div style={{ fontSize: '13px', color: '#ffffff', opacity: 0.85, marginTop: '2px' }}>
              Asset ID: {asset.id} &bull; Uploaded: {asset.upload_date ? new Date(asset.upload_date).toLocaleString() : '--'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn btn-secondary"
            onClick={handleReAnalyze}
            disabled={analyzing}
          >
            <RefreshCw size={14} className={analyzing ? 'spin' : ''} style={{ animation: analyzing ? 'spin 1s linear infinite' : 'none' }} />
            Re-Analyze
          </button>
          <button
            className="btn btn-primary"
            onClick={() => downloadAsset(asset.id, isOptimized ? 'optimized' : 'original')}
          >
            <Download size={14} /> Download {isOptimized ? 'Optimized' : 'Original'} ({formatBytes(isOptimized ? asset.optimized_file_size : asset.original_file_size)})
          </button>
        </div>
      </div>

      {/* Tabs navigation */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid rgba(255, 255, 255, 0.18)', paddingBottom: '8px', flexWrap: 'wrap' }}>
        {[
          { id: 'viewer', label: '3D Model Viewer & Analysis', icon: Box },
          { id: 'recommendations', label: 'Smart Recommendations', icon: Sparkles },
          { id: 'optimize', label: 'Optimization Engine', icon: Zap },
          ...(isOptimized ? [{ id: 'comparison', label: 'Original vs Optimized', icon: Layers }] : []),
          { id: 'report', label: 'Optimization Report', icon: FileText },
          { id: 'pipeline', label: 'DevOps Pipeline Flow', icon: GitBranch },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${isActive ? '#ffffff' : 'transparent'}`,
                backgroundColor: isActive ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                color: '#ffffff',
                fontWeight: isActive ? 700 : 500,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              <Icon size={16} color="#ffffff" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'viewer' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
            {/* 3D Viewer */}
            <div>
              <ModelViewer
              modelUrl={modelUrl}
              assetName={`${asset.original_filename} (${isOptimized ? 'Optimized' : 'Original'})`}
              height="520px"
              stats={{
                vertex_count: isOptimized ? asset.opt_vertex_count : asset.vertex_count,
                triangle_count: isOptimized ? asset.opt_triangle_count : asset.triangle_count,
              }}
            />
          </div>

          {/* Side Info Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Validation Card */}
            <div className="card" style={{ padding: '20px', backgroundColor: '#16103C' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={18} color="#34d399" /> Validation Status
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px', color: '#ffffff' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color={checks.file_format ? '#34d399' : '#fb7185'} />
                  <span>File format valid (.{(asset.file_format || 'glb').toLowerCase()})</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color={checks.readability ? '#34d399' : '#fb7185'} />
                  <span>Asset readable ({formatBytes(asset.original_file_size)})</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color={checks.mesh_data ? '#34d399' : '#fbbf24'} />
                  <span>Mesh data valid ({asset.mesh_count} meshes)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color={checks.materials_detected ? '#34d399' : '#ffffff'} />
                  <span>Materials detected ({asset.material_count} materials)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color={checks.textures_detected ? '#34d399' : '#ffffff'} />
                  <span>Textures detected ({asset.texture_count} textures)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} color={checks.no_broken_references ? '#34d399' : '#fb7185'} />
                  <span>No broken references</span>
                </div>
              </div>
            </div>

            {/* Asset Properties Card */}
            <div className="card" style={{ padding: '20px', backgroundColor: '#16103C' }}>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers size={18} color="#38bdf8" /> Asset Metrics
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ffffff', opacity: 0.85 }}>Vertices:</span>
                  <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.vertex_count?.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ffffff', opacity: 0.85 }}>Triangles:</span>
                  <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.triangle_count?.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ffffff', opacity: 0.85 }}>Polygons:</span>
                  <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.polygon_count?.toLocaleString()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ffffff', opacity: 0.85 }}>Nodes:</span>
                  <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.node_count}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ffffff', opacity: 0.85 }}>Animations:</span>
                  <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.animation_count}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ffffff', opacity: 0.85 }}>Scenes:</span>
                  <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.scene_count}</span>
                </div>
              </div>

              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid rgba(255, 255, 255, 0.18)' }}>
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', color: '#ffffff' }}
                  onClick={() => setActiveTab('optimize')}
                >
                  <Zap size={16} color="#ffffff" /> Open Optimizer
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Smart Optimization Recommendations Section in Analysis View */}
        <div style={{ marginTop: '24px' }}>
          <RecommendationPanel
            asset={asset}
            onApplyPreset={handleApplyPreset}
            onApplySingleAction={handleApplySingleAction}
            onTriggerAnalyze={handleReAnalyze}
          />
        </div>
      </div>
    )}

    {activeTab === 'recommendations' && (
      <RecommendationPanel
        asset={asset}
        onApplyPreset={handleApplyPreset}
        onApplySingleAction={handleApplySingleAction}
        onTriggerAnalyze={handleReAnalyze}
      />
    )}

    {activeTab === 'optimize' && (
      <OptimizationPanel
        asset={asset}
        onOptimizationComplete={handleOptimizationDone}
        initialConfig={optimizerInitialConfig}
      />
    )}

      {activeTab === 'comparison' && isOptimized && (
        <ComparisonPanel asset={asset} />
      )}

      {activeTab === 'report' && (
        <ReportPanel asset={asset} />
      )}

      {activeTab === 'pipeline' && (
        <ProcessingStatus stages={asset.pipeline_stages || {}} isFullPipeline={true} />
      )}
    </div>
  );
}
