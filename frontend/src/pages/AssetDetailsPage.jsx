import React from 'react';
import AssetDetails from '../components/AssetDetails';

export default function AssetDetailsPage({ asset, onBack, onUpdateAsset }) {
  return <AssetDetails asset={asset} onBack={onBack} onUpdateAsset={onUpdateAsset} />;
}
