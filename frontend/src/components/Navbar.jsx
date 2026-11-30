import React from 'react';
import logoImg from '../assets/logo.png';
import {
  Box,
  LayoutDashboard,
  Layers,
  UploadCloud,
  GitBranch,
  FileText,
  LogOut,
  User,
  ShieldCheck,
  CheckCircle2,
  Cpu
} from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, currentUser, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'assets', label: 'Asset Library', icon: Layers },
    { id: 'upload', label: 'Upload Asset', icon: UploadCloud },
    { id: 'pipeline', label: 'DevOps Pipeline', icon: GitBranch },
    { id: 'reports', label: 'Optimization Reports', icon: FileText },
  ];

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 32px',
        backgroundColor: 'rgba(10, 15, 28, 0.85)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid #263449',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        width: '100%',
      }}
    >
      {/* Brand */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer', flexShrink: 0 }}
        onClick={() => setActiveTab('dashboard')}
      >
        <img
          src={logoImg}
          alt="GLTF GLB 3D Asset Pipeline Optimizer logo"
          style={{
            width: '44px',
            height: '44px',
            objectFit: 'contain',
            borderRadius: '8px',
            boxShadow: '0 0 16px rgba(0, 217, 255, 0.35)',
            transition: 'transform 200ms ease, filter 200ms ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.03)';
            e.currentTarget.style.filter = 'drop-shadow(0 0 8px rgba(0, 217, 255, 0.55))';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.filter = 'none';
          }}
        />
        <div>
          <div
            style={{
              fontSize: '16px',
              fontWeight: 800,
              color: '#F8FAFC',
              letterSpacing: '-0.02em',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            GLTF/GLB Optimizer
            <span
              style={{
                fontSize: '10px',
                padding: '2px 8px',
                borderRadius: '9999px',
                background: 'rgba(0, 217, 255, 0.12)',
                color: '#00D9FF',
                border: '1px solid rgba(0, 217, 255, 0.35)',
                fontWeight: 700,
                letterSpacing: '0.04em',
              }}
            >
              DevOps Pipeline
            </span>
          </div>
          <div style={{ fontSize: '11px', color: '#94A3B8', fontWeight: 500 }}>
            3D Asset Pipeline &amp; DevOps Optimizer
          </div>
        </div>
      </div>

      {/* Top Center Nav: All primary role menus in top of the page */}
      <nav
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: '#16103C',
          padding: '4px 6px',
          borderRadius: '12px',
          border: '1px solid rgba(255, 255, 255, 0.18)',
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                background: isActive
                  ? 'linear-gradient(135deg, #0ea5e9, #6366f1)'
                  : 'transparent',
                color: '#ffffff',
                fontWeight: isActive ? 700 : 500,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                boxShadow: isActive ? '0 2px 10px rgba(14, 165, 233, 0.35)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.12)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.backgroundColor = 'transparent';
                }
              }}
            >
              <Icon size={15} color="#ffffff" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right Controls: Engine Status, User Profile & Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
        {/* CI/CD Ready Status Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 10px',
            borderRadius: '16px',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#34d399',
            fontSize: '11px',
            fontWeight: 600,
          }}
          title="Python 3.14 + glTF-Transform 4.4 + Google Draco Automated Engine Active"
        >
          <CheckCircle2 size={13} />
          <span>CI/CD Active</span>
        </div>

        {currentUser ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '4px 12px 4px 6px',
              borderRadius: '24px',
              backgroundColor: '#16103C',
              border: '1px solid rgba(255, 255, 255, 0.18)',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #0ea5e9, #8b5cf6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '12px',
                color: '#fff',
                boxShadow: '0 0 10px rgba(14, 165, 233, 0.4)',
              }}
            >
              {currentUser.avatar || '3D'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: '1.2' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>
                {currentUser.name}
              </span>
              <span style={{ fontSize: '11px', color: '#ffffff', opacity: 0.85, fontWeight: 500 }}>
                {currentUser.role}
              </span>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                title="Return to Welcome Screen"
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  marginLeft: '4px',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '20px',
              backgroundColor: '#16103C',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            <User size={14} color="#38bdf8" />
            <span>Pipeline Operator</span>
          </div>
        )}
      </div>
    </header>
  );
}
