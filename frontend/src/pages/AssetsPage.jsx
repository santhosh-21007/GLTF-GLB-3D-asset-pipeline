import React, { useState, useEffect } from 'react';
import { Layers, UploadCloud, RefreshCw } from 'lucide-react';
import AssetTable from '../components/AssetTable';
import { listAssets } from '../services/api';

export default function AssetsPage({ onSelectAsset, onUploadClick }) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAssets = async () => {
    setLoading(true);
    try {
      const data = await listAssets();
      setAssets(data);
    } catch (err) {
      console.error('Failed to load assets list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h1 style={{ fontSize: '24px', display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff' }}>
            <Layers size={24} color="#38bdf8" /> 3D Asset Library
          </h1>
          <p style={{ color: '#ffffff', opacity: 0.9, fontSize: '14px', marginTop: '4px' }}>
            Inspect, optimize, compare, and download processed 3D models.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn btn-secondary"
            onClick={fetchAssets}
            disabled={loading}
            style={{ color: '#ffffff' }}
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} /> Refresh
          </button>
          <button
            className="btn btn-primary"
            onClick={onUploadClick}
          >
            <UploadCloud size={16} /> + Upload Asset
          </button>
        </div>
      </div>

      <AssetTable
        assets={assets}
        onSelectAsset={onSelectAsset}
        onRefresh={fetchAssets}
      />
    </div>
  );
}
