import React from 'react';
import { Activity, CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';

export default function HealthScore({ score = 100, status = 'Good', summary = '', metrics = {} }) {
  // Determine color and status configuration
  let color = '#22C55E';
  let bgColor = 'rgba(34, 197, 94, 0.12)';
  let borderColor = 'rgba(34, 197, 94, 0.35)';
  let StatusIcon = CheckCircle2;

  if (score < 60) {
    color = '#EF4444';
    bgColor = 'rgba(239, 68, 68, 0.12)';
    borderColor = 'rgba(239, 68, 68, 0.35)';
    StatusIcon = AlertOctagon;
  } else if (score < 80) {
    color = '#F59E0B';
    bgColor = 'rgba(245, 158, 11, 0.12)';
    borderColor = 'rgba(245, 158, 11, 0.35)';
    StatusIcon = AlertTriangle;
  }

  // Circular progress calculations
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px',
        padding: '20px 24px',
        backgroundColor: '#16103C',
        borderRadius: '14px',
        border: '1px solid rgba(255, 255, 255, 0.18)',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
      }}
    >
      {/* Left: Score Gauge and Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        <div style={{ position: 'relative', width: '92px', height: '92px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="92" height="92" viewBox="0 0 92 92" style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx="46"
              cy="46"
              r={radius}
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="7"
              fill="transparent"
            />
            <circle
              cx="46"
              cy="46"
              r={radius}
              stroke={color}
              strokeWidth="7"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)' }}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            <span style={{ fontSize: '22px', fontWeight: 800, color: '#ffffff', lineHeight: 1 }}>
              {score}
            </span>
            <span style={{ fontSize: '10px', color: '#ffffff', opacity: 0.85, fontWeight: 600 }}>
              /100
            </span>
          </div>
        </div>

        <div>
          <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#ffffff', fontWeight: 700, marginBottom: '4px' }}>
            Asset Health Score
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 10px',
                borderRadius: '20px',
                backgroundColor: bgColor,
                border: `1px solid ${borderColor}`,
                color: color,
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              <StatusIcon size={14} />
              {status}
            </span>
          </div>
          <p style={{ fontSize: '13px', color: '#ffffff', marginTop: '6px', maxWidth: '420px', lineHeight: 1.4 }}>
            {summary || (score >= 80 ? 'Your asset is mostly optimized.' : 'This asset requires optimization before web or VR deployment.')}
          </p>
        </div>
      </div>

      {/* Right: Quick Metric Snapshot Pills */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {metrics.file_size !== undefined && (
          <div style={{ padding: '8px 12px', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.18)', minWidth: '90px' }}>
            <div style={{ fontSize: '10px', color: '#ffffff', opacity: 0.85, textTransform: 'uppercase', fontWeight: 600 }}>File Size</div>
            <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: 700, marginTop: '2px' }}>
              {metrics.file_size_formatted || '0 B'}
            </div>
          </div>
        )}

        {metrics.triangle_count !== undefined && (
          <div style={{ padding: '8px 12px', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.18)', minWidth: '90px' }}>
            <div style={{ fontSize: '10px', color: '#ffffff', opacity: 0.85, textTransform: 'uppercase', fontWeight: 600 }}>Triangles</div>
            <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: 700, marginTop: '2px' }}>
              {metrics.triangle_count?.toLocaleString()}
            </div>
          </div>
        )}

        {metrics.is_compressed !== undefined && (
          <div style={{ padding: '8px 12px', backgroundColor: 'rgba(255, 255, 255, 0.08)', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.18)', minWidth: '90px' }}>
            <div style={{ fontSize: '10px', color: '#ffffff', opacity: 0.85, textTransform: 'uppercase', fontWeight: 600 }}>Compression</div>
            <div style={{ fontSize: '13px', color: metrics.is_compressed ? '#22C55E' : '#F59E0B', fontWeight: 700, marginTop: '2px' }}>
              {metrics.is_compressed ? 'Enabled' : 'Uncompressed'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
