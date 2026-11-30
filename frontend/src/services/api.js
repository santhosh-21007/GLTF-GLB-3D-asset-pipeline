import axios from 'axios';

const API_BASE = '/api';

export const getDashboardStats = async () => {
  const response = await axios.get(`${API_BASE}/dashboard/stats`);
  return response.data;
};

export const listAssets = async () => {
  const response = await axios.get(`${API_BASE}/assets`);
  return response.data;
};

export const getAsset = async (assetId) => {
  const response = await axios.get(`${API_BASE}/assets/${assetId}`);
  return response.data;
};

export const uploadAsset = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post(`${API_BASE}/assets/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });

  return response.data;
};

export const analyzeAsset = async (assetId) => {
  const response = await axios.post(`${API_BASE}/assets/${assetId}/analyze`);
  return response.data;
};

export const getRecommendations = async (assetId, preset = 'Web') => {
  const response = await axios.get(`${API_BASE}/assets/${assetId}/recommendations`, {
    params: { preset }
  });
  return response.data;
};

export const optimizeAsset = async (assetId, options = {}) => {
  const response = await axios.post(`${API_BASE}/assets/${assetId}/optimize`, options);
  return response.data;
};

export const getReport = async (assetId, format = 'json') => {
  const response = await axios.get(`${API_BASE}/assets/${assetId}/report`, {
    params: { format },
  });
  return response.data;
};

export const downloadReport = (assetId) => {
  window.open(`${API_BASE}/assets/${assetId}/report/download`, '_blank');
};

export const downloadAsset = (assetId, target = 'optimized') => {
  window.open(`${API_BASE}/assets/${assetId}/download?target=${target}`, '_blank');
};

export const deleteAsset = async (assetId) => {
  const response = await axios.delete(`${API_BASE}/assets/${assetId}`);
  return response.data;
};

export const getPipelineStatus = async (assetId) => {
  const response = await axios.get(`${API_BASE}/pipeline/${assetId}`);
  return response.data;
};

export const getModelFileUrl = (assetId, version = 'original') => {
  return `${API_BASE}/assets/${assetId}/file?version=${version}`;
};
