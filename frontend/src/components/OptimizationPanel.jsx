import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Sliders,
  Cpu,
  Layers,
  Archive,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Zap,
  ChevronDown,
  ChevronUp,
  CheckCheck,
} from 'lucide-react';
import { optimizeAsset } from '../services/api';
import {
  OPTIMIZATION_PRESETS,
  PRESET_CONFIGS,
  PRIORITY_COLORS,
  PRIORITY_BG_COLORS,
  PRIORITY_BORDER_COLORS,
  fetchAssetRecommendations,
} from '../services/recommendationService';

export default function OptimizationPanel({ asset, onOptimizationComplete, initialConfig }) {
  const [activePreset, setActivePreset] = useState(initialConfig?.preset || 'Web');
  const [meshOpt, setMeshOpt] = useState(true);
  const [removeUnused, setRemoveUnused] = useState(true);
  const [simplify, setSimplify] = useState(false);
  const [simplifyRatio, setSimplifyRatio] = useState(0.75);
  const [draco, setDraco] = useState(true);
  const [meshopt, setMeshopt] = useState(false);
  const [textureResize, setTextureResize] = useState(false);
  const [maxTextureSize, setMaxTextureSize] = useState(1024);

  const [recommendationsData, setRecommendationsData] = useState(null);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [showRecsDetails, setShowRecsDetails] = useState(false);

  const [optimizing, setOptimizing] = useState(false);
  const [error, setError] = useState(null);
  const [successResult, setSuccessResult] = useState(null);

  const applyPresetSettings = (presetName) => {
    setActivePreset(presetName);
    const cfg = PRESET_CONFIGS[presetName];
    if (cfg) {
      setMeshOpt(cfg.meshOpt);
      setRemoveUnused(cfg.removeUnused);
      setSimplify(cfg.simplify);
      setSimplifyRatio(cfg.simplifyRatio);
      setDraco(cfg.draco);
      setMeshopt(cfg.meshopt);
      setTextureResize(cfg.textureResize);
      setMaxTextureSize(cfg.maxTextureSize);
    }
  };

  const applySingleAction = (rec) => {
    if (!rec) return;
    if (rec.optimization_action === 'geometry_optimization') {
      setMeshOpt(true);
      if (rec.action_parameters?.simplify_ratio !== undefined) {
        setSimplify(true);
        setSimplifyRatio(rec.action_parameters.simplify_ratio);
      }
    } else if (rec.optimization_action === 'compression') {
      if (rec.action_parameters?.type === 'draco' || !rec.action_parameters?.type) {
        setDraco(true);
        setMeshopt(false);
      } else if (rec.action_parameters?.type === 'meshopt') {
        setMeshopt(true);
        setDraco(false);
      }
    } else if (rec.optimization_action === 'texture_optimization') {
      setTextureResize(true);
      if (rec.action_parameters?.max_texture_size) {
        setMaxTextureSize(rec.action_parameters.max_texture_size);
      }
    } else if (rec.optimization_action === 'remove_unused_resources') {
      setRemoveUnused(true);
    }
    setActivePreset('Custom');
  };

  const applyAllRecommendations = () => {
    if (!recommendationsData?.recommendations) return;
    recommendationsData.recommendations.forEach((r) => {
      if (r.supported) {
        applySingleAction(r);
      }
    });
  };

  useEffect(() => {
    if (initialConfig?.preset) {
      applyPresetSettings(initialConfig.preset);
    } else if (initialConfig?.singleAction) {
      applySingleAction(initialConfig.singleAction);
    }
  }, [initialConfig]);

  useEffect(() => {
    if (asset?.id && (asset.analysis_details || ['ANALYZED', 'OPTIMIZING', 'OPTIMIZED'].includes(asset.processing_status))) {
      setLoadingRecs(true);
      fetchAssetRecommendations(asset.id, activePreset === 'Custom' ? 'Web' : activePreset)
        .then((res) => setRecommendationsData(res))
        .catch(() => {})
        .finally(() => setLoadingRecs(false));
    }
  }, [asset?.id, activePreset]);

  const handleDracoToggle = (checked) => {
    setDraco(checked);
    if (checked) setMeshopt(false); // Draco & Meshopt are alternative geometry compression methods
  };

  const handleMeshoptToggle = (checked) => {
    setMeshopt(checked);
    if (checked) setDraco(false);
  };

  const handleOptimize = async () => {
    if (!asset || !asset.id) return;
    setOptimizing(true);
    setError(null);
    setSuccessResult(null);

    const payload = {
      mesh_optimization: meshOpt,
      remove_unused: removeUnused,
      simplify,
      simplify_ratio: parseFloat(simplifyRatio),
      draco,
      meshopt,
      texture_resize: textureResize,
      max_texture_size: parseInt(maxTextureSize, 10),
    };

    try {
      const result = await optimizeAsset(asset.id, payload);
      setSuccessResult(result);
      if (onOptimizationComplete) {
        onOptimizationComplete(result);
      }

      // Trigger celebration confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Optimization process failed';
      setError(msg);
    } finally {
      setOptimizing(false);
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} color="#38bdf8" /> 3D Optimization Engine
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Configure real geometry compression, vertex welding, and polygon simplification
          </p>
        </div>
        <div className="badge badge-purple">glTF-Transform 4.4</div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Preset Selector */}
        <div
          style={{
            backgroundColor: '#16103C',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={16} color="#ffffff" />
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
              Optimization Presets:
            </span>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {OPTIMIZATION_PRESETS.map((p) => {
              const isSelected = activePreset === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => applyPresetSettings(p)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: `1px solid ${isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.18)'}`,
                    backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : '#16103C',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* Smart Recommendations Section in Optimization Panel */}
        {recommendationsData && (
          <div
            style={{
              backgroundColor: '#16103C',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              borderRadius: 'var(--radius-md)',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Sparkles size={18} color="#ffffff" />
                <div>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
                    Smart Optimization Recommendations
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        backgroundColor:
                          recommendationsData.health_score >= 80
                            ? 'rgba(34, 197, 94, 0.15)'
                            : recommendationsData.health_score >= 50
                            ? 'rgba(245, 158, 11, 0.15)'
                            : 'rgba(239, 68, 68, 0.15)',
                        color:
                          recommendationsData.health_score >= 80
                            ? '#22C55E'
                            : recommendationsData.health_score >= 50
                            ? '#F59E0B'
                            : '#EF4444',
                        fontWeight: 700,
                      }}
                    >
                      Health Score: {recommendationsData.health_score}/100 ({recommendationsData.health_status})
                    </span>
                    <span style={{ fontSize: '12px', color: '#ffffff', opacity: 0.85 }}>
                      {recommendationsData.recommendations?.length || 0} suggestion{(recommendationsData.recommendations?.length || 0) === 1 ? '' : 's'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {recommendationsData.recommendations?.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={applyAllRecommendations}
                    style={{ padding: '6px 14px', fontSize: '12px', color: '#ffffff' }}
                  >
                    <CheckCheck size={14} color="#ffffff" /> Auto-Fill Recommended Settings
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowRecsDetails(!showRecsDetails)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '4px 8px',
                  }}
                >
                  {showRecsDetails ? 'Hide Details' : 'View Details'}
                  {showRecsDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
              </div>
            </div>

            {/* Expandable recommendations preview */}
            {showRecsDetails && recommendationsData.recommendations && (
              <div
                style={{
                  marginTop: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.18)',
                }}
              >
                {recommendationsData.recommendations.length === 0 ? (
                  <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.85 }}>
                    Asset already meets optimal thresholds. No critical issues detected.
                  </div>
                ) : (
                  recommendationsData.recommendations.map((rec) => {
                    const priorityColor = PRIORITY_COLORS[rec.priority] || '#00D9FF';
                    const priorityBg = PRIORITY_BG_COLORS[rec.priority] || 'rgba(0, 217, 255, 0.15)';
                    return (
                      <div
                        key={rec.id}
                        style={{
                          backgroundColor: '#16103C',
                          border: '1px solid rgba(255, 255, 255, 0.18)',
                          borderRadius: '8px',
                          padding: '10px 12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span
                              style={{
                                fontSize: '10px',
                                fontWeight: 800,
                                textTransform: 'uppercase',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                backgroundColor: priorityBg,
                                color: priorityColor,
                              }}
                            >
                              {rec.priority}
                            </span>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>
                              {rec.title}
                            </span>
                          </div>
                          <div style={{ fontSize: '11px', color: '#ffffff', opacity: 0.85 }}>
                            {rec.recommendation} &bull; Expected Benefit: <span style={{ color: '#22C55E' }}>{rec.expected_benefit}</span>
                          </div>
                        </div>

                        {rec.supported ? (
                          <button
                            type="button"
                            onClick={() => applySingleAction(rec)}
                            style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.15)',
                              border: '1px solid rgba(255, 255, 255, 0.3)',
                              color: '#ffffff',
                              padding: '5px 10px',
                              borderRadius: '6px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            Apply This
                          </button>
                        ) : (
                          <span style={{ fontSize: '11px', color: '#ffffff', opacity: 0.7, fontStyle: 'italic', whiteSpace: 'nowrap' }}>
                            Manual review
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}
        <div
          style={{
            backgroundColor: '#16103C',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: 'var(--radius-md)',
            padding: '16px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={16} color="#38bdf8" /> Geometry Optimization
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#ffffff', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={meshOpt}
                onChange={(e) => setMeshOpt(e.target.checked)}
                style={{ accentColor: '#ffffff', width: '16px', height: '16px' }}
              />
              <span>Mesh Weld & Vertex Dedup</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#ffffff', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={removeUnused}
                onChange={(e) => setRemoveUnused(e.target.checked)}
                style={{ accentColor: '#ffffff', width: '16px', height: '16px' }}
              />
              <span>Prune Unused Data & Nodes</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#ffffff', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={simplify}
                onChange={(e) => setSimplify(e.target.checked)}
                style={{ accentColor: '#ffffff', width: '16px', height: '16px' }}
              />
              <span>Polygon Simplification</span>
            </label>
          </div>

          {simplify && (
            <div style={{ marginTop: '14px', padding: '12px', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                <span style={{ color: '#ffffff' }}>Target Simplification Ratio:</span>
                <span style={{ color: '#38bdf8', fontWeight: 700 }}>{Math.round(simplifyRatio * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={simplifyRatio}
                onChange={(e) => setSimplifyRatio(e.target.value)}
                style={{ width: '100%', accentColor: '#ffffff' }}
              />
            </div>
          )}
        </div>

        {/* Section 2: Advanced Compression */}
        <div
          style={{
            backgroundColor: '#16103C',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: 'var(--radius-md)',
            padding: '16px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Archive size={16} color="#a855f7" /> High-Density Compression
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#ffffff', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={draco}
                onChange={(e) => handleDracoToggle(e.target.checked)}
                style={{ accentColor: '#ffffff', width: '16px', height: '16px' }}
              />
              <span>Google Draco Compression</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#ffffff', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={meshopt}
                onChange={(e) => handleMeshoptToggle(e.target.checked)}
                style={{ accentColor: '#ffffff', width: '16px', height: '16px' }}
              />
              <span>Meshopt Compression</span>
            </label>
          </div>
        </div>

        {/* Section 3: Texture Optimization */}
        <div
          style={{
            backgroundColor: '#16103C',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            borderRadius: 'var(--radius-md)',
            padding: '16px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ImageIcon size={16} color="#10b981" /> Texture Optimization
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#ffffff', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={textureResize}
                onChange={(e) => setTextureResize(e.target.checked)}
                style={{ accentColor: '#ffffff', width: '16px', height: '16px' }}
              />
              <span>Resize Texture Resolution</span>
            </label>

            {textureResize && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
                <span style={{ color: '#ffffff' }}>Max Dimension:</span>
                <select
                  value={maxTextureSize}
                  onChange={(e) => setMaxTextureSize(e.target.value)}
                  style={{
                    backgroundColor: '#16103C',
                    color: '#ffffff',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '4px 10px',
                    fontSize: '13px',
                  }}
                >
                  <option value="512">512 px</option>
                  <option value="1024">1024 px</option>
                  <option value="2048">2048 px</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Error Feedback */}
        {error && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(244, 63, 94, 0.12)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              color: '#fecdd3',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <AlertCircle size={18} color="#fb7185" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
          <button
            className="btn btn-primary"
            style={{ padding: '12px 28px', fontSize: '15px' }}
            disabled={optimizing || !asset}
            onClick={handleOptimize}
          >
            {optimizing ? (
              <>
                <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} /> Processing Real 3D Asset...
              </>
            ) : (
              <>
                <Zap size={18} /> Optimize Asset
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
