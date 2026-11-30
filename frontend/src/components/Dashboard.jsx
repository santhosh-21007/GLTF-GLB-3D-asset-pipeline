import React, { useEffect, useState } from 'react';
import {
  Layers,
  Cpu,
  Sparkles,
  HardDrive,
  UploadCloud,
  ArrowRight,
  Clock,
  CheckCircle2,
  TrendingUp,
  Activity,
  Box,
} from 'lucide-react';
import StatCard from './StatCard';
import AssetTable from './AssetTable';
import { getDashboardStats, listAssets } from '../services/api';

export default function Dashboard({ onNavigate, onSelectAsset }) {
  const [stats, setStats] = useState({
    total_assets: 0,
    processed_assets: 0,
    optimized_assets: 0,
    storage_saved_bytes: 0,
    storage_saved_formatted: '0 B',
    average_reduction_percentage: 0,
    total_vertices_processed: 0,
  });
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [statsData, assetsData] = await Promise.all([
        getDashboardStats(),
        listAssets(),
      ]);
      setStats(statsData);
      setAssets(assetsData);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          background: '#16103C',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          padding: '28px 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ maxWidth: '650px' }}>
          <div className="badge badge-info" style={{ marginBottom: '10px' }}>
            Production 3D Pipeline
          </div>
          <h1 style={{ fontSize: '26px', marginBottom: '8px', color: '#ffffff' }}>
            GLTF / GLB Automated Asset Optimization & DevOps
          </h1>
          <p style={{ color: '#ffffff', opacity: 0.9, fontSize: '14px', lineHeight: '1.6' }}>
            Accelerate VR, AR, Web 3D, and Metaverse loading times by compressing geometry, deduplicating accessors, and automating asset build pipelines.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            className="btn btn-secondary"
            onClick={() => onNavigate('assets')}
          >
            Browse Library
          </button>
          <button
            className="btn btn-primary"
            onClick={() => onNavigate('upload')}
          >
            <UploadCloud size={16} /> Upload 3D Asset
          </button>
        </div>
      </div>

      {/* Primary Statistics Cards */}
      <div className="grid-4">
        <StatCard
          title="Total Assets"
          value={stats.total_assets}
          subtitle="Uploaded 3D models"
          icon={Layers}
          color="cyan"
        />

        <StatCard
          title="Processed"
          value={stats.processed_assets}
          subtitle="Validated & Analyzed"
          icon={Cpu}
          color="purple"
        />

        <StatCard
          title="Optimized"
          value={stats.optimized_assets}
          trend={stats.average_reduction_percentage > 0 ? `Avg -${stats.average_reduction_percentage}%` : null}
          subtitle="Ready for deployment"
          icon={Sparkles}
          color="emerald"
        />

        <StatCard
          title="Storage Saved"
          value={stats.storage_saved_formatted}
          subtitle="Bandwidth & disk economized"
          icon={HardDrive}
          color="amber"
        />
      </div>

      {/* Assets Table Section */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h2 style={{ fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Box size={20} color="#38bdf8" /> Recent Assets
          </h2>
          <button
            className="btn btn-secondary"
            style={{ fontSize: '12px', padding: '6px 14px' }}
            onClick={() => onNavigate('assets')}
          >
            View All Assets <ArrowRight size={14} />
          </button>
        </div>

        <AssetTable
          assets={assets.slice(0, 5)}
          onSelectAsset={onSelectAsset}
          onRefresh={fetchDashboardData}
        />
      </div>
    </div>
  );
}
