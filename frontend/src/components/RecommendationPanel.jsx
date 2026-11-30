import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Sliders,
  Zap,
  CheckCheck,
  Smartphone,
  Glasses,
  Globe,
  Gauge
} from 'lucide-react';
import HealthScore from './HealthScore';
import RecommendationCard from './RecommendationCard';
import {
  fetchAssetRecommendations,
  OPTIMIZATION_PRESETS
} from '../services/recommendationService';

export default function RecommendationPanel({
  asset,
  onApplyPreset,
  onApplySingleAction,
  onTriggerAnalyze,
  compact = false
}) {
  const [selectedPreset, setSelectedPreset] = useState('Web');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dismissedIds, setDismissedIds] = useState(new Set());
  const [appliedIds, setAppliedIds] = useState(new Set());

  const isAnalyzed = asset && (
    asset.analysis_details ||
    ['ANALYZED', 'OPTIMIZING', 'OPTIMIZED'].includes(asset.processing_status)
  );

  const loadRecommendations = async (presetToFetch = selectedPreset) => {
    if (!asset || !asset.id || !isAnalyzed) return;

    setLoading(true);
    setError(null);
    try {
      const result = await fetchAssetRecommendations(asset.id, presetToFetch);
      setData(result);
      if (result.selected_preset) {
        setSelectedPreset(result.selected_preset);
      }
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Unable to generate recommendations. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (asset && asset.id && isAnalyzed) {
      loadRecommendations(selectedPreset);
    }
  }, [asset?.id, asset?.processing_status, selectedPreset]);

  const handlePresetChange = (preset) => {
    setSelectedPreset(preset);
    loadRecommendations(preset);
    if (onApplyPreset) {
      onApplyPreset(preset);
    }
  };

  const handleApplyAction = (rec) => {
    setAppliedIds((prev) => new Set([...prev, rec.id]));
    if (onApplySingleAction) {
      onApplySingleAction(rec);
    }
  };

  const handleDismiss = (recId) => {
    setDismissedIds((prev) => new Set([...prev, recId]));
  };

  const handleApplyAllRecommended = () => {
    if (!data?.recommendations) return;
    const supportedRecs = data.recommendations.filter((r) => r.supported);
    supportedRecs.forEach((r) => {
      setAppliedIds((prev) => new Set([...prev, r.id]));
    });
    if (onApplyPreset) {
      onApplyPreset(data.recommended_preset || selectedPreset, supportedRecs);
    }
  };

  // State 1: Asset not analyzed
  if (!isAnalyzed) {
    return (
      <div
        style={{
          backgroundColor: '#16103C',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          padding: '32px 24px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '14px',
          color: '#ffffff',
        }}
      >
        <Sparkles size={36} color="#ffffff" style={{ opacity: 0.9 }} />
        <h3 style={{ fontSize: '18px', color: '#ffffff', fontWeight: 700 }}>
          Smart Optimization Recommendation
        </h3>
        <p style={{ color: '#ffffff', opacity: 0.85, fontSize: '14px', maxWidth: '460px' }}>
          Analyze the asset to receive smart optimization recommendations.
        </p>
        {onTriggerAnalyze && (
          <button
            className="btn btn-primary"
            onClick={onTriggerAnalyze}
            style={{ padding: '10px 20px', fontSize: '13px', marginTop: '4px', color: '#ffffff' }}
          >
            <Zap size={15} color="#ffffff" /> Analyze Asset Now
          </button>
        )}
      </div>
    );
  }

  const recommendations = (data?.recommendations || []).filter(
    (r) => !dismissedIds.has(r.id)
  );

  return (
    <div
      style={{
        backgroundColor: '#16103C',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.18)',
        padding: compact ? '18px' : '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        color: '#ffffff',
      }}
    >
      {/* Header: Title and Presets */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <h3
            style={{
              fontSize: '18px',
              fontWeight: 800,
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              letterSpacing: '-0.01em',
            }}
          >
            <Sparkles size={20} color="#ffffff" />
            Smart Optimization Recommendation
          </h3>
          <p style={{ fontSize: '13px', color: '#ffffff', opacity: 0.85, marginTop: '2px' }}>
            Algorithmic bottleneck analysis and actionable remediation guidance
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => loadRecommendations(selectedPreset)}
            disabled={loading}
            title="Refresh recommendations"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#ffffff')}
          >
            <RefreshCw size={13} className={loading ? 'spin' : ''} />
            <span>Re-evaluate</span>
          </button>
        </div>
      </div>

      {/* Preset Selector */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 12px',
          backgroundColor: '#16103C',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff', marginRight: '6px', textTransform: 'uppercase' }}>
          Target Preset:
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {OPTIMIZATION_PRESETS.map((preset) => {
            const isSelected = selectedPreset === preset;
            return (
              <button
                key={preset}
                onClick={() => handlePresetChange(preset)}
                style={{
                  padding: '5px 12px',
                  borderRadius: '6px',
                  border: `1px solid ${isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.18)'}`,
                  backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : '#16103C',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: isSelected ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      {/* Health Score Gauge */}
      {data && (
        <HealthScore
          score={data.health_score}
          status={data.health_status}
          summary={data.summary}
          metrics={data.metrics || {}}
        />
      )}

      {/* Loading State */}
      {loading && (
        <div
          style={{
            padding: '36px',
            textAlign: 'center',
            color: '#ffffff',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <RefreshCw size={18} className="spin" color="#ffffff" />
          <span>Analyzing asset and generating recommendations...</span>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          style={{
            padding: '16px 20px',
            borderRadius: '10px',
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#EF4444',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={18} />
            <span>{error || 'Unable to generate recommendations. Please try again.'}</span>
          </div>
          <button
            onClick={() => loadRecommendations(selectedPreset)}
            style={{
              background: 'none',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#ffffff',
              padding: '4px 10px',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State: No problems detected */}
      {!loading && !error && data && recommendations.length === 0 && (
        <div
          style={{
            padding: '32px 20px',
            textAlign: 'center',
            backgroundColor: '#16103C',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
            color: '#ffffff',
          }}
        >
          <CheckCircle2 size={32} color="#22C55E" />
          <h4 style={{ fontSize: '16px', color: '#ffffff', fontWeight: 700 }}>
            Excellent. No major optimization issues were detected.
          </h4>
          <p style={{ color: '#ffffff', opacity: 0.85, fontSize: '13px', maxWidth: '420px' }}>
            Your 3D asset is already conforming to recommended topology and compression thresholds for the {selectedPreset} preset.
          </p>
        </div>
      )}

      {/* List of Recommendations */}
      {!loading && !error && recommendations.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Quick apply all button header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff' }}>
              Detected Optimization Opportunities ({recommendations.length}):
            </div>

            <button
              className="btn btn-primary"
              onClick={handleApplyAllRecommended}
              style={{
                padding: '6px 14px',
                fontSize: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Zap size={14} />
              <span>Apply Recommended Optimizations</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recommendations.map((rec) => (
              <RecommendationCard
                key={rec.id}
                recommendation={rec}
                onApply={handleApplyAction}
                onDismiss={handleDismiss}
                isApplied={appliedIds.has(rec.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
