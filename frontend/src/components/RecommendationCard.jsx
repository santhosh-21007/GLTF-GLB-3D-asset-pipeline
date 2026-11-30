import React from 'react';
import {
  AlertTriangle,
  AlertOctagon,
  Info,
  CheckCircle2,
  ArrowRight,
  Layers,
  Archive,
  Image as ImageIcon,
  Trash2,
  Sliders,
  Sparkles,
  ExternalLink,
  X
} from 'lucide-react';
import {
  PRIORITY_COLORS,
  PRIORITY_BG_COLORS,
  PRIORITY_BORDER_COLORS
} from '../services/recommendationService';

export default function RecommendationCard({
  recommendation,
  onApply,
  onDismiss,
  isApplied = false
}) {
  if (!recommendation) return null;

  const {
    id,
    category,
    priority = 'medium',
    title,
    description,
    recommendation: actionText,
    expected_benefit,
    action,
    supported = true,
  } = recommendation;

  const color = isApplied ? PRIORITY_COLORS.completed : (PRIORITY_COLORS[priority] || '#F59E0B');
  const bgColor = isApplied ? PRIORITY_BG_COLORS.completed : (PRIORITY_BG_COLORS[priority] || 'rgba(245, 158, 11, 0.15)');
  const borderColor = isApplied ? PRIORITY_BORDER_COLORS.completed : (PRIORITY_BORDER_COLORS[priority] || 'rgba(245, 158, 11, 0.4)');

  // Category Icon
  let CategoryIcon = Sliders;
  if (category === 'geometry') CategoryIcon = Layers;
  else if (category === 'compression') CategoryIcon = Archive;
  else if (category === 'texture') CategoryIcon = ImageIcon;
  else if (category === 'cleanup') CategoryIcon = Trash2;
  else if (category === 'material') CategoryIcon = Sparkles;

  // Format Action Button Label
  const getActionLabel = (actionKey) => {
    switch (actionKey) {
      case 'geometry_optimization':
        return 'Apply Geometry Optimization';
      case 'compression':
        return 'Apply Compression';
      case 'texture_optimization':
        return 'Apply Texture Optimization';
      case 'remove_unused_resources':
        return 'Apply Resource Cleanup';
      case 'format_export':
        return 'Apply GLB Packaging';
      default:
        return 'Apply Recommended Fix';
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#16103C',
        borderRadius: '12px',
        border: `1px solid ${isApplied ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.18)'}`,
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        position: 'relative',
        transition: 'all 0.2s ease',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
      }}
    >
      {/* Header: Priority Badge & Title & Dismiss */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '3px 9px',
              borderRadius: '6px',
              backgroundColor: bgColor,
              border: `1px solid ${borderColor}`,
              color: color,
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            {isApplied ? (
              <>
                <CheckCircle2 size={12} /> Applied
              </>
            ) : (
              <>
                {priority === 'high' && <AlertOctagon size={12} />}
                {priority === 'medium' && <AlertTriangle size={12} />}
                {priority === 'low' && <Info size={12} />}
                {priority} Priority
              </>
            )}
          </span>

          <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CategoryIcon size={16} color="#ffffff" />
            {title}
          </h4>
        </div>

        {onDismiss && (
          <button
            onClick={() => onDismiss(id)}
            title="Dismiss recommendation"
            style={{
              background: 'none',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '4px',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              transition: 'color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#ffffff')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#ffffff')}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Problem Description */}
      <p style={{ fontSize: '13px', color: '#ffffff', lineHeight: '1.5' }}>
        {description}
      </p>

      {/* Recommendation and Expected Benefit Box */}
      <div
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '8px',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          fontSize: '13px',
        }}
      >
        <div>
          <span style={{ fontWeight: 700, color: '#ffffff', marginRight: '6px' }}>
            Recommendation:
          </span>
          <span style={{ color: '#ffffff' }}>{actionText}</span>
        </div>

        {expected_benefit && (
          <div>
            <span style={{ fontWeight: 700, color: '#34d399', marginRight: '6px' }}>
              Expected Benefit:
            </span>
            <span style={{ color: '#ffffff', opacity: 0.9 }}>{expected_benefit}</span>
          </div>
        )}
      </div>

      {/* Footer: Action Button or Manual Review Notice */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ fontSize: '11px', color: '#ffffff' }}>
          {supported ? (
            <span style={{ color: '#ffffff' }}>Automated optimization ready</span>
          ) : (
            <span style={{ color: '#fbbf24' }}>Manual review recommended (Recommendation only)</span>
          )}
        </div>

        <div>
          {supported ? (
            <button
              className="btn btn-primary"
              style={{
                padding: '7px 16px',
                fontSize: '12px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: isApplied ? '#22C55E' : undefined,
                boxShadow: isApplied ? '0 2px 10px rgba(34, 197, 94, 0.4)' : undefined,
                color: '#ffffff',
              }}
              onClick={() => onApply && onApply(recommendation)}
            >
              {isApplied ? (
                <>
                  <CheckCircle2 size={14} color="#ffffff" /> Applied to Preset
                </>
              ) : (
                <>
                  <span>{getActionLabel(action)}</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          ) : (
            <div
              style={{
                fontSize: '12px',
                color: '#ffffff',
                padding: '6px 12px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>Manual review recommended</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
