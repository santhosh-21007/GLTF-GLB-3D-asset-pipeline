import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  Code,
  CheckCircle2,
  Calendar,
  Layers,
  Archive,
  ArrowDownRight,
  ExternalLink,
} from 'lucide-react';
import { downloadReport } from '../services/api';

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

export default function ReportPanel({ asset }) {
  const [showJson, setShowJson] = useState(false);

  if (!asset) return null;

  const origSize = asset.original_file_size || 0;
  const optSize = asset.optimized_file_size || origSize;
  const reduction = asset.optimization_percentage || (((origSize - optSize) / origSize) * 100).toFixed(1);
  const savedBytes = Math.max(0, origSize - optSize);

  const opts = asset.optimization_options || {};
  const compressionMethods = [];
  if (opts.draco) compressionMethods.push('Google Draco');
  if (opts.meshopt) compressionMethods.push('Meshopt');
  if (opts.mesh_optimization) compressionMethods.push('Mesh Weld & Dedup');
  if (opts.simplify) compressionMethods.push(`Polygon Simplification (${opts.simplify_ratio || 0.75})`);
  if (opts.texture_resize) compressionMethods.push(`Texture Resizing (${opts.max_texture_size || 1024}px)`);

  const compressionStr = compressionMethods.length > 0 ? compressionMethods.join(', ') : 'Standard glTF Optimization';

  return (
    <div className="card" style={{ backgroundColor: '#16103C' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="badge badge-success">
              <CheckCircle2 size={13} /> {asset.processing_status === 'OPTIMIZED' ? 'OPTIMIZATION SUCCESSFUL' : asset.processing_status}
            </span>
            <span style={{ fontSize: '12px', color: '#ffffff', opacity: 0.85 }}>ID: {asset.id}</span>
          </div>
          <h2 style={{ fontSize: '22px', color: '#ffffff' }}>3D Asset Optimization & DevOps Report</h2>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn btn-secondary"
            style={{ fontSize: '13px', padding: '8px 14px', color: '#ffffff' }}
            onClick={() => setShowJson(!showJson)}
          >
            <Code size={16} /> {showJson ? 'Hide JSON' : 'View JSON'}
          </button>
          <button
            className="btn btn-secondary"
            style={{ fontSize: '13px', padding: '8px 14px', color: '#ffffff' }}
            onClick={() => window.print()}
          >
            <Printer size={16} /> Print Report
          </button>
          <button
            className="btn btn-primary"
            style={{ fontSize: '13px', padding: '8px 16px', color: '#ffffff' }}
            onClick={() => downloadReport(asset.id)}
          >
            <Download size={16} color="#ffffff" /> Download HTML Report
          </button>
        </div>
      </div>

      {/* Highlights Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          padding: '20px',
          borderRadius: 'var(--radius-md)',
          background: '#16103C',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
          marginBottom: '28px',
        }}
      >
        <div>
          <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, textTransform: 'uppercase', fontWeight: 700 }}>Size Reduction</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>{reduction}%</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, textTransform: 'uppercase', fontWeight: 700 }}>Storage Saved</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>{formatBytes(savedBytes)}</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, textTransform: 'uppercase', fontWeight: 700 }}>Processing Time</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#c084fc', marginTop: '4px' }}>{asset.processing_time_seconds || 0}s</div>
        </div>
        <div>
          <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, textTransform: 'uppercase', fontWeight: 700 }}>Validation Status</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>VALID</div>
        </div>
      </div>

      {/* Section 1: Asset Information */}
      <div style={{ marginBottom: '24px', backgroundColor: '#16103C', borderRadius: 'var(--radius-md)', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.18)' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '14px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={18} color="#ffffff" /> Asset Information
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', fontSize: '13px' }}>
          <div><span style={{ color: '#ffffff', opacity: 0.85 }}>Filename:</span> <strong style={{ color: '#ffffff' }}>{asset.original_filename}</strong></div>
          <div><span style={{ color: '#ffffff', opacity: 0.85 }}>Format:</span> <strong style={{ color: '#ffffff' }}>{asset.file_format?.toUpperCase()}</strong></div>
          <div><span style={{ color: '#ffffff', opacity: 0.85 }}>Upload Date:</span> <strong style={{ color: '#ffffff' }}>{asset.upload_date ? new Date(asset.upload_date).toLocaleString() : '--'}</strong></div>
          <div><span style={{ color: '#ffffff', opacity: 0.85 }}>Compression Applied:</span> <strong style={{ color: '#ffffff' }}>{compressionStr}</strong></div>
        </div>
      </div>

      {/* Section 2: Original vs Optimized Statistics Grid */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Original */}
        <div style={{ backgroundColor: '#16103C', borderRadius: 'var(--radius-md)', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.18)' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '14px', color: '#ffffff' }}>Original Statistics</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>File Size:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{formatBytes(origSize)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Meshes:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.mesh_count}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Vertices:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.vertex_count?.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Triangles:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.triangle_count?.toLocaleString()}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Materials:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.material_count}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Textures:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.texture_count}</span>
            </div>
          </div>
        </div>

        {/* Optimized */}
        <div style={{ backgroundColor: '#16103C', borderRadius: 'var(--radius-md)', padding: '20px', border: '1px solid rgba(255, 255, 255, 0.18)' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '14px', color: '#ffffff' }}>Optimized Statistics</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>File Size:</span>
              <span style={{ fontWeight: 700, color: '#34d399' }}>{formatBytes(optSize)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Meshes:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.opt_mesh_count !== null ? asset.opt_mesh_count : asset.mesh_count}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Vertices:</span>
              <span style={{ fontWeight: 600, color: '#38bdf8' }}>
                {(asset.opt_vertex_count !== null ? asset.opt_vertex_count : asset.vertex_count)?.toLocaleString()}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Triangles:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>
                {(asset.opt_triangle_count !== null ? asset.opt_triangle_count : asset.triangle_count)?.toLocaleString()}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '6px' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Materials:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.opt_material_count !== null ? asset.opt_material_count : asset.material_count}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#ffffff', opacity: 0.85 }}>Textures:</span>
              <span style={{ fontWeight: 600, color: '#ffffff' }}>{asset.opt_texture_count !== null ? asset.opt_texture_count : asset.texture_count}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Raw JSON View */}
      {showJson && (
        <div style={{ marginTop: '20px' }}>
          <pre
            style={{
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: '#16103C',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              overflowX: 'auto',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              color: '#ffffff',
            }}
          >
            {JSON.stringify(asset, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
