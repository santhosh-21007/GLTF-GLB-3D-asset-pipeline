import React from 'react';
import logoImg from '../assets/logo.png';
import {
  LayoutDashboard,
  UploadCloud,
  Layers,
  FileText,
  GitBranch,
  Settings,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, currentUser }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Asset', icon: UploadCloud },
    { id: 'assets', label: 'Asset Library', icon: Layers },
    { id: 'reports', label: 'Optimization Reports', icon: FileText },
    { id: 'pipeline', label: 'DevOps Pipeline', icon: GitBranch },
  ];

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: '#111827',
        borderRight: '1px solid #263449',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px 16px',
        flexShrink: 0,
      }}
    >
      <div>
        {/* Brand Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '4px 8px 18px 8px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: '16px',
            cursor: 'pointer',
          }}
          onClick={() => setActiveTab('dashboard')}
        >
          <img
            src={logoImg}
            alt="GLTF GLB 3D Asset Pipeline Optimizer logo"
            style={{
              width: '42px',
              height: '42px',
              objectFit: 'contain',
              borderRadius: '8px',
              boxShadow: '0 0 14px rgba(0, 217, 255, 0.3)',
              transition: 'transform 200ms ease, filter 200ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.03)';
              e.currentTarget.style.filter = 'drop-shadow(0 0 8px rgba(0, 217, 255, 0.5))';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.filter = 'none';
            }}
          />
          <div>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#F8FAFC', letterSpacing: '-0.01em', lineHeight: '1.2' }}>
              GLTF/GLB
            </div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#00D9FF', letterSpacing: '0.04em' }}>
              Optimizer
            </div>
          </div>
        </div>
        {/* Section title */}
        <div
          style={{
            fontSize: '11px',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#ffffff',
            opacity: 0.9,
            fontWeight: 700,
            padding: '0 12px 12px 12px',
          }}
        >
          Menu
        </div>

        {/* Navigation items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  backgroundColor: isActive ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
                  color: '#ffffff',
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '14px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.18s ease',
                  borderLeft: isActive ? '3px solid #ffffff' : '3px solid transparent',
                }}
              >
                <Icon size={18} color="#ffffff" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Engine Status Card */}
      <div
        className="card"
        style={{
          padding: '16px',
          background: '#16103C',
          border: '1px solid rgba(255, 255, 255, 0.18)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <Cpu size={16} color="#ffffff" />
          <span style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff' }}>
            Pipeline Engine
          </span>
        </div>
        <div style={{ fontSize: '11px', color: '#ffffff', opacity: 0.85, lineHeight: '1.6' }}>
          <div>&bull; glTF-Transform 4.4</div>
          <div>&bull; Google Draco 1.5</div>
          <div>&bull; Meshopt Ready</div>
          <div>&bull; Python 3.14 + FastAPI</div>
        </div>
        <div
          style={{
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px solid rgba(255, 255, 255, 0.18)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            color: '#34d399',
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={13} color="#34d399" /> Automated CI/CD Ready
        </div>
      </div>
    </aside>
  );
}
