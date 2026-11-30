import React, { useState } from 'react';
import {
  Box,
  Eye,
  Zap,
  FileText,
  Download,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowDownRight,
} from 'lucide-react';
import { downloadAsset, deleteAsset } from '../services/api';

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

export default function AssetTable({ assets = [], onSelectAsset, onRefresh }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFormat, setFilterFormat] = useState('ALL');
  const [deletingId, setDeletingId] = useState(null);

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch = asset.original_filename.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFormat = filterFormat === 'ALL' || asset.file_format?.toLowerCase() === filterFormat.toLowerCase();
    return matchesSearch && matchesFormat;
  });

  const handleDelete = async (assetId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this 3D asset and all related optimized files?')) return;
    setDeletingId(assetId);
    try {
      await deleteAsset(assetId);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Failed to delete asset: ' + err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'OPTIMIZED':
        return <span className="badge badge-success"><CheckCircle2 size={12} /> Optimized</span>;
      case 'ANALYZED':
      case 'VALIDATED':
        return <span className="badge badge-info"><CheckCircle2 size={12} /> Analyzed</span>;
      case 'OPTIMIZING':
        return <span className="badge badge-warning"><Clock size={12} /> Optimizing</span>;
      case 'FAILED':
        return <span className="badge badge-danger"><AlertCircle size={12} /> Failed</span>;
      default:
        return <span className="badge badge-info">{status}</span>;
    }
  };

  return (
    <div className="card" style={{ padding: '24px', backgroundColor: '#16103C' }}>
      {/* Search and Filters Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, maxWidth: '360px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 14px',
              width: '100%',
            }}
          >
            <Search size={16} color="#ffffff" />
            <input
              type="text"
              placeholder="Search assets by filename..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#ffffff',
                outline: 'none',
                width: '100%',
                fontSize: '13px',
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {['ALL', 'GLB', 'GLTF'].map((fmt) => (
            <button
              key={fmt}
              onClick={() => setFilterFormat(fmt)}
              style={{
                padding: '6px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                backgroundColor: filterFormat === fmt ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
                color: '#ffffff',
                fontWeight: filterFormat === fmt ? 700 : 500,
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {filteredAssets.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: '#ffffff' }}>
          <Box size={40} style={{ margin: '0 auto 12px auto', opacity: 0.6 }} />
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#ffffff' }}>No 3D assets found</div>
          <div style={{ fontSize: '13px', marginTop: '4px', opacity: 0.85 }}>Upload a .glb or .gltf model to start the optimization pipeline.</div>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.18)', color: '#ffffff', textTransform: 'uppercase', fontSize: '11px' }}>
                <th style={{ padding: '12px 14px' }}>Asset</th>
                <th style={{ padding: '12px 14px' }}>Format</th>
                <th style={{ padding: '12px 14px' }}>Original Size</th>
                <th style={{ padding: '12px 14px' }}>Optimized Size</th>
                <th style={{ padding: '12px 14px' }}>Reduction</th>
                <th style={{ padding: '12px 14px' }}>Status</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.map((asset) => {
                const origSize = asset.original_file_size || 0;
                const optSize = asset.optimized_file_size;
                const reduction = asset.optimization_percentage;

                return (
                  <tr
                    key={asset.id}
                    onClick={() => onSelectAsset && onSelectAsset(asset)}
                    style={{
                      borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(56, 189, 248, 0.04)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    {/* Asset Name */}
                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(56, 189, 248, 0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#38bdf8',
                          }}
                        >
                          <Box size={16} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: '#ffffff' }}>{asset.original_filename}</div>
                          <div style={{ fontSize: '11px', color: '#ffffff', opacity: 0.85 }}>
                            {asset.vertex_count ? `${asset.vertex_count.toLocaleString()} verts` : '--'} &bull;{' '}
                            {asset.triangle_count ? `${asset.triangle_count.toLocaleString()} tris` : '--'}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Format */}
                    <td style={{ padding: '14px' }}>
                      <span
                        style={{
                          textTransform: 'uppercase',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          backgroundColor: 'rgba(255, 255, 255, 0.1)',
                          color: '#ffffff',
                        }}
                      >
                        {asset.file_format}
                      </span>
                    </td>

                    {/* Original Size */}
                    <td style={{ padding: '14px', color: '#ffffff' }}>{formatBytes(origSize)}</td>

                    {/* Optimized Size */}
                    <td style={{ padding: '14px' }}>
                      {optSize ? (
                        <span style={{ color: '#34d399', fontWeight: 700 }}>{formatBytes(optSize)}</span>
                      ) : (
                        <span style={{ color: '#ffffff', opacity: 0.85 }}>--</span>
                      )}
                    </td>

                    {/* Reduction */}
                    <td style={{ padding: '14px' }}>
                      {reduction !== null && reduction !== undefined ? (
                        <span style={{ color: '#34d399', fontWeight: 700 }}>-{reduction}%</span>
                      ) : (
                        <span style={{ color: '#ffffff', opacity: 0.85 }}>--</span>
                      )}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '14px' }}>{getStatusBadge(asset.processing_status)}</td>

                    {/* Actions */}
                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
                        <button
                          title="View 3D"
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => onSelectAsset && onSelectAsset(asset, 'view')}
                        >
                          <Eye size={13} />
                        </button>

                        <button
                          title="Optimize Asset"
                          className="btn btn-secondary"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          onClick={() => onSelectAsset && onSelectAsset(asset, 'optimize')}
                        >
                          <Zap size={13} color="#38bdf8" />
                        </button>

                        {asset.processing_status === 'OPTIMIZED' && (
                          <button
                            title="Download Optimized GLB"
                            className="btn btn-secondary"
                            style={{ padding: '6px 10px', fontSize: '12px' }}
                            onClick={() => downloadAsset(asset.id, 'optimized')}
                          >
                            <Download size={13} color="#34d399" />
                          </button>
                        )}

                        <button
                          title="Delete Asset"
                          className="btn btn-danger"
                          style={{ padding: '6px 10px', fontSize: '12px' }}
                          disabled={deletingId === asset.id}
                          onClick={(e) => handleDelete(asset.id, e)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
