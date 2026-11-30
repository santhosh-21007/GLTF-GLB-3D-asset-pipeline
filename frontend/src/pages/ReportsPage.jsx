import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowDownRight,
  Printer,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { listAssets, downloadReport } from '../services/api';
import ReportPanel from '../components/ReportPanel';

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

export default function ReportsPage() {
  const [assets, setAssets] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const data = await listAssets();
      // Filter to only those with reports or optimization
      setAssets(data);
      if (data.length > 0 && !selectedAsset) {
        setSelectedAsset(data[0]);
      }
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff' }}>
            <FileText size={24} color="#38bdf8" /> 3D Optimization Reports
          </h1>
          <p style={{ color: '#ffffff', opacity: 0.9, fontSize: '14px', marginTop: '4px' }}>
            Historical audit trails, compression statistics, and verifiable size reduction reports.
          </p>
        </div>

        <button
          className="btn btn-secondary"
          onClick={fetchReports}
          disabled={loading}
          style={{ color: '#ffffff' }}
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
        </button>
      </div>

      {assets.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 0', color: '#ffffff', backgroundColor: '#16103C' }}>
          <FileText size={40} style={{ margin: '0 auto 12px auto', opacity: 0.6 }} />
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#ffffff' }}>No reports generated yet</div>
          <div style={{ fontSize: '13px', marginTop: '4px', opacity: 0.85 }}>Upload and optimize a 3D asset to generate comprehensive reports.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Left: List of Reports */}
          <div className="card" style={{ padding: '16px', backgroundColor: '#16103C' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', color: '#ffffff', marginBottom: '12px', padding: '0 8px' }}>
              Generated Reports ({assets.length})
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {assets.map((asset) => {
                const isSelected = selectedAsset?.id === asset.id;
                const origSize = asset.original_file_size || 0;
                const optSize = asset.optimized_file_size || origSize;
                const reduction = asset.optimization_percentage;

                return (
                  <div
                    key={asset.id}
                    onClick={() => setSelectedAsset(asset)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.2)' : '#16103C',
                      border: `1px solid ${isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.18)'}`,
                      cursor: 'pointer',
                      transition: 'all 0.18s ease',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '14px' }}>
                        {asset.original_filename}
                      </div>
                      <span
                        className={`badge ${asset.processing_status === 'OPTIMIZED' ? 'badge-success' : 'badge-info'}`}
                        style={{ fontSize: '10px', padding: '2px 6px' }}
                      >
                        {asset.processing_status}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', fontSize: '12px' }}>
                      <span style={{ color: '#ffffff', opacity: 0.85 }}>
                        {asset.upload_date ? new Date(asset.upload_date).toLocaleDateString() : '--'}
                      </span>
                      {reduction !== null && reduction !== undefined ? (
                        <span style={{ color: '#34d399', fontWeight: 700 }}>
                          -{reduction}% ({formatBytes(optSize)})
                        </span>
                      ) : (
                        <span style={{ color: '#ffffff', opacity: 0.85 }}>{formatBytes(origSize)}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Report Details */}
          <div>
            {selectedAsset ? (
              <ReportPanel asset={selectedAsset} />
            ) : (
              <div className="card" style={{ padding: '40px', textAlign: 'center', color: '#ffffff', backgroundColor: '#16103C' }}>
                Select a report from the list to view details
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
