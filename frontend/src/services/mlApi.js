const ML_API_URL = import.meta.env.VITE_ML_API_URL || 'http://localhost:8001';

export const mlApi = {
  // Health check
  healthCheck: async () => {
    const response = await fetch(`${ML_API_URL}/api/ml/health`);
    return response.json();
  },

  // Single prediction
  predict: async (data) => {
    const response = await fetch(`${ML_API_URL}/api/ml/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return response.json();
  },

  // Batch prediction
  predictBatch: async (dataArray) => {
    const response = await fetch(`${ML_API_URL}/api/ml/predict-batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dataArray),
    });
    return response.json();
  }
};