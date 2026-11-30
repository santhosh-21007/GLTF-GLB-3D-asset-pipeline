import React from 'react';
import logoImg from '../assets/logo.png';
import {
  Box,
  Zap,
  ShieldCheck,
  Cpu,
  ArrowRight,
  Sparkles,
  GitBranch,
  Layers,
  CheckCircle2,
} from 'lucide-react';

export default function Home({ onGetStarted }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '48px', padding: '20px 0' }}>
      {/* Hero Section */}
      <div style={{ textAlign: 'center', maxWidth: '850px', margin: '0 auto', padding: '30px 0 20px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
          <img
            src={logoImg}
            alt="GLTF GLB 3D Asset Pipeline Optimizer logo"
            style={{
              width: '72px',
              height: '72px',
              objectFit: 'contain',
              borderRadius: '16px',
              boxShadow: '0 0 32px rgba(0, 217, 255, 0.45)',
              transition: 'transform 200ms ease, filter 200ms ease',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.04)';
              e.currentTarget.style.filter = 'drop-shadow(0 0 14px rgba(0, 217, 255, 0.65))';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.filter = 'none';
            }}
          />
        </div>
        <div
          className="badge badge-info"
          style={{ marginBottom: '16px', padding: '6px 16px', fontSize: '13px' }}
        >
          Automated 3D Asset Pipeline &amp; DevOps Optimizer
        </div>

        <h1
          style={{
            fontSize: '44px',
            lineHeight: '1.2',
            fontWeight: 800,
            marginBottom: '20px',
            background: 'linear-gradient(135deg, #ffffff 30%, #38bdf8 70%, #a855f7 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.03em',
          }}
        >
          Compress, Validate &amp; Deploy 3D Assets at Lightning Speed
        </h1>

        <p style={{ fontSize: '17px', color: '#ffffff', opacity: 0.9, lineHeight: '1.7', marginBottom: '32px' }}>
          An end-to-end web engineering platform designed for VR, AR, Web 3D, and Gaming teams. Inspect glTF/GLB models, apply Draco geometry compression, weld duplicate vertices, eliminate redundant nodes, and prepare optimized assets for automated deployment.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            style={{ padding: '14px 32px', fontSize: '16px', color: '#ffffff' }}
            onClick={() => onGetStarted('upload')}
          >
            <Zap size={18} color="#ffffff" /> Upload 3D Asset
          </button>
          <button
            className="btn btn-secondary"
            style={{ padding: '14px 28px', fontSize: '16px', color: '#ffffff' }}
            onClick={() => onGetStarted('dashboard')}
          >
            Open DevOps Dashboard <ArrowRight size={18} color="#ffffff" />
          </button>
        </div>
      </div>

      {/* Target Applications Grid */}
      <div>
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <h2 style={{ fontSize: '22px', color: '#ffffff' }}>Engineered for Next-Generation 3D Ecosystems</h2>
          <p style={{ color: '#ffffff', opacity: 0.85, fontSize: '14px', marginTop: '6px' }}>
            Reducing polygon count and network payload while preserving pristine visual quality
          </p>
        </div>

        <div className="grid-3">
          {[
            { title: 'VR & Immersive Apps', desc: 'Maintain constant 90+ FPS by optimizing draw calls, vertex density, and cache locality.' },
            { title: 'Web 3D & E-Commerce', desc: 'Slash load times by up to 90% for web interactive product showcases and Three.js experiences.' },
            { title: 'Mobile AR Applications', desc: 'Reduce memory footprint and prevent mobile thermal throttling with compact Draco GLB assets.' },
            { title: 'Metaverse & Virtual Worlds', desc: 'Stream large-scale architectural and character assets without network bottlenecks.' },
            { title: 'Gaming & Simulation', desc: 'Automate mesh optimization and LOD preparation directly within CI/CD pipelines.' },
            { title: 'Digital Twins & BIM', desc: 'Clean complex CAD/BIM exports by deduplicating accessors and removing empty nodes.' },
          ].map((app, idx) => (
            <div key={idx} className="card" style={{ padding: '24px', backgroundColor: '#16103C' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', backgroundColor: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff', marginBottom: '14px' }}>
                <Box size={20} />
              </div>
              <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#ffffff' }}>{app.title}</h3>
              <p style={{ fontSize: '13px', color: '#ffffff', opacity: 0.9, lineHeight: '1.6' }}>{app.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Pipeline Feature Overview */}
      <div className="card" style={{ padding: '36px', backgroundColor: '#16103C' }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '24px', color: '#ffffff' }}>The 8-Stage DevOps Optimization Pipeline</h2>
          <p style={{ color: '#ffffff', opacity: 0.85, fontSize: '14px', marginTop: '4px' }}>
            Automated quality assurance and continuous optimization workflow
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
          {[
            { step: '1. Ingest', label: 'Streaming GLB/GLTF Upload' },
            { step: '2. Validate', label: 'Specification & Reference Checks' },
            { step: '3. Analyze', label: 'Vertex, Triangle & Material Audit' },
            { step: '4. Optimize', label: 'Mesh Weld, Dedup & Prune' },
            { step: '5. Compress', label: 'Draco & Meshopt Compression' },
            { step: '6. Test', label: 'Integrity Verification' },
            { step: '7. Package', label: 'Production Artifact Bundle' },
            { step: '8. Deploy', label: 'Target CDN & App Deployment' },
          ].map((st, i) => (
            <div key={i} style={{ padding: '16px', borderRadius: 'var(--radius-md)', backgroundColor: '#16103C', border: '1px solid rgba(255, 255, 255, 0.18)' }}>
              <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>{st.step}</div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: '#ffffff', marginTop: '4px' }}>{st.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
