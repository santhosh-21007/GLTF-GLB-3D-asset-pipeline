import { getRecommendations } from './api';

export const OPTIMIZATION_PRESETS = [
  'Web',
  'Mobile',
  'VR',
  'High Quality',
  'Maximum Compression',
  'Custom',
];

export const PRESET_CONFIGS = {
  'Web': {
    meshOpt: true,
    removeUnused: true,
    simplify: true,
    simplifyRatio: 0.6,
    draco: true,
    meshopt: false,
    textureResize: true,
    maxTextureSize: 1024,
  },
  'Mobile': {
    meshOpt: true,
    removeUnused: true,
    simplify: true,
    simplifyRatio: 0.5,
    draco: true,
    meshopt: false,
    textureResize: true,
    maxTextureSize: 1024,
  },
  'VR': {
    meshOpt: true,
    removeUnused: true,
    simplify: false,
    simplifyRatio: 0.75,
    draco: false,
    meshopt: true,
    textureResize: true,
    maxTextureSize: 2048,
  },
  'High Quality': {
    meshOpt: true,
    removeUnused: true,
    simplify: false,
    simplifyRatio: 0.85,
    draco: false,
    meshopt: true,
    textureResize: false,
    maxTextureSize: 2048,
  },
  'Maximum Compression': {
    meshOpt: true,
    removeUnused: true,
    simplify: true,
    simplifyRatio: 0.4,
    draco: true,
    meshopt: false,
    textureResize: true,
    maxTextureSize: 512,
  },
  'Custom': null,
};

export const PRIORITY_COLORS = {
  high: '#EF4444',
  medium: '#F59E0B',
  low: '#00D9FF',
  completed: '#22C55E',
};

export const PRIORITY_BG_COLORS = {
  high: 'rgba(239, 68, 68, 0.15)',
  medium: 'rgba(245, 158, 11, 0.15)',
  low: 'rgba(0, 217, 255, 0.15)',
  completed: 'rgba(34, 197, 94, 0.15)',
};

export const PRIORITY_BORDER_COLORS = {
  high: 'rgba(239, 68, 68, 0.4)',
  medium: 'rgba(245, 158, 11, 0.4)',
  low: 'rgba(0, 217, 255, 0.4)',
  completed: 'rgba(34, 197, 94, 0.4)',
};

export const fetchAssetRecommendations = async (assetId, preset = 'Web') => {
  return await getRecommendations(assetId, preset);
};

