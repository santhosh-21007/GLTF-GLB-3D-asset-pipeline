import React from 'react';
import Dashboard from '../components/Dashboard';

export default function DashboardPage({ onNavigate, onSelectAsset }) {
  return <Dashboard onNavigate={onNavigate} onSelectAsset={onSelectAsset} />;
}
