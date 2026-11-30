import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'cyan' }) {
  const colorStyles = {
    cyan: {
      border: 'rgba(56, 189, 248, 0.25)',
      bg: 'rgba(56, 189, 248, 0.08)',
      text: '#38bdf8',
      glow: '0 0 25px rgba(56, 189, 248, 0.15)',
    },
    purple: {
      border: 'rgba(168, 85, 247, 0.25)',
      bg: 'rgba(168, 85, 247, 0.08)',
      text: '#c084fc',
      glow: '0 0 25px rgba(168, 85, 247, 0.15)',
    },
    emerald: {
      border: 'rgba(16, 185, 129, 0.25)',
      bg: 'rgba(16, 185, 129, 0.08)',
      text: '#34d399',
      glow: '0 0 25px rgba(16, 185, 129, 0.15)',
    },
    amber: {
      border: 'rgba(245, 158, 11, 0.25)',
      bg: 'rgba(245, 158, 11, 0.08)',
      text: '#fbbf24',
      glow: '0 0 25px rgba(245, 158, 11, 0.15)',
    },
  };

  const style = colorStyles[color] || colorStyles.cyan;

  return (
    <div
      className="card"
      style={{
        position: 'relative',
        overflow: 'hidden',
        border: `1px solid ${style.border}`,
        boxShadow: style.glow,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {title}
          </span>
          <div style={{ fontSize: '28px', fontWeight: 800, marginTop: '8px', color: '#fff', letterSpacing: '-0.02em' }}>
            {value}
          </div>
        </div>
        {Icon && (
          <div
            style={{
              padding: '12px',
              borderRadius: '12px',
              backgroundColor: style.bg,
              color: style.text,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon size={22} />
          </div>
        )}
      </div>

      {(subtitle || trend) && (
        <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
          {trend && (
            <span style={{ color: style.text, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
              {trend}
            </span>
          )}
          {subtitle && <span style={{ color: '#ffffff', opacity: 0.85 }}>{subtitle}</span>}
        </div>
      )}
    </div>
  );
}
