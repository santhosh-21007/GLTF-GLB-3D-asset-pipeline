import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  ArrowDown,
  GitCommit,
  Layers,
  Sparkles,
  Archive,
  Rocket,
  ShieldAlert
} from 'lucide-react';

const STAGE_CONFIG = [
  { key: 'source', label: 'Source', desc: 'Asset Ingested & Verified', icon: GitCommit },
  { key: 'validate', label: 'Validate', desc: 'Spec & Reference Validation', icon: ShieldAlert },
  { key: 'analyze', label: 'Analyze', desc: 'Geometry & Property Extraction', icon: Layers },
  { key: 'optimize', label: 'Optimize', desc: 'Mesh Weld, Dedup & Prune', icon: Sparkles },
  { key: 'compress', label: 'Compress', desc: 'Draco / Meshopt Compression', icon: Archive },
  { key: 'test', label: 'Test', desc: 'Integrity & Render Verification', icon: CheckCircle2 },
  { key: 'package', label: 'Package', desc: 'GLB Production Bundle', icon: Archive },
  { key: 'deploy', label: 'Deploy', desc: 'VR / AR / Web Ready', icon: Rocket },
];

export default function ProcessingStatus({ stages = {}, isFullPipeline = false }) {
  const getStatusBadge = (status) => {
    switch (status) {
      case 'SUCCESS':
        return {
          icon: <CheckCircle2 size={16} color="#34d399" />,
          color: '#34d399',
          bg: 'rgba(16, 185, 129, 0.15)',
          border: 'rgba(16, 185, 129, 0.3)',
          text: 'Passed',
        };
      case 'READY':
        return {
          icon: <Rocket size={16} color="#38bdf8" />,
          color: '#38bdf8',
          bg: 'rgba(56, 189, 248, 0.15)',
          border: 'rgba(56, 189, 248, 0.3)',
          text: 'Ready',
        };
      case 'IN_PROGRESS':
        return {
          icon: <Loader2 size={16} color="#38bdf8" className="spin" style={{ animation: 'spin 1s linear infinite' }} />,
          color: '#38bdf8',
          bg: 'rgba(56, 189, 248, 0.15)',
          border: 'rgba(56, 189, 248, 0.4)',
          text: 'Running',
        };
      case 'FAILED':
        return {
          icon: <AlertCircle size={16} color="#fb7185" />,
          color: '#fb7185',
          bg: 'rgba(244, 63, 94, 0.15)',
          border: 'rgba(244, 63, 94, 0.3)',
          text: 'Failed',
        };
      case 'WARNING':
        return {
          icon: <AlertCircle size={16} color="#fbbf24" />,
          color: '#fbbf24',
          bg: 'rgba(245, 158, 11, 0.15)',
          border: 'rgba(245, 158, 11, 0.3)',
          text: 'Warning',
        };
      default:
        return {
          icon: <Clock size={16} color="#64748b" />,
          color: '#64748b',
          bg: 'rgba(100, 116, 139, 0.1)',
          border: 'rgba(100, 116, 139, 0.2)',
          text: 'Pending',
        };
    }
  };

  const formatTimestamp = (ts) => {
    if (!ts) return '--';
    try {
      const date = new Date(ts);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return ts;
    }
  };

  return (
    <div className="card" style={{ padding: isFullPipeline ? '32px' : '20px', backgroundColor: '#16103C' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <h3 style={{ fontSize: isFullPipeline ? '20px' : '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff' }}>
            DevOps 3D Pipeline Flow
          </h3>
          <p style={{ fontSize: '13px', color: '#ffffff', opacity: 0.85, marginTop: '4px' }}>
            Automated stage-by-stage ingestion, validation, optimization, and packaging execution
          </p>
        </div>
        <div className="badge badge-info">CI/CD Standard</div>
      </div>

      {/* Pipeline Diagram Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isFullPipeline ? 'repeat(auto-fit, minmax(240px, 1fr))' : '1fr',
          gap: '16px',
        }}
      >
        {STAGE_CONFIG.map((step, idx) => {
          const stepData = stages[step.key] || { status: 'PENDING' };
          const badge = getStatusBadge(stepData.status);
          const StepIcon = step.icon;

          return (
            <div
              key={step.key}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '14px',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#16103C',
                border: `1px solid ${badge.border}`,
                transition: 'all 0.2s ease',
              }}
            >
              {/* Stage Icon */}
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  backgroundColor: badge.bg,
                  border: `1px solid ${badge.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <StepIcon size={20} color={badge.color} />
              </div>

              {/* Stage Details */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '14px', color: '#ffffff' }}>
                    {idx + 1}. {step.label}
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: badge.color,
                      backgroundColor: badge.bg,
                      padding: '2px 8px',
                      borderRadius: '12px',
                    }}
                  >
                    {badge.text}
                  </span>
                </div>

                <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.85, marginTop: '2px' }}>
                  {step.desc}
                </div>

                {/* Message or Details */}
                {stepData.message && (
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#ffffff',
                      opacity: 0.9,
                      marginTop: '6px',
                      fontFamily: 'var(--font-mono)',
                      wordBreak: 'break-word',
                    }}
                  >
                    &gt; {stepData.message}
                  </div>
                )}

                {/* Timestamps */}
                <div
                  style={{
                    display: 'flex',
                    gap: '12px',
                    fontSize: '11px',
                    color: '#ffffff',
                    opacity: 0.85,
                    marginTop: '8px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    paddingTop: '6px',
                  }}
                >
                  <span>Start: {formatTimestamp(stepData.start_time)}</span>
                  <span>End: {formatTimestamp(stepData.end_time)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
