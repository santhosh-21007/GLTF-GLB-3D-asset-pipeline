import React, { useState } from 'react';
import {
  TrendingDown,
  Download,
  Clock,
  HardDrive,
  FileCheck2,
  Box,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { downloadAsset } from '../services/api';
import ModelViewer from './ModelViewer';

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

export default function ComparisonPanel({ asset }) {
  const [activeViewer, setActiveViewer] = useState('optimized'); // 'original', 'optimized', 'sideBySide'

  if (!asset || asset.processing_status !== 'OPTIMIZED') {
    return null;
  }

  const origSize = asset.original_file_size || 0;
  const optSize = asset.optimized_file_size || origSize;
  const sizeDiff = Math.max(0, origSize - optSize);
  const reductionPercent = asset.optimization_percentage || (((origSize - optSize) / origSize) * 100).toFixed(1);

  const origVerts = asset.vertex_count || 0;
  const optVerts = asset.opt_vertex_count !== null ? asset.opt_vertex_count : origVerts;
  const vertReduction = origVerts > 0 ? (((origVerts - optVerts) / origVerts) * 100).toFixed(1) : 0;

  const origTris = asset.triangle_count || 0;
  const optTris = asset.opt_triangle_count !== null ? asset.opt_triangle_count : origTris;

  const origMeshes = asset.mesh_count || 0;
  const optMeshes = asset.opt_mesh_count !== null ? asset.opt_mesh_count : origMeshes;

  const origTextures = asset.texture_count || 0;
  const optTextures = asset.opt_texture_count !== null ? asset.opt_texture_count : origTextures;

  const origMaterials = asset.material_count || 0;
  const optMaterials = asset.opt_material_count !== null ? asset.opt_material_count : origMaterials;

  const originalModelUrl = `/api/assets/${asset.id}/file?version=original`;
  const optimizedModelUrl = `/api/assets/${asset.id}/file?version=optimized`;

  return (
    <div className="card" style={{ backgroundColor: '#16103C' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-success">Optimization Complete</span>
            <span style={{ fontSize: '13px', color: '#ffffff', opacity: 0.85 }}>Formula: ((Original - Opt) / Original) &times; 100</span>
          </div>
          <h2 style={{ fontSize: '22px', marginTop: '6px', color: '#ffffff' }}>Original vs Optimized Comparison</h2>
        </div>

        <button
          className="btn btn-success"
          style={{ padding: '10px 20px', color: '#ffffff' }}
          onClick={() => downloadAsset(asset.id, 'optimized')}
        >
          <Download size={18} color="#ffffff" /> Download Optimized GLB
        </button>
      </div>

      {/* KPI Highlight Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div
          style={{
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            background: '#16103C',
            border: '1px solid rgba(255, 255, 255, 0.18)',
          }}
        >
          <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, textTransform: 'uppercase', fontWeight: 700 }}>
            Size Reduction
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
            {reductionPercent}%
          </div>
          <div style={{ fontSize: '11px', color: '#ffffff', opacity: 0.85, marginTop: '2px' }}>
            Saved {formatBytes(sizeDiff)} bandwidth
          </div>
        </div>

        <div
          style={{
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            background: '#16103C',
            border: '1px solid rgba(255, 255, 255, 0.18)',
          }}
        >
          <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, textTransform: 'uppercase', fontWeight: 700 }}>
            Optimized Size
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
            {formatBytes(optSize)}
          </div>
          <div style={{ fontSize: '11px', color: '#ffffff', opacity: 0.85, marginTop: '2px' }}>
            Original: {formatBytes(origSize)}
          </div>
        </div>

        <div
          style={{
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            background: '#16103C',
            border: '1px solid rgba(255, 255, 255, 0.18)',
          }}
        >
          <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, textTransform: 'uppercase', fontWeight: 700 }}>
            Vertex Reduction
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#38bdf8', marginTop: '4px' }}>
            {vertReduction}%
          </div>
          <div style={{ fontSize: '11px', color: '#ffffff', opacity: 0.85, marginTop: '2px' }}>
            {optVerts.toLocaleString()} vs {origVerts.toLocaleString()} vertices
          </div>
        </div>

        <div
          style={{
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            background: '#16103C',
            border: '1px solid rgba(255, 255, 255, 0.18)',
          }}
        >
          <div style={{ fontSize: '12px', color: '#ffffff', opacity: 0.9, textTransform: 'uppercase', fontWeight: 700 }}>
            Processing Time
          </div>
          <div style={{ fontSize: '28px', fontWeight: 800, color: '#c084fc', marginTop: '4px' }}>
            {asset.processing_time_seconds || 0}s
          </div>
          <div style={{ fontSize: '11px', color: '#ffffff', opacity: 0.85, marginTop: '2px' }}>
            glTF pipeline latency
          </div>
        </div>
      </div>

      {/* Comparison Statistics Table */}
      <div style={{ overflowX: 'auto', marginBottom: '28px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.18)', color: '#ffffff', textTransform: 'uppercase', fontSize: '12px' }}>
              <th style={{ padding: '12px 16px' }}>Asset Metric</th>
              <th style={{ padding: '12px 16px' }}>Original Asset</th>
              <th style={{ padding: '12px 16px' }}>Optimized Asset</th>
              <th style={{ padding: '12px 16px' }}>Delta / Reduction</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600, color: '#ffffff' }}>File Size</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{formatBytes(origSize)}</td>
              <td style={{ padding: '14px 16px', fontWeight: 700, color: '#34d399' }}>{formatBytes(optSize)}</td>
              <td style={{ padding: '14px 16px', color: '#34d399', fontWeight: 700 }}>-{reductionPercent}%</td>
            </tr>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600, color: '#ffffff' }}>Vertices</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{origVerts.toLocaleString()}</td>
              <td style={{ padding: '14px 16px', fontWeight: 600, color: '#38bdf8' }}>{optVerts.toLocaleString()}</td>
              <td style={{ padding: '14px 16px', color: '#38bdf8' }}>-{vertReduction}%</td>
            </tr>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600, color: '#ffffff' }}>Triangles</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{origTris.toLocaleString()}</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{optTris.toLocaleString()}</td>
              <td style={{ padding: '14px 16px', color: '#ffffff', opacity: 0.85 }}>
                {origTris > optTris ? `-${(((origTris - optTris) / origTris) * 100).toFixed(1)}%` : 'Preserved'}
              </td>
            </tr>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600, color: '#ffffff' }}>Meshes</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{origMeshes}</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{optMeshes}</td>
              <td style={{ padding: '14px 16px', color: '#ffffff', opacity: 0.85 }}>Structured</td>
            </tr>
            <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
              <td style={{ padding: '14px 16px', fontWeight: 600, color: '#ffffff' }}>Textures</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{origTextures}</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{optTextures}</td>
              <td style={{ padding: '14px 16px', color: '#ffffff', opacity: 0.85 }}>Optimized</td>
            </tr>
            <tr>
              <td style={{ padding: '14px 16px', fontWeight: 600, color: '#ffffff' }}>Materials</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{origMaterials}</td>
              <td style={{ padding: '14px 16px', color: '#ffffff' }}>{optMaterials}</td>
              <td style={{ padding: '14px 16px', color: '#ffffff', opacity: 0.85 }}>PBR Maintained</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Interactive 3D Viewer with Model Selector */}
      <div style={{ marginTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontSize: '14px', fontWeight: 700, color: '#ffffff' }}>
            Interactive 3D Inspection
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className={`btn ${activeViewer === 'optimized' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '12px', padding: '6px 14px' }}
              onClick={() => setActiveViewer('optimized')}
            >
              <Sparkles size={14} /> View Optimized Model ({formatBytes(optSize)})
            </button>
            <button
              className={`btn ${activeViewer === 'original' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ fontSize: '12px', padding: '6px 14px' }}
              onClick={() => setActiveViewer('original')}
            >
              <Box size={14} /> View Original Model ({formatBytes(origSize)})
            </button>
          </div>
        </div>

        <ModelViewer
          key={`${asset.id}_${activeViewer}`}
          modelUrl={activeViewer === 'optimized' ? optimizedModelUrl : originalModelUrl}
          assetName={`${asset.original_filename} (${activeViewer.toUpperCase()})`}
          height="450px"
          stats={{
            vertex_count: activeViewer === 'optimized' ? optVerts : origVerts,
            triangle_count: activeViewer === 'optimized' ? optTris : origTris,
          }}
        />
      </div>
    </div>
  );
}
